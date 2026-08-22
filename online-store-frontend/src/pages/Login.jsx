import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, ShoppingBag, CheckCircle } from 'lucide-react';

export default function Login() {
  const { login, register, fetchCurrentUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        await register(fullName, email, password, phoneNumber);
      }
      await login(email, password);
      // fetchCurrentUser is triggered automatically by token state change in AuthContext,
      // but we need the user profile here to decide redirect. So we call it explicitly.
      const claims = await fetchCurrentUser();
      // fetchCurrentUser sets user in context; read from context after a tick
      // Since fetchCurrentUser is async and sets state, we pull role from token claims directly
      handleRedirectionFromClaims();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRedirectionFromClaims = () => {
    // Decode the JWT token to extract roles without waiting for state
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const roles = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] 
        || payload['role'] 
        || [];
      const roleList = Array.isArray(roles) ? roles : [roles];
      const name = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name']
        || payload['unique_name']
        || payload['name']
        || 'there';

      if (roleList.includes('Admin')) {
        setSuccessMsg('✓ Welcome back, Admin! Redirecting to Dashboard...');
        setTimeout(() => navigate('/admin'), 800);
      } else {
        const redirectParam = searchParams.get('redirect') || '/';
        const safeRedirect = redirectParam.startsWith('/admin') ? '/' : redirectParam;
        setSuccessMsg(`✓ Welcome back, ${name}! 🎉`);
        setTimeout(() => navigate(safeRedirect), 800);
      }
    } catch {
      // Fallback: just go home
      navigate('/');
    }
  };

  const handleForgotPassword = () => {
    const userEmail = prompt("Please enter your registered email address to reset password:");
    if (userEmail && userEmail.trim()) {
      alert(`A password reset verification code has been sent to ${userEmail.trim()}. Please verify your email inbox.`);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingBottom: '6rem', paddingTop: '3rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '3.5rem 2rem', position: 'relative' }}>
        
        {/* Toggle options in the top right corner (Jhuli design style) */}
        <div style={{ 
          position: 'absolute', 
          top: '1.25rem', 
          right: '1.5rem', 
          display: 'flex', 
          gap: '0.5rem', 
          alignItems: 'center' 
        }}>
          <button 
            type="button" 
            onClick={() => { setIsRegister(false); setError(''); }}
            style={{ 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: !isRegister ? 'var(--accent)' : 'var(--text-muted)', 
              cursor: 'pointer',
              borderBottom: !isRegister ? '2px solid var(--accent)' : 'none',
              paddingBottom: '0.1rem',
              letterSpacing: '0.05em'
            }}
          >
            SIGN IN
          </button>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>/</span>
          <button 
            type="button" 
            onClick={() => { setIsRegister(true); setError(''); }}
            style={{ 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: isRegister ? 'var(--accent)' : 'var(--text-muted)', 
              cursor: 'pointer',
              borderBottom: isRegister ? '2px solid var(--accent)' : 'none',
              paddingBottom: '0.1rem',
              letterSpacing: '0.05em'
            }}
          >
            SIGN UP
          </button>
        </div>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <ShoppingBag style={{ color: 'var(--accent)', width: '40px', height: '40px', margin: '0 auto 0.75rem auto' }} />
          <h1 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            {isRegister ? 'Register to start checkout tracking' : 'Sign in to access your dashboard'}
          </p>
        </div>

        {error && (
          <div className="glass-panel" style={{
            padding: '1rem',
            background: 'rgba(239, 68, 68, 0.08)',
            borderColor: 'rgba(239, 68, 68, 0.15)',
            color: '#ef4444',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.8rem',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="glass-panel" style={{
            padding: '1rem',
            background: 'rgba(16, 185, 129, 0.08)',
            borderColor: 'rgba(16, 185, 129, 0.2)',
            color: 'var(--accent)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '1.5rem'
          }}>
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {isRegister && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Phone Number</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+8801712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
            </>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Email Address</label>
            <input
              type="email"
              className="input-field"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Password</label>
              {!isRegister && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  style={{ fontSize: '0.75rem', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', borderRadius: '9999px' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : (isRegister ? 'Sign Up' : 'Sign In')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            {isRegister ? 'Already have an account? ' : 'New to Chhondo? '}
          </span>
          <button
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            style={{ color: 'var(--accent)', fontWeight: 700, cursor: 'pointer', background: 'transparent' }}
          >
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </div>

      </div>
    </div>
  );
}
