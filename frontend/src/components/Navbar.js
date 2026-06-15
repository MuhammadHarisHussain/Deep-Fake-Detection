import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const styles = {
  nav: { background: '#111', borderBottom: '1px solid #2a2a2a', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', position: 'sticky', top: 0, zIndex: 100 },
  logo: { fontSize: '1.2rem', fontWeight: '700', color: '#5ECFFF', textDecoration: 'none' },
  links: { display: 'flex', gap: '6px', alignItems: 'center' },
  link: { padding: '8px 14px', borderRadius: '8px', textDecoration: 'none', color: '#888', fontSize: '0.875rem' },
  activeLink: { padding: '8px 14px', borderRadius: '8px', textDecoration: 'none', color: '#fff', fontSize: '0.875rem', background: '#2EA8FF' },
  userEmail: { color: '#666', fontSize: '0.8rem', marginRight: '4px' },
  logoutBtn: { padding: '8px 14px', borderRadius: '8px', border: '1px solid #2a2a2a', background: 'transparent', color: '#888', cursor: 'pointer', fontSize: '0.875rem' },
  loginBtn: { padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#2EA8FF', color: '#fff', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', textDecoration: 'none' },
};

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = user?.is_admin
    ? [['/', 'Home'], ['/admin', '🛡️ Admin']]
    : [['/', 'Home'], ['/detect', 'Detect'], ['/simulation', 'Simulation'], ['/history', 'History'], ['/about', 'About']];

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>⚡ FakeDetect</Link>
      <div style={styles.links}>
        {navLinks.map(([path, label]) => (
          <Link key={path} to={path} style={isActive(path) ? styles.activeLink : styles.link}>
            {label}
          </Link>
        ))}
        {user ? (
          <>
            <span style={styles.userEmail}>{user.email}</span>
            <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login" style={styles.loginBtn}>Login</Link>
        )}
      </div>
    </nav>
  );
}