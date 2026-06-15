import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.6 + 0.2,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168, 85, 247, ${p.opacity})`;
        ctx.fill();
      });
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${0.15 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5; ctx.stroke();
          }
        });
      });
      animationId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animationId); window.removeEventListener('resize', resize); };
  }, []);

  const members = [
    { name: 'Haris Hussain', role: 'AI Model Integration' },
    { name: 'Fawad Haider', role: 'Backend Development' },
    { name: 'Namish Binte Khurshid', role: 'Frontend Development' },
    { name: 'Hibbah Moten', role: 'Data & Research' },
    { name: 'Kinjal Panjwani', role: 'Project Management' },
  ];

  const steps = [
    { icon: '🧠', title: 'Data Manipulation', desc: 'Deepfakes are created using deep learning algorithms — typically GANs (Generative Adversarial Networks) — that swap faces, clone voices, or generate entirely synthetic media.' },
    { icon: '🔍', title: 'Pattern Analysis', desc: 'Our AI models analyze thousands of visual and linguistic patterns, pixel inconsistencies, unnatural blinking, lighting mismatches, and text perplexity scores to spot anomalies.' },
    { icon: '⚡', title: 'Real-time Detection', desc: 'Using Vision Transformers for images and DeBERTa for text, our system classifies content as real or fake within seconds with high confidence scores.' },
    { icon: '📊', title: 'Confidence Scoring', desc: 'Every result comes with a detailed confidence score showing the probability of content being fake or real, giving you full transparency in the detection process.' },
  ];

  const features = [
    { icon: '🖼️', title: 'Image Detection', desc: 'Detects deepfake faces, GAN-generated images, and manipulated photos using a fine-tuned Vision Transformer model with 92% accuracy.' },
    { icon: '📝', title: 'Text Detection', desc: 'Identifies AI-generated text from GPT, LLaMA, Claude and other LLMs using DeBERTa — ranked #1 on the RAID AI detection benchmark.' },
    { icon: '🔒', title: '100% Local', desc: 'All processing happens on your machine. No data is ever uploaded to external servers, ensuring complete privacy and security.' },
    { icon: '⚡', title: 'Fast Results', desc: 'Get instant detection results in seconds. Both models are optimized for CPU inference so no GPU is required to run the system.' },
    { icon: '🎯', title: 'High Accuracy', desc: 'Powered by state-of-the-art pretrained models fine-tuned specifically for deepfake and AI content detection tasks.' },
    { icon: '📱', title: 'Easy to Use', desc: 'Simple drag and drop interface for images and paste-to-analyze for text. No technical knowledge required to use the system.' },
  ];

  const s = {
    wrapper: { position: 'relative', minHeight: '100vh', background: '#0d0d0d', overflowX: 'hidden' },
    canvas: { position: 'fixed', top: 0, left: 0, zIndex: 0, pointerEvents: 'none' },
    content: { position: 'relative', zIndex: 1 },
    hero: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 24px' },
    badge: { display: 'inline-block', background: 'rgba(94, 207, 255, 0.18)', border: '1px solid #2EA8FF', color: '#5ECFFF', padding: '6px 18px', borderRadius: '999px', fontSize: '0.85rem', marginBottom: '24px' },
    h1: { fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: '800', color: '#fff', lineHeight: 1.1, marginBottom: '24px', letterSpacing: '-1px' },
    highlight: { background: 'linear-gradient(135deg, #5ECFFF, #2EA8FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
    heroSub: { color: '#888', fontSize: '1.1rem', maxWidth: '560px', lineHeight: 1.7, marginBottom: '40px' },
    btnRow: { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' },
    primaryBtn: { padding: '14px 32px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #1185D8, #5ECFFF)', color: '#fff', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' },
    secondaryBtn: { padding: '14px 32px', borderRadius: '12px', border: '1px solid #333', background: 'transparent', color: '#888', fontSize: '1rem', cursor: 'pointer' },
    section: { padding: '100px 24px', maxWidth: '1100px', margin: '0 auto' },
    sectionBadge: { display: 'inline-block', background: 'rgba(94, 207, 255, 0.12)', color: '#5ECFFF', padding: '4px 14px', borderRadius: '999px', fontSize: '0.8rem', marginBottom: '16px' },
    sectionTitle: { fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: '700', color: '#fff', marginBottom: '16px' },
    sectionSub: { color: '#666', fontSize: '1rem', lineHeight: 1.7, maxWidth: '600px', marginBottom: '48px' },
    grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' },
    grid3: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' },
    card: { background: 'rgba(255,255,255,0.03)', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '28px' },
    cardIcon: { fontSize: '2rem', marginBottom: '16px' },
    cardTitle: { fontSize: '1.05rem', fontWeight: '600', color: '#fff', marginBottom: '10px' },
    cardDesc: { color: '#666', fontSize: '0.9rem', lineHeight: 1.7 },
    stepNum: { width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #1185D8, #5ECFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '0.9rem', marginBottom: '16px' },
    teamGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' },
    teamCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '24px', textAlign: 'center' },
    avatar: { width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #1185D8, #5ECFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', fontSize: '1.5rem', color: '#fff', fontWeight: '700' },
    teamName: { fontSize: '0.95rem', fontWeight: '600', color: '#fff', marginBottom: '6px' },
    teamRole: { fontSize: '0.8rem', color: '#666' },
    cta: { background: 'linear-gradient(135deg, rgba(94,207,255,0.14), rgba(46,168,255,0.06))', border: '1px solid #1F4F73', borderRadius: '24px', padding: '80px 40px', textAlign: 'center', margin: '0 24px 100px' },
    ctaTitle: { fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: '700', color: '#fff', marginBottom: '16px' },
    ctaSub: { color: '#888', fontSize: '1rem', marginBottom: '32px' },
    divider: { height: '1px', background: 'linear-gradient(90deg, transparent, #2a2a2a, transparent)', margin: '0 40px' },
    footer: { textAlign: 'center', padding: '32px', color: '#444', fontSize: '0.85rem', borderTop: '1px solid #1a1a1a' },
  };

  return (
    <div style={s.wrapper}>
      <canvas ref={canvasRef} style={s.canvas} />
      <style>{`
        @keyframes bounce { 0%, 100% { transform: rotate(45deg) translateY(0); } 50% { transform: rotate(45deg) translateY(6px); } }
      `}</style>
      <div style={s.content}>

        {/* HERO */}
        <div style={{ ...s.hero, position: 'relative' }}>
          <h1 style={s.h1}>
            Detect <span style={s.highlight}>Deepfakes</span><br />
            Before They Deceive
          </h1>
          <p style={s.heroSub}>
            An AI-powered system that detects deepfake images and AI-generated text
            using state-of-the-art Vision Transformers and DeBERTa models.
          </p>
          <div style={s.btnRow}>
            <button style={s.primaryBtn} onClick={() => navigate('/login')}>
              Get Started
            </button>
            <button style={s.secondaryBtn} onClick={() => document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' })}>
              Learn More ↓
            </button>
          </div>
        </div>

        <div style={s.divider} />

        {/* HOW DEEPFAKES WORK */}
        <div id="how-it-works" style={s.section}>
          <div style={s.sectionTitle}>How Deepfakes Work</div>
          <p style={s.sectionSub}>Deepfakes use artificial intelligence to create hyper-realistic but entirely fabricated media.</p>
          <div style={{ background: 'rgba(94,207,255,0.08)', border: '1px solid #1F4F73', borderRadius: '16px', padding: '32px', marginBottom: '40px' }}>
            <h3 style={{ color: '#5ECFFF', marginBottom: '16px', fontSize: '1.1rem' }}>What is a Deepfake?</h3>
            <p style={{ color: '#888', lineHeight: 1.8, marginBottom: '16px' }}>
              A <strong style={{ color: '#ccc' }}>deepfake</strong> is synthetic media generated or manipulated by artificial intelligence to depict someone saying or doing something they never did. The term comes from <strong style={{ color: '#ccc' }}>"deep learning"</strong> and <strong style={{ color: '#ccc' }}>"fake."</strong>
            </p>
            <p style={{ color: '#888', lineHeight: 1.8, marginBottom: '16px' }}>
              The most common technique uses <strong style={{ color: '#ccc' }}>Generative Adversarial Networks (GANs)</strong> — two neural networks that compete with each other. A <em>generator</em> creates fake images while a <em>discriminator</em> tries to detect them.
            </p>
            <p style={{ color: '#888', lineHeight: 1.8 }}>
              AI-generated text follows a similar principle — Large Language Models predict the next word based on context, producing text so fluent it's indistinguishable from human writing without specialized detection tools.
            </p>
          </div>
          <div style={s.grid2}>
            {steps.map((step, i) => (
              <div key={i} style={s.card}>
                <div style={s.stepNum}>{i + 1}</div>
                <div style={s.cardIcon}>{step.icon}</div>
                <div style={s.cardTitle}>{step.title}</div>
                <div style={s.cardDesc}>{step.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={s.divider} />

        {/* FEATURES */}
        <div style={s.section}>
          <div style={s.sectionTitle}>What Our System Does</div>
          <p style={s.sectionSub}>A complete detection toolkit for identifying manipulated and AI-generated content.</p>
          <div style={s.grid3}>
            {features.map((f, i) => (
              <div key={i} style={s.card}>
                <div style={s.cardIcon}>{f.icon}</div>
                <div style={s.cardTitle}>{f.title}</div>
                <div style={s.cardDesc}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={s.divider} />

        {/* TEAM */}
        <div style={s.section}>
          <div style={s.sectionTitle}>Meet the Developers</div>
          <p style={s.sectionSub}>A group of passionate students building AI tools for a safer digital world.</p>
          <div style={s.teamGrid}>
            {members.map((m, i) => (
              <div key={i} style={s.teamCard}>
                <div style={s.avatar}>{m.name.charAt(0)}</div>
                <div style={s.teamName}>{m.name}</div>
                <div style={s.teamRole}>{m.role}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={s.cta}>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>⚡</div>
          <div style={s.ctaTitle}>Ready to Detect Deepfakes?</div>
          <p style={s.ctaSub}>Sign in or create an account to start detecting — no upload limits.</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button style={s.primaryBtn} onClick={() => navigate('/login')}>Sign In →</button>
            <button style={{ ...s.secondaryBtn, border: '1px solid #2EA8FF', color: '#5ECFFF' }} onClick={() => navigate('/register')}>Create Account</button>
          </div>
        </div>

        {/* FOOTER */}
        <div style={s.footer}>
          <p>© 2026 Deep Fake Detection — Haris Hussain, Fawad Haider, Namish Binte Khurshid, Hibbah Moten, Kinjal Panjwani</p>
          <p style={{ marginTop: '8px' }}>Built with React, Flask, PyTorch </p>
        </div>
      </div>
    </div>
  );
}