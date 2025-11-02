import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebaseConfig';
import { useAuth } from '../AuthContext'; 

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  const { currentUser, loading } = useAuth(); 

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

  // --- ডিজাইনের স্টাইল (একবার) ---
  const formStyle: React.CSSProperties = {
    padding: '2rem',
    maxWidth: '500px',
    margin: '2rem auto',
    backgroundColor: '#ffffff',
    borderRadius: '0.5rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
  };
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    marginTop: '0.5rem',
    boxSizing: 'border-box'
  };
  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '1rem',
    fontWeight: '500',
    color: '#111827',
  };
  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#16a34a', // সবুজ বাটন
    color: 'white',
    fontWeight: 'bold',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    border: 'none',
    marginTop: '1rem'
  };
  const errorStyle: React.CSSProperties = {
    color: 'red',
    marginTop: '1rem',
  };
  const messageStyle: React.CSSProperties = {
    color: 'green',
    marginTop: '1rem',
  };

  if (loading || currentUser) {
    return <div>Loading...</div>; 
  }

  return (
    <div style={formStyle}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>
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
    </div>
  );
}