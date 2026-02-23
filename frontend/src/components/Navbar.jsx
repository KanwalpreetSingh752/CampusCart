import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Plus, LogOut, LayoutDashboard, Search } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <header className="header-minimal">
            <nav className="container-minimal nav-minimal">
                <NavLink to="/" className="brand-logo">
                    UniCart
                </NavLink>

                <div className="nav-links">
                    <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        Catalog
                    </NavLink>

                    {user ? (
                        <>
                            <NavLink to="/add-product" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <Plus size={18} style={{ marginRight: '4px' }} /> Sell
                            </NavLink>
                            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <ShoppingBag size={18} style={{ marginRight: '4px' }} /> Orders
                            </NavLink>
                            {user.role === 'ADMIN' && (
                                <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                    <LayoutDashboard size={18} style={{ marginRight: '4px' }} /> Admin
                                </NavLink>
                            )}
                            <button onClick={handleLogout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <LogOut size={18} style={{ marginRight: '4px' }} /> Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className="nav-link">Sign In</NavLink>
                            <NavLink to="/register" className="btn-primary-minimal">Get Started</NavLink>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
