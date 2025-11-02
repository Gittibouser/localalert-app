import React, { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from "firebase/auth";
// Firestore imports for polling
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from '../firebaseConfig';
import { useAuth } from '../AuthContext';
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
  const [userType, setUserType] = useState('Neighbor');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { currentUser, loading: authLoading } = useAuth();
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

  // Handle Signup Logic (বদলে গেল)
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMessage(''); setIsLoading(true);

    if (!email || !password || password.length < 6) {
      setError("Email and valid Password (min 6 chars) are required."); setIsLoading(false); return;
    }

    try {
      // 1. Create Auth User (Authentication-এ ইউজার তৈরি করা, আগের মতোই)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Call Cloud Function to create the Firestore profile (সার্ভারকে ডেটা তৈরির নির্দেশ)
      const result = await callCreateProfile({
          email: user.email,
          userType: userType,
          referralCode: referralCode.trim()
      });

      if ((result.data as any).status !== 'SUCCESS' && (result.data as any).status !== 'ALREADY_EXISTS') {
        throw new Error("Server failed to create profile data.");
      }

      setMessage("Account created successfully! Verifying profile...");

      // Poll for the user document to exist
      const userDocRef = doc(db, "users", user.uid);
      let attempts = 0;
      const poll = setInterval(async () => {
        const docSnap = await getDoc(userDocRef);
        attempts++;
        if (docSnap.exists()) {
          clearInterval(poll);
          setMessage("Profile verified! Redirecting...");
          window.location.href = '/profile';
        } else if (attempts > 10) {
          clearInterval(poll);
          setError("Could not verify profile creation. Please try logging in again.");
          setIsLoading(false); // Stop loading on failure
        }
      }, 1000);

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


  // --- Style definitions (আগের মতোই) ---
  const formStyle: React.CSSProperties = { padding: '2rem', maxWidth: '500px', margin: '2rem auto', backgroundColor: '#ffffff', borderRadius: '0.5rem', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', marginTop: '0.5rem', boxSizing: 'border-box' };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '1rem', fontWeight: '500', color: '#111827' };
  const buttonStyle: React.CSSProperties = { width: '100%', padding: '0.75rem', backgroundColor: '#2563eb', color: 'white', fontWeight: 'bold', borderRadius: '0.375rem', cursor: 'pointer', border: 'none', marginTop: '1rem', opacity: isLoading ? 0.7 : 1 };
  const radioContainerStyle: React.CSSProperties = { display: 'flex', gap: '1.5rem', marginTop: '0.5rem' };
  const errorStyle: React.CSSProperties = { color: 'red', marginTop: '1rem', fontWeight: '500' };
  const messageStyle: React.CSSProperties = { color: 'green', marginTop: '1rem', fontWeight: '500' };
  const loadingOverlayStyle: React.CSSProperties = { textAlign: 'center', color: '#6b7280', margin: '2rem 0', fontStyle: 'italic' };
  // --- Styles End ---

  if (authLoading) { return <div style={loadingOverlayStyle}>Loading...</div>; }

  return (
    <div style={formStyle}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>Create Your Account</h1>
      <form onSubmit={handleSignUp}>
        {/* Email */}
        <label style={labelStyle}> Email <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} required /> </label>
        {/* Password */}
        <label style={labelStyle}> Password <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" style={inputStyle} required minLength={6} /> </label>
        {/* User Type Radio */}
        <label style={labelStyle}> I am a:
          <div style={radioContainerStyle}>
            <label><input type="radio" name="userType" value="Neighbor" checked={userType === 'Neighbor'} onChange={(e) => setUserType(e.target.value)} /> Neighbor </label>
            <label><input type="radio" name="userType" value="Business" checked={userType === 'Business'} onChange={(e) => setUserType(e.target.value)} /> Business </label>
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
    </div>
  );
}