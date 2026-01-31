import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from '../api/axios';
import { getCurrentLocation } from '../utils/geolocation';
import './Auth.css';

const Register = () => {
  const [step, setStep] = useState(1); // 1: Register, 2: Verify
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    location: ''
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const { setUser, user } = useContext(AuthContext);
  const navigate = useNavigate();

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
      // Simple error message without instructions
      const errorMsg = err.message || 'Could not detect location';
      setError(errorMsg);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await axios.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        location: formData.location,
        role: 'user'
      });
      setSuccess('Verification code sent to your email!');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const { data } = await axios.post('/auth/verify-registration', {
        email: formData.email,
        code: verificationCode
      });
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      
      setSuccess('Account verified successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    }
  };

  return (
    <div className="auth-container">
      {step === 1 ? (
        <form className="auth-form" onSubmit={handleRegister}>
          <h2>Create Account</h2>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          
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
          
          <button type="submit">Create Account</button>
          
          <div className="auth-links">
            <Link to="/login">Already have an account? Login</Link>
          </div>
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleVerify}>
          <h2>Verify Your Email</h2>
          <p style={{textAlign: 'center', color: '#666', marginBottom: '1rem'}}>
            We've sent a 6-digit code to<br/><strong>{formData.email}</strong>
          </p>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          
          <input
            type="text"
            placeholder="Enter 6-digit code"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            maxLength="6"
            required
            style={{textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem'}}
          />
          
          <button type="submit">Verify & Continue</button>
          
          <div className="auth-links">
            <button 
              type="button" 
              onClick={() => setStep(1)}
              style={{background: 'none', border: 'none', color: '#667eea', cursor: 'pointer'}}
            >
              ← Back to Registration
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Register;
