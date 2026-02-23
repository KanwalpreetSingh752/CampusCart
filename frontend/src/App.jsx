import { Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom';
import './App.css';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Register from './pages/Register';
import AddProduct from './pages/AddProduct';
import AdminDashboard from './pages/AdminDashboard';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import useNotifications from './hooks/useNotifications';
import { Bell, ArrowRight } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/products" replace />;
  }

  return (
    <div className="hero-wrapper" style={{ height: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="container-minimal" style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: '1.25rem', display: 'inline-block', padding: '0.4rem 0.8rem', background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', borderRadius: '4px', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Semester Exchange 2026
        </div>

        <h1 className="hero-title" style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800 }}>
          Campus Trading <br /> Standardized.
        </h1>

        <p style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '2.25rem', lineHeight: 1.5, maxWidth: '500px', margin: '0 auto 2.25rem auto' }}>
          A professional, university-exclusive marketplace. <br />
          Trade with verified peers, safely and efficiently.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <NavLink to="/products" className="btn-primary-minimal">
            Browse Catalog <ArrowRight size={16} style={{ marginLeft: '6px' }} />
          </NavLink>
          <NavLink to="/register" className="btn-secondary">
            Join Platform
          </NavLink>
        </div>

        <div style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', borderTop: '1px solid var(--border-light)', paddingTop: '3rem', textAlign: 'left', maxWidth: '800px', margin: '4rem auto 0 auto' }}>
          <div>
            <h4 style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>Secure</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified student accounts only.</p>
          </div>
          <div>
            <h4 style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>Direct</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Peer-to-peer, zero fee trading.</p>
          </div>
          <div>
            <h4 style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>Unified</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tailored for campus essentials.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  const { user } = useAuth();
  const location = useLocation();
  const notification = useNotifications();

  return (
    <div className="app-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {notification && (
        <div className="toast-notification" style={{ background: '#ffffff', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '4px', color: 'white', display: 'flex' }}>
            <Bell size={16} />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-main)' }}>Notification</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{notification.message}</p>
          </div>
        </div>
      )}

      <Navbar />

      <main style={{ flex: 1, overflow: location.pathname === '/' ? 'hidden' : 'auto' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/add-product" element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
