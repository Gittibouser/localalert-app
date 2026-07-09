import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebaseConfig';
import { useAuth } from '../AuthContext'; 

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  // *** Notun: 'theme' context theke neoa holo ***
  const { currentUser, loading, theme } = useAuth(); 

  useEffect(() => {
    if (!loading && currentUser) {
      window.location.href = '/';
    }
  }, [currentUser, loading]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!email || !password) {
      setError("Email and Password cannot be empty.");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMessage("Success! You are now logged in. Redirecting...");
      setTimeout(() => {
        window.location.href = '/'; 
      }, 1500); 
    } catch (err: any) {
      console.error("Error during login:", err);
      if (err.code === 'auth/invalid-credential') {
        setError("Invalid email or password. Please try again.");
      } else {
        setError(err.message);
      }
    }
  };

  // --- *** Theme Onujayi Dynamic Style *** ---
  const isDark = theme === 'dark';
  
  const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
  const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
  const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
  const borderLight = isDark ? '#374151' : '#d1d5db'; // Dark Border / Light Border
  const inputBG = isDark ? '#374151' : '#ffffff'; // Dark Input / White Input
  const loadingText = isDark ? '#9ca3af' : '#6b7280'; // Loading Text Color

  // --- ডিজাইনের স্টাইল (Dynamic Kora Holo) ---
  const formStyle: React.CSSProperties = {
    padding: '2rem',
    maxWidth: '500px',
    margin: '2rem auto',
    backgroundColor: cardBG, // <-- Dynamic
    borderRadius: '0.5rem',
    boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.2)' : '0 4px 12px rgba(0, 0, 0, 0.05)', // <-- Dynamic
    transition: 'background-color 0.2s ease-in-out',
  };
  
  const headingStyle: React.CSSProperties = { 
    fontSize: '1.75rem', 
    fontWeight: 'bold', 
    marginBottom: '1.5rem', 
    color: textPrimary // <-- Dynamic
  };
  
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    border: `1px solid ${borderLight}`, // <-- Dynamic
    borderRadius: '0.375rem',
    marginTop: '0.5rem',
    boxSizing: 'border-box',
    backgroundColor: inputBG, // <-- Dynamic
    color: textPrimary, // <-- Dynamic
    '::placeholder': { // Placeholder color-er jonno
        color: textSecondary,
    }
  };
  
  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '1rem',
    fontWeight: '500',
    color: textSecondary, // <-- Dynamic
  };
  
  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#16a34a', // Sobuj button
    color: 'white',
    fontWeight: 'bold',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    border: 'none',
    marginTop: '1rem'
  };
  
  const errorStyle: React.CSSProperties = {
    color: '#ef4444', // Bright red
    marginTop: '1rem',
  };
  
  const messageStyle: React.CSSProperties = {
    color: '#22c55e', // Bright green
    marginTop: '1rem',
  };

  const signupLinkStyle: React.CSSProperties = {
    textAlign: 'center',
    marginTop: '1.5rem',
    fontSize: '0.9rem',
    color: textSecondary, // <-- Dynamic
  };

  const linkStyle: React.CSSProperties = {
    color: '#3b82f6', // Link-er jonno standard neel rong
    fontWeight: '600',
    textDecoration: 'none'
  }

  if (loading || currentUser) {
    return <div style={{ color: loadingText, textAlign: 'center', marginTop: '2rem' }}>Loading...</div>; // <-- Dynamic
  }

  return (
    <div style={formStyle}>
      <h1 style={headingStyle}>
        Login to Your Account
      </h1>
      <form onSubmit={handleLogin}>
        <label style={labelStyle}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={inputStyle}
          />
        </label>
        <label style={labelStyle}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={inputStyle}
          />
        </label>
        <button type="submit" style={buttonStyle}>
          Login
        </button>
        {error && <p style={errorStyle}>{error}</p>}
        {message && <p style={messageStyle}>{message}</p>}
      </form>
      
      {/* Notun Sign Up Link */}
      <p style={signupLinkStyle}>
        Don't have an account?{' '}
        <a href="/signup" style={linkStyle}>
          Sign Up
        </a>
      </p>
    </div>
  );
}
