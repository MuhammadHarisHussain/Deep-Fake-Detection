from transformers import ViTForImageClassification, ViTImageProcessor
from PIL import Image
import torch
import torch.nn as nn
import numpy as np
import base64
import cv2
from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.image import show_cam_on_image
from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget

MODEL_NAME = "prithivMLmods/Deep-Fake-Detector-v2-Model"
FACE_MARGIN_X = 0.25
FACE_MARGIN_Y = 0.30

class FaceNotDetectedError(Exception):
    pass

class ViTWrapper(nn.Module):
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, x):
        return self.model(pixel_values=x).logits

def load_image_model():
    print("Loading image model...")
    model = ViTForImageClassification.from_pretrained(MODEL_NAME)
    processor = ViTImageProcessor.from_pretrained(MODEL_NAME)
    model.eval()
    print("Image model loaded.")
    return model, processor

def reshape_transform(tensor, height=14, width=14):
    result = tensor[:, 1:, :].reshape(tensor.size(0), height, width, tensor.size(2))
    result = result.transpose(2, 3).transpose(1, 2)
    return result

_FRONTAL_FACE_CASCADE = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)
_PROFILE_FACE_CASCADE = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_profileface.xml"
)

def _detect_primary_face(image_bgr):
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)
    faces_front = _FRONTAL_FACE_CASCADE.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(70, 70),
        flags=cv2.CASCADE_SCALE_IMAGE
    )
    faces_profile = _PROFILE_FACE_CASCADE.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(70, 70),
        flags=cv2.CASCADE_SCALE_IMAGE
    )
    faces = list(faces_front) + list(faces_profile)
    if len(faces) == 0:
        return None
    return max(faces, key=lambda f: f[2] * f[3])

def _prepare_face_focused_image(image_path):
    image_bgr = cv2.imread(image_path)
    if image_bgr is None:
        raise FaceNotDetectedError("Invalid image file")

    face = _detect_primary_face(image_bgr)
    if face is None:
        raise FaceNotDetectedError("No face detected. Please capture a clear frontal face photo.")

    x, y, w, h = face
    pad_w = int(w * FACE_MARGIN_X)
    pad_h = int(h * FACE_MARGIN_Y)
    x1 = max(0, x - pad_w)
    y1 = max(0, y - pad_h)
    x2 = min(image_bgr.shape[1], x + w + pad_w)
    y2 = min(image_bgr.shape[0], y + h + pad_h)
    cropped = image_bgr[y1:y2, x1:x2]

    if cropped.size == 0:
        raise FaceNotDetectedError("No face detected. Please capture a clear frontal face photo.")
    return Image.fromarray(cv2.cvtColor(cropped, cv2.COLOR_BGR2RGB))

def generate_gradcam(face_image, model, processor):
    image = face_image
    image_resized = image.resize((224, 224))
    image_np = np.array(image_resized) / 255.0
    inputs = processor(images=image, return_tensors="pt")
    pixel_values = inputs["pixel_values"]

    wrapped_model = ViTWrapper(model)
    wrapped_model.eval()
    target_layer = wrapped_model.model.vit.encoder.layer[-1].layernorm_before

    with torch.no_grad():
        logits = wrapped_model(pixel_values)
    predicted_idx = torch.argmax(logits, dim=1).item()

    with GradCAM(
        model=wrapped_model,
        target_layers=[target_layer],
        reshape_transform=reshape_transform
    ) as cam:
        grayscale_cam = cam(
            input_tensor=pixel_values,
            targets=[ClassifierOutputTarget(predicted_idx)]
        )[0]

    visualization = show_cam_on_image(
        image_np.astype(np.float32),
        grayscale_cam,
        use_rgb=True
    )

    _, buffer = cv2.imencode('.jpg', cv2.cvtColor(visualization, cv2.COLOR_RGB2BGR))
    heatmap_b64 = base64.b64encode(buffer).decode('utf-8')
    return heatmap_b64, predicted_idx

def predict_image(image_path, model, processor, simulated=False):
    image = _prepare_face_focused_image(image_path)
    inputs = processor(images=image, return_tensors="pt")

    with torch.no_grad():
        outputs = model(**inputs)

    probs = torch.softmax(outputs.logits, dim=1).squeeze()
    predicted_index = torch.argmax(probs).item()
    label = model.config.id2label[predicted_index]
    confidence = round(probs[predicted_index].item() * 100, 2)

    # Lower threshold for simulated images
    threshold = 60 if simulated else 70

    heatmap_b64, _ = generate_gradcam(image, model, processor)

    return {
        "label": label,
        "confidence": confidence,
       "is_fake": label.lower() == "deepfake" and confidence >= threshold,
        "heatmap": heatmap_b64,
        "all_probs": {
            model.config.id2label[i]: round(probs[i].item() * 100, 2)
            for i in range(len(probs))
        }
    }