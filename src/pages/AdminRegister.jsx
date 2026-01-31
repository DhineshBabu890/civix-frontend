import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { getCurrentLocation } from '../utils/geolocation';
import './Auth.css';

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    location: '',
    adminCode: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const ADMIN_SECRET_CODE = 'ADMIN2024'; // Change this to your secret code

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGetLocation = async () => {
    setLoadingLocation(true);
    setError('');
    
    try {
      const location = await getCurrentLocation();
      setFormData({ ...formData, location });
      setSuccess('Location detected!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      // Simple error message
      const errorMsg = err.message || 'Could not detect location';
      setError(errorMsg);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.adminCode !== ADMIN_SECRET_CODE) {
      setError('Invalid admin secret code');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      const response = await axios.post('/admin/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        location: formData.location
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
      setUser(response.data); // Update context
      
      setSuccess('Admin account created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Create Admin Account</h2>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        
        <input
          type="text"
          placeholder="Admin Secret Code"
          value={formData.adminCode}
          onChange={(e) => setFormData({...formData, adminCode: e.target.value})}
          required
        />
        
        <input
          type="text"
          placeholder="Full Name"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          required
        />
        
        <input
          type="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          required
        />
        
        <input
          type="tel"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={(e) => setFormData({...formData, phone: e.target.value})}
          required
        />
        
        <input
          type="text"
          placeholder="Location (City, State)"
          value={formData.location}
          onChange={(e) => setFormData({...formData, location: e.target.value})}
          required
        />
        <button 
          type="button" 
          onClick={handleGetLocation}
          disabled={loadingLocation}
          style={{
            padding: '0.35rem 0.75rem',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loadingLocation ? 'not-allowed' : 'pointer',
            fontSize: '0.8rem',
            fontWeight: '500',
            marginBottom: '0.75rem',
            transition: 'all 0.3s',
            opacity: loadingLocation ? 0.7 : 1,
            display: 'inline-block',
            width: 'auto'
          }}
          onMouseOver={(e) => !loadingLocation && (e.target.style.background = '#5568d3')}
          onMouseOut={(e) => !loadingLocation && (e.target.style.background = '#667eea')}
        >
          {loadingLocation ? '📍 Locating...' : '📍 Current Location'}
        </button>
        
        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={formData.password}
          onChange={(e) => setFormData({...formData, password: e.target.value})}
          required
        />
        
        <input
          type="password"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
          required
        />
        
        <button type="submit">Create Admin Account</button>
        
        <div className="auth-links">
          <Link to="/admin/login">Already have admin account? Login</Link>
          <Link to="/register">Create User Account</Link>
        </div>
      </form>
    </div>
  );
};

export default AdminRegister;
