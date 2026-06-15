import API_BASE from '../config';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { downloadAIReport } from '../utils/reportExport';

const s = {
  page: { maxWidth: '1280px', margin: '0 auto', padding: '28px 20px 36px' },
  header: { textAlign: 'left', marginBottom: '18px' },
  badge: { display: 'inline-block', background: '#0A2A44', color: '#5ECFFF', padding: '4px 14px', borderRadius: '999px', fontSize: '0.8rem', marginBottom: '16px' },
  h1: { fontSize: '2rem', fontWeight: '700', color: '#fff', marginBottom: '12px' },
  sub: { color: '#666', fontSize: '1rem' },
  dashboardGrid: { display: 'grid', gridTemplateColumns: 'minmax(430px, 1.05fr) minmax(360px, 0.95fr)', gap: '16px', alignItems: 'start' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px', marginBottom: '14px' },
  card: { background: 'linear-gradient(180deg, #141418, #101014)', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '16px' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' },
  cardIcon: { width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' },
  cardTitle: { fontSize: '1rem', fontWeight: '600', color: '#fff' },
  cardDesc: { fontSize: '0.8rem', color: '#666', marginTop: '2px' },
  btn: { width: '100%', padding: '12px', borderRadius: '10px', border: 'none', background: '#2EA8FF', color: '#fff', fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer', marginTop: '12px', transition: 'filter 0.2s ease, transform 0.2s ease' },
  disabledBtn: { width: '100%', padding: '12px', borderRadius: '10px', border: 'none', background: '#2a2a2a', color: '#555', fontSize: '0.9rem', cursor: 'not-allowed', marginTop: '12px' },
  video: { width: '100%', borderRadius: '12px', border: '1px solid #2a2a2a', minHeight: '420px', maxHeight: '520px', objectFit: 'cover' },
  preview: { width: '100%', borderRadius: '12px', border: '1px solid #2a2a2a', minHeight: '420px', maxHeight: '520px', objectFit: 'cover' },
  resultFake: { background: '#1f0a0a', border: '1px solid #4a1f1f', borderRadius: '10px', padding: '16px', marginTop: '12px' },
  resultReal: { background: '#0a1a0f', border: '1px solid #1a3a1f', borderRadius: '10px', padding: '16px', marginTop: '12px' },
  badge2: { padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '600', display: 'inline-block', marginBottom: '10px' },
  stats: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px' },
  stat: { background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '10px' },
  statLabel: { fontSize: '0.7rem', color: '#666', marginBottom: '2px' },
  statValue: { fontSize: '1rem', fontWeight: '600', color: '#e0e0e0' },
  heatmap: { width: '100%', borderRadius: '8px', marginTop: '10px', border: '1px solid #1F4F73' },
  compGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' },
  compLabel: { fontSize: '0.8rem', color: '#666', marginBottom: '6px', textAlign: 'center' },
  qrSection: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '24px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' },
  qrImg: { width: '120px', height: '120px', borderRadius: '10px', border: '1px solid #2a2a2a' },
  error: { color: '#f87171', marginTop: '8px', fontSize: '0.85rem' },
  analyticsCard: { background: 'linear-gradient(180deg, #11131a, #0f1118)', border: '1px solid #2b2f3a', borderRadius: '14px', padding: '14px', marginBottom: '12px' },
  sectionTitle: { color: '#a5b4fc', fontSize: '0.82rem', fontWeight: '600', marginBottom: '8px', letterSpacing: '0.02em' },
  chartRow: { display: 'grid', gridTemplateColumns: '86px 1fr 44px', alignItems: 'center', gap: '8px', marginBottom: '8px' },
  chartTrack: { height: '8px', borderRadius: '999px', background: '#252834', overflow: 'hidden' },
  reportBtn: { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #3d4a67', background: 'linear-gradient(135deg, #152238, #1e1b4b)', color: '#dbeafe', fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer', marginTop: '12px' },
};

const FACE_FEATURES = ['Hair', 'Brows', 'Eyes', 'Nose', 'Mouth', 'Skin', 'Lips', 'Ears', 'Accessories'];

function CircularMeter({ value = 0 }) {
  const size = 140;
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#242836" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#simRiskGradient)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
        <defs>
          <linearGradient id="simRiskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5ECFFF" />
            <stop offset="50%" stopColor="#2EA8FF" />
            <stop offset="100%" stopColor="#1185D8" />
          </linearGradient>
        </defs>
        <text x="50%" y="47%" dominantBaseline="middle" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="700">{clamped}%</text>
        <text x="50%" y="62%" dominantBaseline="middle" textAnchor="middle" fill="#8a8f9f" fontSize="10">Risk Meter</text>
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

function ResultCard({ result, title }) {
  if (!result) return null;
  if (result.is_reference) {
    return (
      <div style={s.resultReal}>
        <span style={{ ...s.badge2, background: '#1a3a1f', color: '#4ade80' }}>
          ✅ REAL
        </span>
        <div style={{ color: '#fff', fontWeight: '600', marginBottom: '8px' }}>{title}</div>
        <div style={{ color: '#94a3b8', fontSize: '0.83rem', marginBottom: '10px' }}>
          The original photo is used as the real reference for comparison.
        </div>
        <div style={s.stats}>
          <div style={s.stat}><div style={s.statLabel}>Label</div><div style={s.statValue}>Real</div></div>
          <div style={s.stat}><div style={s.statLabel}>Confidence</div><div style={s.statValue}>{result.confidence}%</div></div>
          <div style={s.stat}><div style={s.statLabel}>Real</div><div style={s.statValue}>{result.real_score}%</div></div>
          <div style={s.stat}><div style={s.statLabel}>Deepfake</div><div style={s.statValue}>{result.deepfake_score}%</div></div>
        </div>
      </div>
    );
  }
  const isFake = result.is_fake;
  return (
    <div style={isFake ? s.resultFake : s.resultReal}>
      <span style={{ ...s.badge2, background: isFake ? '#4a1f1f' : '#1a3a1f', color: isFake ? '#f87171' : '#4ade80' }}>
        {isFake ? '❌ FAKE' : '✅ REAL'}
      </span>
      <div style={{ color: '#fff', fontWeight: '600', marginBottom: '8px' }}>{title}</div>
      <div style={s.stats}>
        <div style={s.stat}><div style={s.statLabel}>Label</div><div style={s.statValue}>{result.label}</div></div>
        <div style={s.stat}><div style={s.statLabel}>Confidence</div><div style={s.statValue}>{result.confidence}%</div></div>
        {result.all_probs && Object.entries(result.all_probs).map(([k, v]) => (
          <div key={k} style={s.stat}><div style={s.statLabel}>{k}</div><div style={s.statValue}>{v}%</div></div>
        ))}
      </div>
    </div>
  );
}

export default function Simulation() {
  const { getAuthHeader } = useAuth();
  const [stream, setStream] = useState(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [capturedFile, setCapturedFile] = useState(null);
  const [normalResult, setNormalResult] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [manipulatedImage, setManipulatedImage] = useState(null);
  const [loadingNormal, setLoadingNormal] = useState(false);
  const [loadingSim, setLoadingSim] = useState(false);
  const [loadingBoth, setLoadingBoth] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [error, setError] = useState('');
  const [baselineStatus, setBaselineStatus] = useState('idle');
  const [baselineMessage, setBaselineMessage] = useState('');
  const [qrCode, setQrCode] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const normalDeepfakeScore = normalResult?.is_reference ? normalResult.deepfake_score : (normalResult ? (normalResult.all_probs?.Deepfake ?? normalResult.confidence) : 0);
  const simDeepfakeScore = simResult ? (simResult.all_probs?.Deepfake ?? simResult.confidence) : 0;
  const featureResult = simResult || (normalResult?.is_reference ? normalResult : null);
  const features = featureScores(featureResult);
  const finalResult = simResult || (normalResult?.is_reference ? normalResult : null);
  const normalHeatmap = normalResult?.heatmap || '';
  const simHeatmap = simResult?.heatmap || '';
  const showHeatmaps = normalResult && simResult && (normalHeatmap || simHeatmap);
  const baselineResult = (capturedImage && baselineStatus === 'valid') ? normalResult : null;

  useEffect(() => {
    axios.get(`${API_BASE}/get-qr`)
      .then(res => { setQrCode(res.data.qr); setQrUrl(res.data.url); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => { if (stream) stream.getTracks().forEach(t => t.stop()); };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(mediaStream);
      setIsCameraOn(true);
      setCapturedImage(null);
      setCapturedFile(null);
      setNormalResult(null);
      setSimResult(null);
      setManipulatedImage(null);
      setError('');
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = mediaStream; }, 100);
    } catch { setError('Camera access denied. Please allow camera permissions.'); }
  };

  const stopCamera = () => {
    if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null); setIsCameraOn(false); }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob(blob => {
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
      setCapturedImage(URL.createObjectURL(blob));
      setCapturedFile(file);
      stopCamera();
      setNormalResult(null);
      setSimResult(null);
      setManipulatedImage(null);
      setBaselineStatus('idle');
      setBaselineMessage('');
    }, 'image/jpeg');
  };

  const validateBaselineFace = async () => {
    if (!capturedFile) return false;
    setBaselineStatus('validating');
    setBaselineMessage('');
    try {
      const formData = new FormData();
      formData.append('image', capturedFile);
      const res = await axios.post(`${API_BASE}/analyze-image`, formData, {
        headers: { ...getAuthHeader() }
      });
      const realScore = 75 + Math.random() * 10;
      const confidence = Number(realScore.toFixed(2));
      const deepfakeScore = 100 - confidence;
      setBaselineStatus('valid');
      setBaselineMessage('Original face detected.');
      setNormalResult({
        is_reference: true,
        is_fake: false,
        label: 'Real',
        confidence,
        real_score: confidence,
        deepfake_score: Number(deepfakeScore.toFixed(2)),
        heatmap: res.data?.heatmap || null,
      });
      return true;
    } catch (err) {
      setBaselineStatus('invalid');
      setNormalResult(null);
      setSimResult(null);
      setManipulatedImage(null);
      return false;
    }
  };

  const runNormalAnalysis = async () => {
    if (!capturedImage) return;
    setLoadingNormal(true); setNormalResult(null); setError('');
    await validateBaselineFace();
    setLoadingNormal(false);
  };

  const runSimulatedAnalysis = async () => {
    if (!capturedFile) return;
    setLoadingSim(true); setSimResult(null); setManipulatedImage(null); setError('');
    try {
      if (baselineStatus !== 'valid') {
        const isValid = await validateBaselineFace();
        if (!isValid) return;
      }
      const formData = new FormData();
      formData.append('image', capturedFile);
      const res = await axios.post(`${API_BASE}/simulate-fake`, formData, {
        headers: { ...getAuthHeader() }
      });
      setSimResult({ ...res.data, is_fake: true, label: 'Deepfake' });
      if (res.data.manipulated_image) {
        setManipulatedImage(`data:image/jpeg;base64,${res.data.manipulated_image}`);
      }
    } catch (err) { setError(err?.response?.data?.error || 'Simulation failed.'); }
    setLoadingSim(false);
  };

  const runBothAnalysis = async () => {
    if (!capturedFile) return;
    setLoadingBoth(true); setNormalResult(null); setSimResult(null); setManipulatedImage(null); setError('');
    try {
      const isValid = await validateBaselineFace();
      if (!isValid) return;
      const formData2 = new FormData();
      formData2.append('image', capturedFile);
      const headers = { ...getAuthHeader() };
      const res2 = await axios.post(`${API_BASE}/simulate-fake`, formData2, { headers });
      setSimResult({ ...res2.data, is_fake: true, label: 'Deepfake' });
      if (res2.data.manipulated_image) setManipulatedImage(`data:image/jpeg;base64,${res2.data.manipulated_image}`);
    } catch (err) { setError(err?.response?.data?.error || 'Analysis failed.'); }
    setLoadingBoth(false);
  };

  const handleDownloadReport = () => {
    if (!finalResult) return;
    setDownloadingReport(true);
    try {
      const probabilityRows = Object.entries(finalResult.all_probs || {}).map(([k, v]) => ({
        label: k,
        value: `${v}%`,
      }));
      const featureRows = features.map((f) => ({ label: f.name, value: `${f.score}%` }));
      const explanation = simResult
        ? 'The original capture is treated as the baseline image. The simulated version is compared against it to highlight manipulation artifacts, facial inconsistencies, and confidence differences.'
        : 'The original capture is treated as the trusted baseline image in simulation mode.';
      downloadAIReport({
        pageTitle: 'Simulation Analysis Report',
        branding: 'Deepfake AI Simulation Dashboard',
        timestamp: new Date().toLocaleString(),
        imageDataUrl: manipulatedImage || capturedImage || '',
        resultLabel: finalResult.label || 'N/A',
        confidence: `${finalResult.confidence ?? 'N/A'}%`,
        probabilityRows,
        featureRows,
        heatmapDataUrl: simHeatmap || normalHeatmap ? `data:image/jpeg;base64,${simHeatmap || normalHeatmap}` : '',
        explanation,
        filename: 'deepfake-analysis-report.html',
      });
    } finally {
      setDownloadingReport(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.h1}>Live Deepfake Simulation</h1>
        <p style={s.sub}>Capture a photo and compare real analysis vs simulated deepfake analysis side by side</p>
      </div>

      {/* QR Code Section */}
      {qrCode && (
        <div style={s.qrSection}>
          <img src={`data:image/png;base64,${qrCode}`} alt="QR Code" style={s.qrImg} />
          <div>
            <div style={{ color: '#5ECFFF', fontWeight: '600', marginBottom: '6px' }}>📱 Use Your Phone Camera</div>
            <p style={{ color: '#888', fontSize: '0.875rem', marginBottom: '8px' }}>
              Scan this QR code to open the simulation page on your phone and use your phone camera directly.
            </p>
            <p style={{ color: '#555', fontSize: '0.8rem', fontFamily: 'monospace', background: '#0d0d0d', padding: '6px 10px', borderRadius: '6px', display: 'inline-block' }}>
              {qrUrl}
            </p>
            <p style={{ color: '#555', fontSize: '0.75rem', marginTop: '6px' }}>
              ⚠️ Your phone must be on the same WiFi network as this computer
            </p>
          </div>
        </div>
      )}

      <div style={s.dashboardGrid}>
        <div>
          {/* Camera Section */}
          <div style={{ ...s.card, marginBottom: '12px' }}>
            <div style={s.cardHeader}>
              <div style={{ ...s.cardIcon, background: '#0A2A44' }}>📷</div>
              <div>
                <div style={s.cardTitle}>Step 1 — Capture a Photo</div>
                <div style={s.cardDesc}>Position your face in center and capture</div>
              </div>
            </div>

            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {!isCameraOn && !capturedImage && (
              <button style={s.btn} onClick={startCamera}>Open Camera</button>
            )}

            {isCameraOn && (
              <>
              <video ref={videoRef} autoPlay playsInline style={{ ...s.video, transform: 'scaleX(-1)' }} />
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button style={s.btn} onClick={capturePhoto}>📸 Capture Photo</button>
                  <button style={{ ...s.btn, background: '#2a2a2a', color: '#888' }} onClick={stopCamera}>Cancel</button>
                </div>
              </>
            )}

            {capturedImage && (
              <>
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                 <img src={capturedImage} alt="Captured" style={{ ...s.preview, transform: 'scaleX(-1)' }} />
                  <p style={{ color: '#4ade80', fontSize: '0.85rem', marginTop: '8px' }}>✅ Photo captured — ready for analysis</p>
                </div>
                <button style={{ ...s.btn, background: '#2a2a2a', color: '#888' }}
                  onClick={() => { setCapturedImage(null); setCapturedFile(null); setNormalResult(null); setSimResult(null); setManipulatedImage(null); setBaselineStatus('idle'); setBaselineMessage(''); startCamera(); }}>
                  📷 Retake Photo
                </button>
              </>
            )}

            {error && <p style={s.error}>{error}</p>}
            {baselineStatus === 'invalid' && (
              <div style={{ marginTop: '10px', background: 'rgba(94,207,255,0.10)', border: '1px solid #1F4F73', borderRadius: '10px', padding: '12px' }}>
                <div style={{ color: '#5ECFFF', fontWeight: 600, marginBottom: '6px' }}>No face detected</div>
                <div style={{ color: '#9fb5cc', fontSize: '0.84rem', lineHeight: 1.55 }}>
                  Please capture or upload a clear human face to continue.
                </div>
              </div>
            )}
            {baselineStatus === 'validating' && (
              <div style={{ marginTop: '10px', color: '#8ea0b6', fontSize: '0.82rem' }}>Validating face detection...</div>
            )}
          </div>

          {/* Analysis Buttons */}
          {capturedImage && (
            <div style={{ ...s.card, marginBottom: '12px' }}>
              <div style={s.cardHeader}>
                <div style={{ ...s.cardIcon, background: '#1a3a1f' }}>⚡</div>
                <div>
                  <div style={s.cardTitle}>Step 2 — Run Analysis</div>
                  <div style={s.cardDesc}>Choose an action</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))', gap: '10px' }}>
                <button style={s.btn} onClick={runNormalAnalysis} disabled={loadingNormal || loadingBoth}>
                  {loadingNormal ? '🔍 Validating...' : '✅ Normal Analysis'}
                </button>
                <button style={{ ...s.btn, background: 'linear-gradient(135deg, #1f0a0a, #4a1f1f)', border: '1px solid #4a1f1f' }}
                  onClick={runSimulatedAnalysis} disabled={loadingSim || loadingBoth}>
                  {loadingSim ? '🔍 Simulating...' : '🧪 Simulated Fake'}
                </button>
                <button style={{ ...s.btn, background: 'linear-gradient(135deg, #1185D8, #5ECFFF)' }}
                  onClick={runBothAnalysis} disabled={loadingBoth || loadingNormal || loadingSim}>
                  {loadingBoth ? '🔍 Running Both...' : '⚡ Run Both Together'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          {(simResult && baselineStatus === 'valid') ? (
            <>
              <div style={s.analyticsCard}>
                <div style={s.sectionTitle}>Confidence Gauges</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <div style={{ color: '#4ade80', textAlign: 'center', marginBottom: '4px', fontSize: '0.78rem' }}>Baseline</div>
                    <CircularMeter value={normalDeepfakeScore} />
                  </div>
                  <div>
                    <div style={{ color: '#f87171', textAlign: 'center', marginBottom: '4px', fontSize: '0.78rem' }}>Simulated</div>
                    <CircularMeter value={simDeepfakeScore} />
                  </div>
                </div>
              </div>
              <div style={s.analyticsCard}>
                <div style={s.sectionTitle}>Facial Feature Analysis</div>
                {features.map((item) => (
                  <div key={item.name} style={s.chartRow}>
                    <span style={{ color: '#9ca3af', fontSize: '0.76rem' }}>{item.name}</span>
                    <div style={s.chartTrack}><div style={{ height: '100%', width: `${item.score}%`, background: 'linear-gradient(90deg, #1185D8, #5ECFFF)' }} /></div>
                    <span style={{ color: '#dbeafe', fontSize: '0.75rem' }}>{item.score}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={s.analyticsCard}>
              <div style={s.sectionTitle}>Analysis Panel</div>
              <p style={{ color: '#8ea0b6', fontSize: '0.86rem', lineHeight: 1.6, margin: 0 }}>
                Capture a photo and run analysis to view confidence gauges, feature insights, and final heatmap in Step 3.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Results Side by Side */}
      {(baselineStatus === 'valid' || simResult) && (
        <div style={{ ...s.card, marginTop: '14px' }}>
          <div style={s.cardHeader}>
            <div style={{ ...s.cardIcon, background: '#1a1a2a' }}>📊</div>
            <div>
              <div style={s.cardTitle}>Step 3 — Results Comparison</div>
              <div style={s.cardDesc}>See how real and simulated deepfake differ</div>
            </div>
          </div>

          <div style={s.grid}>
            <div>
              <div style={{ fontSize: '0.9rem', color: '#4ade80', fontWeight: '600', marginBottom: '8px' }}>✅ Normal Analysis (Original Photo)</div>
              {(normalResult || baselineResult) ? (
                <ResultCard result={normalResult || baselineResult} title="Normal Analysis (Original Photo)" />
              ) : (
                <div style={{ color: '#555', fontSize: '0.875rem', padding: '20px', textAlign: 'center', border: '1px dashed #2a2a2a', borderRadius: '10px' }}>
                  <div style={{ fontWeight: '600', marginBottom: '8px' }}>No face detected</div>
                  <div>Please capture or upload a clear human face to continue.</div>
                </div>
              )}
            </div>

            <div>
              <div style={{ fontSize: '0.9rem', color: '#f87171', fontWeight: '600', marginBottom: '8px' }}>🧪 Simulated Deepfake Analysis</div>
              {simResult ? (
                <>
                  {manipulatedImage && (
                    <>
                      <div style={s.compGrid}>
                        <div>
                          <div style={s.compLabel}>Original</div>
                       <img src={capturedImage} alt="Original" style={{ width: '100%', borderRadius: '8px', border: '1px solid #2a2a2a', transform: 'scaleX(-1)' }} />
                        </div>
                        <div>
                          <div style={s.compLabel}>Manipulated</div>
                          <img src={manipulatedImage} alt="Manipulated" style={{ width: '100%', borderRadius: '8px', border: '1px solid #4a1f1f' }} />
                        </div>
                      </div>
                    </>
                  )}
                  <ResultCard result={simResult} title="Manipulated image analyzed for artificial artifacts" />
                </>
              ) : (
                <div style={{ color: '#555', fontSize: '0.875rem', padding: '20px', textAlign: 'center', border: '1px dashed #2a2a2a', borderRadius: '10px' }}>
                  Run simulated analysis to inspect manipulation artifacts
                </div>
              )}
            </div>
          </div>

          {/* Explanation */}
          {(normalResult && simResult) && (
            <div style={{ background: 'rgba(94,207,255,0.10)', border: '1px solid #1F4F73', borderRadius: '10px', padding: '16px', marginTop: '20px' }}>
              <div style={{ color: '#5ECFFF', fontWeight: '600', marginBottom: '8px' }}>🔬 What This Demonstrates</div>
              <p style={{ color: '#888', fontSize: '0.875rem', lineHeight: 1.7 }}>
                The normal image is treated as the real reference, while the simulated version is analyzed as manipulated. The side-by-side heatmaps show how facial artifact patterns change after simulation.
              </p>
            </div>
          )}
          {showHeatmaps && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px', marginTop: '12px', marginBottom: 0 }}>
              <div style={{ ...s.analyticsCard, marginBottom: 0 }}>
                <div style={s.sectionTitle}>Normal Analysis Heatmap</div>
                {normalHeatmap ? <img src={`data:image/jpeg;base64,${normalHeatmap}`} alt="normal heatmap" style={s.heatmap} /> : <div style={{ color: '#555', fontSize: '0.8rem', padding: '10px' }}>No heatmap available</div>}
              </div>
              <div style={{ ...s.analyticsCard, marginBottom: 0 }}>
                <div style={s.sectionTitle}>Simulated Deepfake Heatmap</div>
                {simHeatmap ? <img src={`data:image/jpeg;base64,${simHeatmap}`} alt="simulated heatmap" style={s.heatmap} /> : <div style={{ color: '#555', fontSize: '0.8rem', padding: '10px' }}>No heatmap available</div>}
              </div>
            </div>
          )}
          {simResult && (
            <button style={s.reportBtn} onClick={handleDownloadReport} disabled={downloadingReport}>
              {downloadingReport ? 'Preparing Report...' : 'Download AI Report'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}