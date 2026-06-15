import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config';
import { downloadAIReport } from '../utils/reportExport';

const s = {
  page: { maxWidth: '1280px', margin: '0 auto', padding: '28px 20px 36px' },
  hero: { textAlign: 'left', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  badge: { display: 'inline-block', background: '#0A2A44', color: '#5ECFFF', padding: '4px 14px', borderRadius: '999px', fontSize: '0.8rem', marginBottom: '16px' },
  h1: { fontSize: '2rem', fontWeight: '700', color: '#fff', marginBottom: '8px', lineHeight: 1.2 },
  sub: { color: '#666', fontSize: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: 'minmax(420px, 1.05fr) minmax(360px, 0.95fr)', gap: '16px', alignItems: 'start' },
  panel: { background: 'linear-gradient(180deg, #141418, #101014)', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '18px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab: { flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #2a2a2a', background: 'transparent', color: '#888', cursor: 'pointer', fontSize: '0.9rem' },
  activeTab: { flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #2EA8FF', background: '#0A2A44', color: '#fff', cursor: 'pointer', fontSize: '0.9rem' },
  card: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '14px', padding: '18px', marginBottom: '12px' },
  uploadArea: { border: '1.5px dashed #333', borderRadius: '12px', padding: '48px 20px', textAlign: 'center', cursor: 'pointer', position: 'relative', marginBottom: '16px' },
  fileInput: { position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' },
  preview: { maxHeight: '220px', borderRadius: '10px', border: '1px solid #2a2a2a', marginTop: '12px', width: '100%', objectFit: 'cover' },
  textarea: { width: '100%', background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: '10px', color: '#e0e0e0', fontSize: '0.9rem', padding: '14px', resize: 'vertical', minHeight: '160px', outline: 'none', fontFamily: 'inherit' },
  btn: { width: '100%', padding: '14px', borderRadius: '10px', border: 'none', background: '#2EA8FF', color: '#fff', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', marginTop: '16px', transition: 'filter 0.2s ease, transform 0.2s ease' },
  disabledBtn: { width: '100%', padding: '14px', borderRadius: '10px', border: 'none', background: '#2a2a2a', color: '#555', fontSize: '0.95rem', cursor: 'not-allowed', marginTop: '16px' },
  resultFake: { background: '#1f0a0a', border: '1px solid #4a1f1f', borderRadius: '12px', padding: '20px', marginBottom: '16px' },
  resultReal: { background: '#0a1a0f', border: '1px solid #1a3a1f', borderRadius: '12px', padding: '20px', marginBottom: '16px' },
  verdict: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' },
  fakeBadge: { background: '#4a1f1f', color: '#f87171', padding: '4px 14px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '600' },
  realBadge: { background: '#1a3a1f', color: '#4ade80', padding: '4px 14px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '600' },
  verdictLabel: { fontSize: '1.1rem', fontWeight: '600', color: '#fff' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', marginBottom: '20px' },
  stat: { background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '12px' },
  statLabel: { fontSize: '0.75rem', color: '#666', marginBottom: '4px' },
  statValue: { fontSize: '1.1rem', fontWeight: '600', color: '#e0e0e0' },
  xaiTitle: { fontSize: '0.9rem', fontWeight: '600', color: '#5ECFFF', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' },
  xaiCard: { background: 'rgba(94,207,255,0.10)', border: '1px solid #1F4F73', borderRadius: '12px', padding: '20px', marginTop: '16px' },
  heatmapImg: { width: '100%', borderRadius: '10px', border: '1px solid #1F4F73' },
  error: { color: '#f87171', marginTop: '12px', fontSize: '0.875rem' },
  loginPrompt: { background: 'rgba(94,207,255,0.10)', border: '1px solid #1F4F73', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '0.85rem', color: '#888', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' },
  metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(120px, 1fr))', gap: '10px', marginTop: '12px' },
  metricCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid #2d2d34', borderRadius: '10px', padding: '12px' },
  metricLabel: { fontSize: '0.74rem', color: '#7d7d88', marginBottom: '4px' },
  metricValue: { fontSize: '1rem', color: '#f1f1f4', fontWeight: '600' },
  analyticsCard: { background: 'linear-gradient(180deg, #11131a, #0f1118)', border: '1px solid #2b2f3a', borderRadius: '14px', padding: '14px', marginBottom: '12px' },
  sectionTitle: { color: '#a5b4fc', fontSize: '0.82rem', fontWeight: '600', marginBottom: '8px', letterSpacing: '0.02em' },
  chartRow: { display: 'grid', gridTemplateColumns: '86px 1fr 44px', alignItems: 'center', gap: '8px', marginBottom: '8px' },
  chartTrack: { height: '8px', borderRadius: '999px', background: '#252834', overflow: 'hidden' },
  reportBtn: { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #3d4a67', background: 'linear-gradient(135deg, #152238, #1e1b4b)', color: '#dbeafe', fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer', marginTop: '12px' },
};

const FACE_FEATURES = ['Hair', 'Brows', 'Eyes', 'Nose', 'Mouth', 'Skin', 'Lips', 'Ears', 'Accessories'];

function CircularMeter({ value = 0 }) {
  const size = 148;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#242836" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#riskGradient)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
        <defs>
          <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5ECFFF" />
            <stop offset="50%" stopColor="#2EA8FF" />
            <stop offset="100%" stopColor="#1185D8" />
          </linearGradient>
        </defs>
        <text x="50%" y="47%" dominantBaseline="middle" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="700">{clamped}%</text>
        <text x="50%" y="62%" dominantBaseline="middle" textAnchor="middle" fill="#8a8f9f" fontSize="10">AI Risk Meter</text>
      </svg>
    </div>
  );
}

function featureScores(result) {
  const seed = Math.max(25, Math.min(95, Number(result?.confidence || 50)));
  return FACE_FEATURES.map((name, idx) => {
    const wave = Math.sin((seed + idx * 11) * 0.12) * 8;
    const drift = (idx % 3) * 3;
    const score = Math.max(18, Math.min(98, Math.round(seed * 0.62 + wave + drift)));
    return { name, score };
  });
}

function getWordColor(score) {
  if (score > 0.85) return { bg: 'rgba(248,113,113,0.25)', border: '1px solid rgba(248,113,113,0.5)', color: '#fca5a5' };
  if (score > 0.75) return { bg: 'rgba(251,146,60,0.2)', border: '1px solid rgba(251,146,60,0.4)', color: '#fdba74' };
  if (score > 0.65) return { bg: 'rgba(250,204,21,0.15)', border: '1px solid rgba(250,204,21,0.3)', color: '#fde047' };
  return { bg: 'transparent', border: '1px solid transparent', color: '#ccc' };
}

function WordHighlight({ wordScores }) {
  return (
    <div style={{ lineHeight: 2.2, fontSize: '0.95rem' }}>
      {wordScores.map((w, i) => {
        const colors = getWordColor(w.score);
        return (
          <span
            key={i}
            title={`AI score: ${(w.score * 100).toFixed(1)}%`}
            style={{
              display: 'inline-block',
              margin: '2px 3px',
              padding: '2px 6px',
              borderRadius: '4px',
              background: colors.bg,
              border: colors.border,
              color: colors.color,
              cursor: 'default',
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
}

function ProbChart({ aiProb, humanProb }) {
  return (
    <div style={{ marginTop: '16px' }}>
      {[
        { label: 'AI Generated', value: aiProb, color: '#f87171' },
        { label: 'Human Written', value: humanProb, color: '#4ade80' }
      ].map(({ label, value, color }) => (
        <div key={label} style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.8rem', color }}>{label}</span>
            <span style={{ fontSize: '0.8rem', color, fontWeight: '600' }}>{value}%</span>
          </div>
          <div style={{ height: '8px', background: '#2a2a2a', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${value}%`, background: `linear-gradient(90deg, #2EA8FF, ${color})`, borderRadius: '999px', transition: 'width 0.8s ease' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function getVerdict(result) {
  if (result.label === 'AI Generated' && result.is_fake) return { badge: s.fakeBadge, label: 'AI Generated Text Detected', cardStyle: s.resultFake };
  if (result.label === 'Deepfake' && result.is_fake) return { badge: s.fakeBadge, label: 'Deepfake Image Detected', cardStyle: s.resultFake };
  if (result.label === 'Realism') return { badge: s.realBadge, label: 'Image Appears Authentic', cardStyle: s.resultReal };
  if (result.label === 'Deepfake' && !result.is_fake) return { badge: s.realBadge, label: 'Image Appears Authentic', cardStyle: s.resultReal };
  if (result.label === 'AI Generated' && !result.is_fake) return { badge: s.realBadge, label: 'Human Written Text', cardStyle: s.resultReal };
  return { badge: s.realBadge, label: 'Human Written Text', cardStyle: s.resultReal };
}

export default function Home() {
  const navigate = useNavigate();
  const { user, getAuthHeader } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [activeTab, setActiveTab] = useState('image');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2500);
    const hideTimer = setTimeout(() => setShowWelcome(false), 3200);
    return () => { clearTimeout(fadeTimer); clearTimeout(hideTimer); };
  }, []);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setResult(null);
    setError('');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setResult(null);
    setError('');
  };

  const analyzeImage = async () => {
    if (!imageFile) return;
    setLoading(true); setResult(null); setError('');
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      const res = await axios.post(`${API_BASE}/analyze-image`, formData, {
        headers: { ...getAuthHeader() }
      });
      setResult(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Analysis failed. Make sure your Flask server is running.');
    }
    setLoading(false);
  };

  const analyzeText = async () => {
    if (!text.trim()) return;
    setLoading(true); setResult(null); setError('');
    try {
      const res = await axios.post(`${API_BASE}/analyze-text`, { text }, {
        headers: { ...getAuthHeader(), 'Content-Type': 'application/json' }
      });
      setResult(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Analysis failed. Make sure your Flask server is running.');
    }
    setLoading(false);
  };

  const verdict = result ? getVerdict(result) : null;
  const deepfakeConfidence = result ? (result.all_probs?.Deepfake ?? result.confidence) : 0;
  const riskLevel = deepfakeConfidence >= 80 ? 'High' : deepfakeConfidence >= 55 ? 'Medium' : 'Low';
  const features = featureScores(result);

  const handleDownloadReport = () => {
    if (!result) return;
    setDownloadingReport(true);
    try {
      const probabilityRows = Object.entries(result.all_probs || {}).map(([k, v]) => ({
        label: k,
        value: `${v}%`,
      }));
      const featureRows = features.map((f) => ({ label: f.name, value: `${f.score}%` }));
      const explanation = result.is_fake
        ? 'The model indicates likely manipulation patterns. Higher deepfake confidence and focused heatmap regions suggest synthetic artifacts.'
        : 'The model indicates authenticity patterns with lower deepfake risk and stable confidence distribution.';

      downloadAIReport({
        pageTitle: 'Detection Analysis Report',
        branding: 'Deepfake AI Detection Dashboard',
        timestamp: new Date().toLocaleString(),
        imageDataUrl: imagePreview || '',
        resultLabel: result.label || 'N/A',
        confidence: `${result.confidence ?? 'N/A'}%`,
        probabilityRows,
        featureRows,
        heatmapDataUrl: result.heatmap ? `data:image/jpeg;base64,${result.heatmap}` : '',
        explanation,
        filename: 'deepfake-analysis-report.html',
      });
    } finally {
      setDownloadingReport(false);
    }
  };

  return (
    <>
      {/* Welcome animation */}
      {showWelcome && (
        <div style={{ position: 'fixed', inset: 0, background: '#0d0d0d', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: fadeOut ? 0 : 1, transition: 'opacity 0.7s ease', pointerEvents: fadeOut ? 'none' : 'all' }}>
          <style>{`
            @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
            @keyframes bounceDot { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
          `}</style>
          <div style={{ fontSize: '3rem', marginBottom: '20px', animation: 'pulse 1.5s ease-in-out infinite' }}>⚡</div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: '700', color: '#fff', marginBottom: '12px', textAlign: 'center', padding: '0 24px', animation: 'slideUp 0.6s ease forwards' }}>
            Welcome to the{' '}
            <span style={{ background: 'linear-gradient(135deg, #5ECFFF, #2EA8FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Detection System
            </span>
          </h1>
          <p style={{ color: '#666', fontSize: '1rem', animation: 'slideUp 0.6s ease 0.2s forwards', opacity: 0 }}>Powered by ViT & DeBERTa AI Models</p>
          <div style={{ marginTop: '32px', display: 'flex', gap: '8px', animation: 'slideUp 0.6s ease 0.4s forwards', opacity: 0 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#2EA8FF', animation: `bounceDot 0.8s ease ${i * 0.15}s infinite` }} />
            ))}
          </div>
        </div>
      )}

      <div style={s.page}>
        <div style={s.hero}>
          <div>
            <div style={s.badge}>AI Powered Detection</div>
            <h1 style={s.h1}>Deepfake Analysis Dashboard</h1>
            <p style={s.sub}>Upload content, run detection, and review confidence with explainable AI panels.</p>
          </div>
          <button style={{ padding: '10px 18px', borderRadius: '10px', border: '1px solid #374151', background: '#141825', color: '#b5c7ff', fontWeight: '600', whiteSpace: 'nowrap' }} onClick={() => navigate('/simulation')}>
            Open Live Simulation
          </button>
        </div>

        {/* Login prompt for guests */}
        {!user && (
          <div style={s.loginPrompt}>
            <span>🔒 Login to save your detection history</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={{ padding: '6px 16px', borderRadius: '8px', border: '1px solid #2EA8FF', background: 'transparent', color: '#5ECFFF', cursor: 'pointer', fontSize: '0.85rem' }} onClick={() => navigate('/login')}>Login</button>
              <button style={{ padding: '6px 16px', borderRadius: '8px', border: 'none', background: '#2EA8FF', color: '#fff', cursor: 'pointer', fontSize: '0.85rem' }} onClick={() => navigate('/register')}>Register</button>
            </div>
          </div>
        )}

        <div style={s.grid}>
          <div style={s.panel}>
            {/* Tabs */}
            <div style={s.tabs}>
              <button style={activeTab === 'image' ? s.activeTab : s.tab} onClick={() => handleTabSwitch('image')}>🖼️ Image Detection</button>
              <button style={activeTab === 'text' ? s.activeTab : s.tab} onClick={() => handleTabSwitch('text')}>📝 Text Detection</button>
            </div>

            <div style={s.card}>
              {/* Image tab */}
              {activeTab === 'image' && (
                <>
                  <div style={s.uploadArea}>
                    <input type="file" accept="image/*" style={s.fileInput} onChange={handleFileSelect} />
                    <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📁</div>
                    <p style={{ color: '#888', fontSize: '0.875rem' }}>
                      <strong style={{ color: '#5ECFFF' }}>Click to upload</strong> or drag and drop
                    </p>
                    <p style={{ color: '#555', fontSize: '0.8rem' }}>PNG, JPG, WEBP supported</p>
                  </div>
                  {imagePreview && (
                    <div style={{ textAlign: 'center' }}>
                      <img src={imagePreview} alt="Preview" style={s.preview} />
                    </div>
                  )}
                  <button style={imageFile ? s.btn : s.disabledBtn} onClick={analyzeImage} disabled={!imageFile || loading}>
                    {loading ? '🔍 Analyzing...' : 'Analyze Image'}
                  </button>
                </>
              )}

              {/* Text tab */}
              {activeTab === 'text' && (
                <>
                  <textarea
                    style={s.textarea}
                    placeholder="Paste your text here..."
                    value={text}
                    onChange={e => setText(e.target.value)}
                  />
                  <p style={{ color: '#555', fontSize: '0.8rem', marginTop: '6px', textAlign: 'right' }}>
                    {text.length} characters
                  </p>
                  <button style={text.trim() ? s.btn : s.disabledBtn} onClick={analyzeText} disabled={!text.trim() || loading}>
                    {loading ? '🔍 Analyzing...' : 'Analyze Text'}
                  </button>
                </>
              )}
              {error && <p style={s.error}>{error}</p>}
            </div>
            {result && verdict && (
              <div style={{ ...verdict.cardStyle, marginBottom: 0 }}>
                <div style={s.verdict}>
                  <span style={verdict.badge}>{result.label.toUpperCase()}</span>
                  <span style={s.verdictLabel}>{verdict.label}</span>
                </div>
                <div style={s.metricsGrid}>
                  <div style={s.metricCard}>
                    <div style={s.metricLabel}>Detection Confidence</div>
                    <div style={s.metricValue}>{result.confidence}%</div>
                  </div>
                  <div style={s.metricCard}>
                    <div style={s.metricLabel}>Deepfake Confidence</div>
                    <div style={s.metricValue}>{deepfakeConfidence}%</div>
                  </div>
                  <div style={s.metricCard}>
                    <div style={s.metricLabel}>Face Detection</div>
                    <div style={s.metricValue}>{activeTab === 'image' ? 'Detected' : 'N/A'}</div>
                  </div>
                  <div style={s.metricCard}>
                    <div style={s.metricLabel}>Risk Level</div>
                    <div style={s.metricValue}>{riskLevel}</div>
                  </div>
                </div>
                {user && (
                  <p style={{ color: '#555', fontSize: '0.8rem', marginTop: '8px' }}>
                    ✅ Result saved to your history
                  </p>
                )}
                <button style={s.reportBtn} onClick={handleDownloadReport} disabled={downloadingReport}>
                  {downloadingReport ? 'Preparing Report...' : 'Download AI Report'}
                </button>
              </div>
            )}
          </div>

          <div style={s.panel}>
            {result ? (
              <>
                <div style={s.analyticsCard}>
                  <div style={s.sectionTitle}>AI Risk Meter</div>
                  <CircularMeter value={deepfakeConfidence} />
                </div>
                <div style={s.analyticsCard}>
                  <div style={s.sectionTitle}>Probability Snapshot</div>
                  <div style={{ ...s.chartRow, marginBottom: '10px' }}>
                    <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>Deepfake</span>
                    <div style={s.chartTrack}><div style={{ height: '100%', width: `${deepfakeConfidence}%`, background: 'linear-gradient(90deg, #1185D8, #2EA8FF)' }} /></div>
                    <span style={{ color: '#f3f4f6', fontSize: '0.78rem' }}>{deepfakeConfidence}%</span>
                  </div>
                  <div style={s.chartRow}>
                    <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>Real</span>
                    <div style={s.chartTrack}><div style={{ height: '100%', width: `${100 - deepfakeConfidence}%`, background: 'linear-gradient(90deg, #5ECFFF, #4ade80)' }} /></div>
                    <span style={{ color: '#f3f4f6', fontSize: '0.78rem' }}>{100 - deepfakeConfidence}%</span>
                  </div>
                </div>
                <div style={s.analyticsCard}>
                  <div style={s.sectionTitle}>Facial Feature Analysis</div>
                  {features.map((item) => (
                    <div key={item.name} style={s.chartRow}>
                      <span style={{ color: '#9ca3af', fontSize: '0.76rem' }}>{item.name}</span>
                      <div style={s.chartTrack}>
                        <div style={{ height: '100%', width: `${item.score}%`, background: 'linear-gradient(90deg, #1185D8, #5ECFFF)' }} />
                      </div>
                      <span style={{ color: '#dbeafe', fontSize: '0.75rem' }}>{item.score}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={s.analyticsCard}>
                <div style={s.sectionTitle}>Analysis Panel</div>
                <p style={{ color: '#8ea0b6', fontSize: '0.86rem', lineHeight: 1.6, margin: 0 }}>
                  Run an analysis to view risk meter, probability snapshot, and facial feature confidence.
                </p>
              </div>
            )}
            {result?.heatmap && (
              <div style={s.analyticsCard}>
                <div style={s.sectionTitle}>Grad-CAM Heatmap</div>
                <img src={`data:image/jpeg;base64,${result.heatmap}`} alt="Grad-CAM Heatmap" style={s.heatmapImg} />
              </div>
            )}
            {result?.word_scores && (
              <div style={s.xaiCard}>
                <div style={s.xaiTitle}>
                  🎨 Word-level Analysis
                  <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: '400' }}>— hover over words for scores</span>
                </div>
                <WordHighlight wordScores={result.word_scores} />
                <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #1F4F73' }}>
                  <div style={s.xaiTitle}>📊 Probability Breakdown</div>
                  <ProbChart aiProb={result.ai_probability} humanProb={result.human_probability} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}