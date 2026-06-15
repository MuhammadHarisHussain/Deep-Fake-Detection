import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API_BASE from '../config';

const s = {
  page: { maxWidth: '900px', margin: '0 auto', padding: '48px 24px' },
  h1: { fontSize: '2rem', fontWeight: '700', color: '#fff', marginBottom: '8px' },
  sub: { color: '#666', marginBottom: '32px' },
  card: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '20px', marginBottom: '12px' },
  filterRow: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
  filterBtn: { padding: '8px 18px', borderRadius: '999px', border: '1px solid #2a2a2a', background: 'transparent', color: '#888', cursor: 'pointer', fontSize: '0.85rem' },
  activeFilter: { padding: '8px 18px', borderRadius: '999px', border: '1px solid #2EA8FF', background: '#0A2A44', color: '#fff', cursor: 'pointer', fontSize: '0.85rem' },
  empty: { textAlign: 'center', padding: '60px', color: '#555' },
  fakeBadge: { background: '#4a1f1f', color: '#f87171', padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem' },
  realBadge: { background: '#1a3a1f', color: '#4ade80', padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' },
  statCard: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '20px' },
  statLabel: { color: '#666', fontSize: '0.85rem', marginBottom: '8px' },
  statValue: { fontSize: '1.8rem', fontWeight: '700', color: '#5ECFFF' },
  deleteBtn: { padding: '6px 14px', borderRadius: '8px', border: '1px solid #4a1f1f', background: 'transparent', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' },
  viewBtn: { padding: '6px 14px', borderRadius: '8px', border: '1px solid #2a2a2a', background: 'transparent', color: '#888', cursor: 'pointer', fontSize: '0.8rem' },
  itemHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' },
  itemMeta: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  previewImg: { maxHeight: '200px', borderRadius: '10px', border: '1px solid #2a2a2a', marginTop: '12px', maxWidth: '100%' },
  textContent: { background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '12px', marginTop: '12px', color: '#888', fontSize: '0.875rem', lineHeight: 1.6, maxHeight: '120px', overflowY: 'auto' },
};

export default function History() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const { user, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    axios.get(`${API_BASE}/history`, { headers: getAuthHeader() })
      .then(res => setHistory(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate, getAuthHeader]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this detection?')) return;
    try {
      await axios.delete(`${API_BASE}/history/${id}`, { headers: getAuthHeader() });
      setHistory(prev => prev.filter(r => r.id !== id));
    } catch { alert('Failed to delete'); }
  };

  const filtered = history.filter(row => {
    if (filter === 'all') return true;
    if (filter === 'image') return row.type === 'image';
    if (filter === 'text') return row.type === 'text';
    if (filter === 'fake') return row.result === 'Fake';
    if (filter === 'real') return row.result === 'Real';
    return true;
  });

  return (
    <div style={s.page}>
      <h1 style={s.h1}>My Detection History</h1>
      <p style={s.sub}>All your past detections — {user?.email}</p>

      <div style={s.stats}>
        {[
          ['Total Scans', history.length],
          ['Fake Detected', history.filter(r => r.result === 'Fake').length],
          ['Real Detected', history.filter(r => r.result === 'Real').length],
          ['Images', history.filter(r => r.type === 'image').length],
          ['Texts', history.filter(r => r.type === 'text').length],
        ].map(([label, value]) => (
          <div key={label} style={s.statCard}>
            <div style={s.statLabel}>{label}</div>
            <div style={s.statValue}>{value}</div>
          </div>
        ))}
      </div>

      <div style={s.filterRow}>
        {[['all', 'All'], ['image', '🖼️ Images'], ['text', '📝 Texts'], ['fake', '❌ Fake'], ['real', '✅ Real']].map(([val, label]) => (
          <button key={val} style={filter === val ? s.activeFilter : s.filterBtn} onClick={() => setFilter(val)}>{label}</button>
        ))}
      </div>

      {loading ? (
        <div style={s.empty}>Loading history...</div>
      ) : filtered.length === 0 ? (
        <div style={{ ...s.card, ...s.empty }}>
          {history.length === 0 ? 'No detections yet. Start analyzing on the Home page.' : 'No results match this filter.'}
        </div>
      ) : (
        filtered.map((row) => (
          <div key={row.id} style={s.card}>
            <div style={s.itemHeader}>
              <div style={s.itemMeta}>
                <span style={{ color: '#888', fontSize: '0.85rem' }}>
                  {row.type === 'image' ? '🖼️ Image' : '📝 Text'}
                </span>
                <span style={row.result === 'Fake' ? s.fakeBadge : s.realBadge}>
                  {row.result === 'Fake' ? '❌ Fake' : '✅ Real'}
                </span>
                <span style={{ color: '#5ECFFF', fontSize: '0.85rem', fontWeight: '600' }}>
                  {row.confidence}%
                </span>
                <span style={{ color: '#666', fontSize: '0.8rem' }}>{row.label}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ color: '#555', fontSize: '0.75rem' }}>{row.timestamp}</span>
                {row.content && (
                  <button style={s.viewBtn} onClick={() => setExpandedId(expandedId === row.id ? null : row.id)}>
                    {expandedId === row.id ? 'Hide' : 'View'}
                  </button>
                )}
                <button style={s.deleteBtn} onClick={() => handleDelete(row.id)}>🗑️ Delete</button>
              </div>
            </div>

            {expandedId === row.id && row.content && (
              row.type === 'image' ? (
                <img src={`data:image/jpeg;base64,${row.content}`} alt="Uploaded" style={s.previewImg} />
              ) : (
                <div style={s.textContent}>{row.content}</div>
              )
            )}
          </div>
        ))
      )}
    </div>
  );
}