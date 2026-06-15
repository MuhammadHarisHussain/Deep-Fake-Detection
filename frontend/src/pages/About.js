import React from 'react';

const s = {
  page: { maxWidth: '800px', margin: '0 auto', padding: '48px 24px' },
  hero: { textAlign: 'center', marginBottom: '60px' },
  badge: { display: 'inline-block', background: '#0A2A44', color: '#5ECFFF', padding: '4px 14px', borderRadius: '999px', fontSize: '0.8rem', marginBottom: '16px' },
  h1: { fontSize: '2.5rem', fontWeight: '700', color: '#fff', marginBottom: '16px' },
  sub: { color: '#666', lineHeight: 1.7, fontSize: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' },
  card: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '28px' },
  cardIcon: { fontSize: '2rem', marginBottom: '12px' },
  cardTitle: { fontSize: '1.1rem', fontWeight: '600', color: '#fff', marginBottom: '8px' },
  cardText: { color: '#666', fontSize: '0.9rem', lineHeight: 1.6 },
  modelCard: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '28px', marginBottom: '20px' },
  modelTitle: { fontSize: '1rem', fontWeight: '600', color: '#5ECFFF', marginBottom: '8px' },
  modelDesc: { color: '#888', fontSize: '0.9rem', lineHeight: 1.6 },
  tag: { display: 'inline-block', background: '#1a1a1a', border: '1px solid #333', color: '#888', padding: '3px 10px', borderRadius: '6px', fontSize: '0.8rem', margin: '4px 4px 4px 0' },
  sectionTitle: { fontSize: '1.3rem', fontWeight: '600', color: '#fff', marginBottom: '20px' },
};

export default function About() {
  return (
    <div style={s.page}>
      <div style={s.hero}>
        <div style={s.badge}>About FakeDetect</div>
        <h1 style={s.h1}>AI-Powered<br />Authenticity Detection</h1>
        <p style={s.sub}>FakeDetect uses state-of-the-art deep learning models to identify deepfake images and AI-generated text, helping you verify the authenticity of digital content.</p>
      </div>

      <div style={s.grid}>
        {[
          ['🖼️', 'Image Detection', 'Detects deepfake and AI-generated images using Vision Transformer technology trained on thousands of real and fake samples.'],
          ['📝', 'Text Detection', 'Identifies AI-generated text using DeBERTa, the top-ranked model on the RAID benchmark for AI text detection.'],
          ['📊', 'Analytics', 'Track all your detections over time with detailed charts and history, giving you insights into detection patterns.'],
          ['🔒', 'Privacy First', 'Everything runs 100% locally on your machine. Your images and text are never sent to any external server.'],
        ].map(([icon, title, text]) => (
          <div key={title} style={s.card}>
            <div style={s.cardIcon}>{icon}</div>
            <div style={s.cardTitle}>{title}</div>
            <div style={s.cardText}>{text}</div>
          </div>
        ))}
      </div>

      <div style={s.sectionTitle}>Models Used</div>

      <div style={s.modelCard}>
        <div style={s.modelTitle}>ViT Deep Fake Detector v2</div>
        <div style={s.modelDesc}>Vision Transformer (ViT) fine-tuned specifically for deepfake detection. Achieves 92% accuracy on real vs deepfake image classification.</div>
        <div style={{ marginTop: '12px' }}>
          {['Vision Transformer', '85.8M Parameters', '92% Accuracy', '224×224 Input'].map(t => <span key={t} style={s.tag}>{t}</span>)}
        </div>
      </div>

      <div style={s.modelCard}>
        <div style={s.modelTitle}>DeBERTa AI Text Detector v1.01</div>
        <div style={s.modelDesc}>Fine-tuned from Microsoft's DeBERTa-v3-large, this model leads the RAID benchmark for AI text detection. Robust against adversarial attacks across multiple domains.</div>
        <div style={{ marginTop: '12px' }}>
          {['DeBERTa-v3-large', '435M Parameters', 'RAID Benchmark #1', '128K Vocabulary'].map(t => <span key={t} style={s.tag}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}