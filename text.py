import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoConfig, AutoModel, PreTrainedModel

MODEL_NAME = "desklib/ai-text-detector-v1.01"

class DesklibAIDetectionModel(PreTrainedModel):
    config_class = AutoConfig
    _tied_weights_keys = []

    @property
    def all_tied_weights_keys(self):
        return {k: None for k in self._tied_weights_keys}

    def __init__(self, config):
        super().__init__(config)
        self.model = AutoModel.from_config(config)
        self.classifier = nn.Linear(config.hidden_size, 1)
        self.init_weights()

    def forward(self, input_ids, attention_mask=None, output_attentions=False):
        outputs = self.model(
            input_ids,
            attention_mask=attention_mask,
            output_attentions=output_attentions
        )
        last_hidden_state = outputs[0]
        mask = attention_mask.unsqueeze(-1).expand(last_hidden_state.size()).float()
        sum_embeddings = torch.sum(last_hidden_state * mask, dim=1)
        sum_mask = torch.clamp(mask.sum(dim=1), min=1e-9)
        pooled = sum_embeddings / sum_mask
        logits = self.classifier(pooled)
        token_logits = self.classifier(last_hidden_state).squeeze(-1)
        return logits, token_logits, outputs.attentions if output_attentions else None

def load_text_model():
    print("Loading text model...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, use_fast=True)
    model = DesklibAIDetectionModel.from_pretrained(MODEL_NAME)
    model.eval()
    print("Text model loaded.")
    return model, tokenizer

def predict_text(text, model, tokenizer, max_length=512):
    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=max_length,
        padding=True,
        return_offsets_mapping=True
    )

    offset_mapping = inputs.pop("offset_mapping")

    with torch.no_grad():
        logits, token_logits, _ = model(
            input_ids=inputs["input_ids"],
            attention_mask=inputs["attention_mask"]
        )

    prob_ai = torch.sigmoid(logits).item()
    prob_human = 1 - prob_ai

    # ---- Threshold fix ----
    if prob_ai >= 0.70:
        label = "AI Generated"
    else:
        label = "Human Written"

    confidence = round(max(prob_ai, prob_human) * 100, 2)


    # Generate word-level scores for highlighting
    token_probs = torch.sigmoid(token_logits[0]).tolist()
    input_ids = inputs["input_ids"][0].tolist()
    tokens = tokenizer.convert_ids_to_tokens(input_ids)
    offsets = offset_mapping[0].tolist()

    word_scores = []
    current_word = ""
    current_score = 0
    current_start = None

    for token, score, (start, end) in zip(tokens, token_probs, offsets):
        if token in ["[CLS]", "[SEP]", "<s>", "</s>", "[PAD]"]:
            continue
        if start == 0 and end == 0:
            continue

        if token.startswith("▁") or token.startswith("Ġ") or (current_start is not None and start > current_start + len(current_word)):
            if current_word:
                word_scores.append({
                    "word": current_word,
                    "score": round(current_score, 3)
                })
            current_word = token.lstrip("▁").lstrip("Ġ")
            current_score = score
            current_start = start
        else:
            current_word += token.lstrip("##")
            current_score = max(current_score, score)

    if current_word:
        word_scores.append({
            "word": current_word,
            "score": round(current_score, 3)
        })

    return {
        "label": label,
        "confidence": confidence,
        "ai_probability": round(prob_ai * 100, 2),
        "human_probability": round(prob_human * 100, 2),
        "is_fake": prob_ai >= 0.70,
        "word_scores": word_scores
    }