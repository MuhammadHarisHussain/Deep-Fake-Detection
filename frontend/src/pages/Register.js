import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config';

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d0d0d', padding: '24px' },
  card: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '20px', padding: '40px', width: '100%', maxWidth: '420px' },
  logo: { textAlign: 'center', marginBottom: '32px' },
  logoText: { fontSize: '1.5rem', fontWeight: '700', color: '#5ECFFF' },
  title: { fontSize: '1.5rem', fontWeight: '700', color: '#fff', marginBottom: '8px', textAlign: 'center' },
  sub: { color: '#666', fontSize: '0.9rem', textAlign: 'center', marginBottom: '32px' },
  label: { display: 'block', color: '#888', fontSize: '0.85rem', marginBottom: '8px' },
  input: { width: '100%', background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: '10px', color: '#e0e0e0', fontSize: '0.9rem', padding: '12px 14px', outline: 'none', fontFamily: 'inherit', marginBottom: '16px' },
  btn: { width: '100%', padding: '13px', borderRadius: '10px', border: 'none', background: '#2EA8FF', color: '#fff', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', marginTop: '8px' },
  error: { color: '#f87171', fontSize: '0.85rem', marginBottom: '16px', background: '#1f0a0a', border: '1px solid #4a1f1f', borderRadius: '8px', padding: '10px 14px' },
  success: { color: '#4ade80', fontSize: '0.85rem', marginBottom: '16px', background: '#0a1a0f', border: '1px solid #1a3a1f', borderRadius: '8px', padding: '10px 14px' },
  link: { color: '#5ECFFF', textDecoration: 'none' },
  footer: { textAlign: 'center', marginTop: '24px', color: '#555', fontSize: '0.85rem' },
};

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async () => {
    if (!email || !password || !confirm) return setError('Please fill in all fields');
    if (password !== confirm) return setError('Passwords do not match');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true); setError('');
    try {
      const res = await axios.post(`${API_BASE}/register`, { email, password });
      login(res.data);
      navigate('/detect');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>
          <span style={s.logoText}>⚡ FakeDetect</span>
        </div>
        <h1 style={s.title}>Create account</h1>
        <p style={s.sub}>Start detecting deepfakes today</p>
        {error && <div style={s.error}>{error}</div>}
        <label style={s.label}>Email</label>
        <input
          style={s.input}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <label style={s.label}>Password</label>
        <input
          style={s.input}
          type="password"
          placeholder="Min 6 characters"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <label style={s.label}>Confirm Password</label>
        <input
          style={s.input}
          type="password"
          placeholder="Repeat password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleRegister()}
        />
        <button style={s.btn} onClick={handleRegister} disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
        <div style={s.footer}>
          Already have an account? <Link to="/login" style={s.link}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}