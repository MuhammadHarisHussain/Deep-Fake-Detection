import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config';

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(1200px 700px at 15% 20%, rgba(94,207,255,0.18), transparent 55%), radial-gradient(900px 520px at 85% 78%, rgba(46,168,255,0.16), transparent 58%), linear-gradient(180deg, #060a12, #0b1220 40%, #090d16)',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden'
  },
  ambientOrbA: {
    position: 'absolute',
    width: '420px',
    height: '420px',
    borderRadius: '50%',
    filter: 'blur(70px)',
    background: 'rgba(94,207,255,0.22)',
    top: '-120px',
    left: '-90px',
    animation: 'floatA 12s ease-in-out infinite',
    pointerEvents: 'none'
  },
  ambientOrbB: {
    position: 'absolute',
    width: '380px',
    height: '380px',
    borderRadius: '50%',
    filter: 'blur(75px)',
    background: 'rgba(46,168,255,0.18)',
    bottom: '-130px',
    right: '-80px',
    animation: 'floatB 14s ease-in-out infinite',
    pointerEvents: 'none'
  },
  gridOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundImage: 'linear-gradient(rgba(94,207,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(94,207,255,0.06) 1px, transparent 1px)',
    backgroundSize: '44px 44px',
    maskImage: 'radial-gradient(circle at center, black 30%, transparent 90%)',
    opacity: 0.4,
    pointerEvents: 'none'
  },
  cardWrap: {
    width: '100%',
    maxWidth: '440px',
    padding: '2px',
    borderRadius: '22px',
    background: 'linear-gradient(135deg, rgba(94,207,255,0.55), rgba(46,168,255,0.12), rgba(94,207,255,0.35))',
    boxShadow: '0 30px 90px rgba(6, 18, 36, 0.75), 0 0 80px rgba(94,207,255,0.14)',
    position: 'relative',
    zIndex: 2
  },
  card: { background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.92), rgba(12, 18, 31, 0.94))', backdropFilter: 'blur(8px)', border: '1px solid rgba(94,207,255,0.12)', borderRadius: '20px', padding: '40px', width: '100%' },
  logo: { textAlign: 'center', marginBottom: '32px' },
  logoText: { fontSize: '1.5rem', fontWeight: '700', color: '#5ECFFF' },
  title: { fontSize: '1.5rem', fontWeight: '700', color: '#fff', marginBottom: '8px', textAlign: 'center' },
  sub: { color: '#666', fontSize: '0.9rem', textAlign: 'center', marginBottom: '32px' },
  label: { display: 'block', color: '#888', fontSize: '0.85rem', marginBottom: '8px' },
  input: { width: '100%', background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: '10px', color: '#e0e0e0', fontSize: '0.9rem', padding: '12px 14px', outline: 'none', fontFamily: 'inherit', marginBottom: '16px' },
  btn: { width: '100%', padding: '13px', borderRadius: '10px', border: 'none', background: '#2EA8FF', color: '#fff', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', marginTop: '8px' },
  error: { color: '#f87171', fontSize: '0.85rem', marginBottom: '16px', background: '#1f0a0a', border: '1px solid #4a1f1f', borderRadius: '8px', padding: '10px 14px' },
  link: { color: '#5ECFFF', textDecoration: 'none' },
  footer: { textAlign: 'center', marginTop: '24px', color: '#555', fontSize: '0.85rem' },
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) return setError('Please fill in all fields');
    setLoading(true); setError('');
    try {
      const res = await axios.post(`${API_BASE}/login`, { email, password });
      login(res.data);
      if (res.data.is_admin) {
        navigate('/admin');
      } else {
        navigate('/detect');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div style={s.page}>
      <style>{`
        @keyframes floatA { 0%,100% { transform: translateY(0) translateX(0); } 50% { transform: translateY(18px) translateX(10px); } }
        @keyframes floatB { 0%,100% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-14px) translateX(-12px); } }
      `}</style>
      <div style={s.ambientOrbA} />
      <div style={s.ambientOrbB} />
      <div style={s.gridOverlay} />
      <div style={s.cardWrap}>
        <div style={s.card}>
          <div style={s.logo}>
            <span style={s.logoText}>⚡ FakeDetect</span>
          </div>
          <h1 style={s.title}>Welcome back</h1>
          <p style={s.sub}>Sign in to your account</p>
          {error && <div style={s.error}>{error}</div>}
          <label style={s.label}>Email</label>
          <input
            style={s.input}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
          <label style={s.label}>Password</label>
          <input
            style={s.input}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
          <button style={s.btn} onClick={handleLogin} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <div style={s.footer}>
            Don't have an account? <Link to="/register" style={s.link}>Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
}