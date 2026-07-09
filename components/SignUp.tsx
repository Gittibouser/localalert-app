import React, { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword, sendEmailVerification, signOut, updateProfile } from "firebase/auth";
// Firestore imports for polling
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from '../firebaseConfig';
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***
// Cloud Functions SDK-এর জন্য নতুন ইমপোর্ট
import { getFunctions, httpsCallable } from "firebase/functions";


// UserData Interface (শুধু সাইন-আপের সময় চেক করার জন্য)
interface UserData {
    userType?: string;
    subscriptionEndDate?: any; // Simple type for this file
}


export default function SignUp() {
  // --- Hooks ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [userType, setUserType] = useState('Neighbor');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // *** Notun: 'theme' context theke neoa holo ***
  const { currentUser, loading: authLoading, theme } = useAuth(); 
  // --- End Hooks ---

  // Initialize Cloud Functions
  const functions = getFunctions();
  const callCreateProfile = httpsCallable(functions, 'createuserprofile'); // <-- নতুন ফাংশনকে ডাকা

  // Redirect if already logged in (but not during the signup process)
  useEffect(() => {
    if (!authLoading && currentUser && !isLoading) {
      window.location.href = '/';
    }
  }, [currentUser, authLoading, isLoading]);

  // Handle Signup Logic
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMessage(''); setIsLoading(true);

    if (!name || !email || !password || password.length < 6) {
      setError("Name, Email, and valid Password (min 6 chars) are required."); setIsLoading(false); return;
    }

    const strictMode = (import.meta as any).env.VITE_STRICT_EMAIL_CHECK === 'true';

    if (strictMode) {
      const blockedDomains = [
        'mailinator.com', 'yopmail.com', '10minutemail.com', 'tempmail.com', 
        'guerrillamail.com', 'sharklasers.com', 'dispostable.com', 'maildrop.cc',
        'temp-mail.org', 'nada.ltd', 'getnada.com', 'throwawaymail.com', 'tempmail.ninja'
      ];
      const domain = email.split('@')[1]?.toLowerCase();
      if (domain && blockedDomains.includes(domain)) {
        setError("Temporary or disposable email addresses are not allowed."); 
        setIsLoading(false); 
        return;
      }
    }

    try {
      // 1. Create Auth User (Authentication-এ ইউজার তৈরি করা, আগের মতোই)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update Firebase Auth Profile with Name
      await updateProfile(user, { displayName: name });

      // 2. Call Cloud Function to create the Firestore profile
      await callCreateProfile({
          email: user.email,
          displayName: name,
          userType: userType,
          referralCode: referralCode.trim()
      });
      
      // *** Notun: Popup dekhanor jonno flag set kora ***
      localStorage.setItem('isNewUser', 'true'); // Popup-er jonno flag

      if (strictMode) {
          await sendEmailVerification(user);
          await signOut(auth);
          setMessage("Account created! Please check your email to verify your account before logging in.");
          setIsLoading(false);
          return;
      }

      setMessage("Account created successfully! Redirecting...");
      window.location.href = '/profile';
    } catch (error: any) {
      console.error("[Signup] Final Error:", error);
      // Handle different error types
      if (error.code === 'auth/email-already-in-use') {
          setError('This email address is already in use.');
      } else if (error.code === 'internal') { // Error from our Cloud Function
           setError(`Server Error: Failed to save profile. Please contact support.`);
      } else {
          setError(`Error creating account: ${error.message}`);
      }
      setIsLoading(false); // Stop loading on error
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
  const accentColor = isDark ? '#3b82f6' : '#2563eb'; // Notun accent color

  // --- Style definitions (Dynamic Kora Holo) ---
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
    '::placeholder': { 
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
    backgroundColor: '#2563eb', // Neel button
    color: 'white', 
    fontWeight: 'bold', 
    borderRadius: '0.375rem', 
    cursor: 'pointer', 
    border: 'none', 
    marginTop: '1rem', 
    opacity: isLoading ? 0.7 : 1 
  };
  
  const radioContainerStyle: React.CSSProperties = { 
    display: 'flex', 
    gap: '1.5rem', 
    marginTop: '0.5rem',
    color: textPrimary, // <-- Dynamic (Radio button text)
  };

  // *** Notun: Radio button-er jonno style ***
  const radioInputStyle: React.CSSProperties = {
      accentColor: accentColor, // <-- Radio button-er rong bodlabe
  };
  
  const errorStyle: React.CSSProperties = { 
    color: '#ef4444', // Bright red
    marginTop: '1rem', 
    fontWeight: '500' 
  };
  
  const messageStyle: React.CSSProperties = { 
    color: '#22c55e', // Bright green
    marginTop: '1rem', 
    fontWeight: '500' 
  };
  
  const loadingOverlayStyle: React.CSSProperties = { 
    textAlign: 'center', 
    color: loadingText, // <-- Dynamic
    margin: '2rem 0', 
    fontStyle: 'italic' 
  };
  
  const loginLinkStyle: React.CSSProperties = {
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
  // --- Styles End ---

  if (authLoading) { return <div style={loadingOverlayStyle}>Loading...</div>; }

  return (
    <div style={formStyle}>
      <h1 style={headingStyle}>Create Your Account</h1>
      <form onSubmit={handleSignUp}>
        {/* Name */}
        <label style={labelStyle}> {userType === 'Business' ? 'Business Name' : 'Full Name'} <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={userType === 'Business' ? 'Your Business Name' : 'Your Full Name'} style={inputStyle} required /> </label>
        {/* Email */}
        <label style={labelStyle}> Email <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} required /> </label>
        {/* Password */}
        <label style={labelStyle}> Password <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" style={inputStyle} required minLength={6} /> </label>
        {/* User Type Radio */}
        <label style={labelStyle}> I am a:
          <div style={radioContainerStyle}>
            {/* *** Bhul Thik Kora Holo: typeA -> type *** */}
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <input 
                type="radio" 
                name="userType" 
                value="Neighbor" 
                checked={userType === 'Neighbor'} 
                onChange={(e) => setUserType(e.target.value)} 
                style={radioInputStyle} // <-- Notun style jog holo
              /> 
              Neighbor 
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <input 
                type="radio" 
                name="userType" 
                value="Business" 
                checked={userType === 'Business'} 
                onChange={(e) => setUserType(e.target.value)} 
                style={radioInputStyle} // <-- Notun style jog holo
              /> 
              Business 
            </label>
          </div>
        </label>
        {/* Referral Code Input (Conditional) */}
        {userType === 'Business' && (
          <label style={labelStyle}> Referral Code (Optional)
            <input type="text" value={referralCode} onChange={(e) => setReferralCode(e.target.value.trim().toUpperCase())} placeholder="Enter code if you have one" style={inputStyle} maxLength={6} />
          </label>
        )}
        {/* Submit Button */}
        <button type="submit" style={buttonStyle} disabled={isLoading}> {isLoading ? 'Creating Account...' : 'Create Account'} </button>
        {/* Messages */}
        {error && <p style={errorStyle}>{error}</p>}
        {message && <p style={messageStyle}>{message}</p>}
      </form>
      
      {/* Notun Login Link */}
      <p style={loginLinkStyle}>
        Already have an account?{' '}
        <a href="/login" style={linkStyle}>
          Login
        </a>
      </p>
    </div>
  );
}

