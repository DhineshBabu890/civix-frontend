import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      '⚠️ Are you sure you want to logout?\n\nYou will be redirected to the landing page.'
    );
    
    if (confirmLogout) {
      logout();
      navigate('/');
    }
  };

  const handleHomeClick = (e) => {
    // Only show warning if user is logged in and not already on dashboard
    if (user && location.pathname !== '/dashboard') {
      const confirmHome = window.confirm(
        '⚠️ Navigate to Home?\n\nYou will be redirected to the dashboard.'
      );
      
      if (!confirmHome) {
        e.preventDefault();
      }
    }
  };

  if (!user) {
    return (
      <nav className="navbar">
        <div className="nav-brand">CivicX Platform</div>
        <div className="nav-links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/admin/login">Admin</Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="nav-brand" onClick={handleHomeClick}>CivicX Platform</Link>
      <div className="nav-links">
        <Link to="/dashboard" onClick={handleHomeClick}>Home</Link>
        <Link to="/petitions">Petitions</Link>
        <Link to="/polls">Polls</Link>
        <Link to="/reports">Reports</Link>
        {user.role === 'admin' && (
          <Link to="/officials">Officials</Link>
        )}
      </div>
      <div className="nav-user">
        <NotificationBell />
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
