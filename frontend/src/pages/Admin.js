import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API_BASE from '../config';

const s = {
  page: { maxWidth: '1100px', margin: '0 auto', padding: '48px 24px' },
  h1: { fontSize: '2rem', fontWeight: '700', color: '#fff', marginBottom: '8px' },
  sub: { color: '#666', marginBottom: '32px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' },
  tab: { padding: '10px 24px', borderRadius: '10px', border: '1px solid #2a2a2a', background: 'transparent', color: '#888', cursor: 'pointer', fontSize: '0.9rem' },
  activeTab: { padding: '10px 24px', borderRadius: '10px', border: '1px solid #2EA8FF', background: '#0A2A44', color: '#fff', cursor: 'pointer', fontSize: '0.9rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' },
  statCard: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '20px' },
  statLabel: { color: '#666', fontSize: '0.85rem', marginBottom: '8px' },
  statValue: { fontSize: '1.8rem', fontWeight: '700', color: '#5ECFFF' },
  card: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '20px', marginBottom: '12px' },
  tableCard: { background: '#111', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '24px' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  th: { padding: '12px 16px', textAlign: 'left', color: '#666', fontWeight: '500', borderBottom: '1px solid #2a2a2a' },
  td: { padding: '12px 16px', borderBottom: '1px solid #1a1a1a', color: '#e0e0e0' },
  fakeBadge: { background: '#4a1f1f', color: '#f87171', padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem' },
  realBadge: { background: '#1a3a1f', color: '#4ade80', padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem' },
  adminBadge: { background: '#0A2A44', color: '#5ECFFF', padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem' },
  userBadge: { background: '#1a1a2a', color: '#888', padding: '3px 12px', borderRadius: '999px', fontSize: '0.8rem' },
  empty: { textAlign: 'center', padding: '60px', color: '#555' },
  searchInput: { width: '100%', background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: '10px', color: '#e0e0e0', fontSize: '0.9rem', padding: '10px 14px', outline: 'none', fontFamily: 'inherit', marginBottom: '16px' },
  deleteBtn: { padding: '5px 12px', borderRadius: '6px', border: '1px solid #4a1f1f', background: 'transparent', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' },
  viewBtn: { padding: '5px 12px', borderRadius: '6px', border: '1px solid #2a2a2a', background: 'transparent', color: '#888', cursor: 'pointer', fontSize: '0.8rem' },
  previewImg: { maxHeight: '160px', borderRadius: '8px', border: '1px solid #2a2a2a', marginTop: '10px', maxWidth: '100%' },
  textContent: { background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '10px', marginTop: '10px', color: '#888', fontSize: '0.85rem', lineHeight: 1.6, maxHeight: '100px', overflowY: 'auto' },
  itemHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' },
  itemMeta: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
};

export default function Admin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const { user, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (!user.is_admin) { navigate('/detect'); return; }
    const headers = getAuthHeader();
    Promise.all([
      axios.get(`${API_BASE}/admin/stats`, { headers }),
      axios.get(`${API_BASE}/admin/users`, { headers }),
      axios.get(`${API_BASE}/admin/history`, { headers })
    ]).then(([statsRes, usersRes, historyRes]) => {
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setHistory(historyRes.data);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate, getAuthHeader]);

  const handleDeleteDetection = async (id) => {
    if (!window.confirm('Delete this detection?')) return;
    try {
      await axios.delete(`${API_BASE}/admin/detection/${id}`, { headers: getAuthHeader() });
      setHistory(prev => prev.filter(r => r.id !== id));
    } catch { alert('Failed to delete'); }
  };

  const handleDeleteUser = async (id, email) => {
    if (!window.confirm(`Delete user ${email} and ALL their data?`)) return;
    try {
      await axios.delete(`${API_BASE}/admin/user/${id}`, { headers: getAuthHeader() });
      setUsers(prev => prev.filter(u => u.id !== id));
      setHistory(prev => prev.filter(r => r.email !== email));
    } catch { alert('Failed to delete user'); }
  };

  const filteredHistory = history.filter(row =>
    row.email?.toLowerCase().includes(search.toLowerCase()) ||
    row.label?.toLowerCase().includes(search.toLowerCase()) ||
    row.result?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div style={{ textAlign: 'center', padding: '100px', color: '#666' }}>Loading admin panel...</div>;

  return (
    <div style={s.page}>
      <h1 style={s.h1}>🛡️ Admin Panel</h1>
      <p style={s.sub}>Manage users and view all detection data</p>

      <div style={s.tabs}>
        {[['overview', '📊 Overview'], ['users', '👥 Users'], ['detections', '🔍 All Detections']].map(([val, label]) => (
          <button key={val} style={activeTab === val ? s.activeTab : s.tab}
            onClick={() => { setActiveTab(val); setSearch(''); setExpandedId(null); }}>
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && stats && (
        <>
          <div style={s.statsGrid}>
            {[
              ['Total Users', stats.total_users],
              ['Total Scans', stats.total_detections],
              ['Fake Detected', stats.total_fake],
              ['Real Detected', stats.total_real],
              ['Image Scans', stats.total_images],
              ['Text Scans', stats.total_texts],
            ].map(([label, value]) => (
              <div key={label} style={s.statCard}>
                <div style={s.statLabel}>{label}</div>
                <div style={s.statValue}>{value}</div>
              </div>
            ))}
          </div>
          <div style={s.tableCard}>
            <div style={{ color: '#5ECFFF', fontWeight: '600', marginBottom: '16px' }}>📋 Recent Activity</div>
            {history.slice(0, 10).map((row, i) => (
              <div key={i} style={{ ...s.card, marginBottom: '10px' }}>
                <div style={s.itemMeta}>
                  <span style={{ color: '#5ECFFF', fontSize: '0.85rem' }}>{row.email}</span>
                  <span style={{ color: '#888', fontSize: '0.85rem' }}>{row.type === 'image' ? '🖼️' : '📝'} {row.type}</span>
                  <span style={row.result === 'Fake' ? s.fakeBadge : s.realBadge}>{row.result === 'Fake' ? '❌ Fake' : '✅ Real'}</span>
                  <span style={{ color: '#5ECFFF', fontSize: '0.85rem' }}>{row.confidence}%</span>
                  <span style={{ color: '#555', fontSize: '0.75rem', marginLeft: 'auto' }}>{row.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Users */}
      {activeTab === 'users' && (
        <div style={s.tableCard}>
          <input style={s.searchInput} placeholder="Search by email..." value={search} onChange={e => setSearch(e.target.value)} />
          {filteredUsers.length === 0 ? (
            <div style={s.empty}>No users found</div>
          ) : (
            <table style={s.table}>
              <thead>
                <tr>
                  {['ID', 'Email', 'Role', 'Joined', 'Scans', 'Action'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ ...s.td, color: '#555' }}>{u.id}</td>
                    <td style={s.td}>{u.email}</td>
                    <td style={s.td}>
                      <span style={u.is_admin ? s.adminBadge : s.userBadge}>
                        {u.is_admin ? '🛡️ Admin' : '👤 User'}
                      </span>
                    </td>
                    <td style={{ ...s.td, color: '#555', fontSize: '0.8rem' }}>{u.created_at}</td>
                    <td style={{ ...s.td, color: '#5ECFFF' }}>
                      {history.filter(h => h.email === u.email).length}
                    </td>
                    <td style={s.td}>
                      {!u.is_admin && (
                        <button style={s.deleteBtn} onClick={() => handleDeleteUser(u.id, u.email)}>
                          🗑️ Delete User
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* All Detections */}
      {activeTab === 'detections' && (
        <>
          <input
            style={{ ...s.searchInput, background: '#111', border: '1px solid #2a2a2a', borderRadius: '10px', color: '#e0e0e0', padding: '10px 14px', outline: 'none', fontFamily: 'inherit', marginBottom: '16px', width: '100%' }}
            placeholder="Search by email, label or verdict..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {filteredHistory.length === 0 ? (
            <div style={{ ...s.tableCard, textAlign: 'center', padding: '60px', color: '#555' }}>No detections found</div>
          ) : (
            filteredHistory.map((row) => (
              <div key={row.id} style={s.card}>
                <div style={s.itemHeader}>
                  <div style={s.itemMeta}>
                    <span style={{ color: '#5ECFFF', fontSize: '0.85rem', fontWeight: '600' }}>{row.email}</span>
                    <span style={{ color: '#888', fontSize: '0.85rem' }}>{row.type === 'image' ? '🖼️ Image' : '📝 Text'}</span>
                    <span style={row.result === 'Fake' ? s.fakeBadge : s.realBadge}>
                      {row.result === 'Fake' ? '❌ Fake' : '✅ Real'}
                    </span>
                    <span style={{ color: '#5ECFFF', fontSize: '0.85rem', fontWeight: '600' }}>{row.confidence}%</span>
                    <span style={{ color: '#666', fontSize: '0.8rem' }}>{row.label}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ color: '#555', fontSize: '0.75rem' }}>{row.timestamp}</span>
                    {row.content && (
                      <button style={s.viewBtn} onClick={() => setExpandedId(expandedId === row.id ? null : row.id)}>
                        {expandedId === row.id ? 'Hide' : 'View'}
                      </button>
                    )}
                    <button style={s.deleteBtn} onClick={() => handleDeleteDetection(row.id)}>🗑️ Delete</button>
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
        </>
      )}
    </div>
  );
}