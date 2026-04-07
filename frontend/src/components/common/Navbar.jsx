import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LogOut, Mic2, LayoutDashboard, Swords } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/dashboard" className="navbar-brand">
          <Swords size={22} />
          <span>DebateAI</span>
        </Link>

        <div className="navbar-links">
          <Link
            to="/dashboard"
            className={`navbar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </Link>
          <Link
            to="/topic"
            className={`navbar-link ${location.pathname === '/topic' ? 'active' : ''}`}
          >
            <Mic2 size={16} />
            New Debate
          </Link>
        </div>

        <div className="navbar-right">
          <span className="navbar-username">@{user.username}</span>
          <button className="btn btn-outline btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
