import React, { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
// generateReferralCode ফাংশন-টাকে আর ইমপোর্ট করার দরকার নেই
import { auth, db } from '../firebaseConfig'; 
import { useAuth } from '../AuthContext'; 

// --- নতুন: রেফারাল কোড তৈরির ফাংশন-টাকে এখানেই নিয়ে আসা হলো ---
const generateReferralCode = (length = 6): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};


export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('Neighbor');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { currentUser, loading } = useAuth();

  useEffect(() => {
    if (!loading && currentUser) {
      window.location.href = '/'; 
    }
  }, [currentUser, loading]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    if (!email || !password || password.length < 6) {
      setError("Email and valid Password (min 6 chars) are required.");
      setIsLoading(false);
      return;
    }

    try {
      // 1. Auth তৈরি হলো (এটা সফল)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      let generatedCode = null;
      if (userType === 'Neighbor') {
        // 2. Neighbour হলে কোড তৈরি হলো
        generatedCode = generateReferralCode();
      }

      const userData: any = {
        uid: user.uid,
        email: user.email,
        userType: userType,
        createdAt: new Date(),
        // 3. Firestore ডেটা সেভ করার জন্য সম্পূর্ণ ডেটা
        ...(userType === 'Neighbor' && generatedCode && { myReferralCode: generatedCode }),
        ...(userType === 'Business' && referralCode && { referredByCode: referralCode.trim().toUpperCase() }),
        ...(userType === 'Neighbor' && { isVerifiedNeighbor: false, subscriptionEndDate: null, currentTier: 'Level 0' }), // নতুন ডিফল্ট
        ...(userType === 'Business' && { verificationStatus: 'Unverified', subscriptionEndDate: null, subTier: 'None' }) // নতুন ডিফল্ট
      };

      // 4. Firestore-এ ডেটা সেভ করা (এখন কোনো বাধা থাকা উচিত নয়)
      await setDoc(doc(db, "users", user.uid), userData); 

      setMessage("Success! Your account has been created. Redirecting...");
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);

    } catch (err: any) {
      console.error("Error during sign up:", err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email address is already in use.');
      } else {
        setError(`An error occurred: ${err.message}`);
      }
    } finally {
       setIsLoading(false);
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
    backgroundColor: '#2563eb',
    color: 'white',
    fontWeight: 'bold',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    border: 'none',
    marginTop: '1rem',
    opacity: isLoading ? 0.7 : 1,
  };
  const radioContainerStyle: React.CSSProperties = {
    display: 'flex',
    gap: '1.5rem',
    marginTop: '0.5rem',
  };
  const errorStyle: React.CSSProperties = {
    color: 'red',
    marginTop: '1rem',
  };
  const messageStyle: React.CSSProperties = {
    color: 'green',
    marginTop: '1rem',
  };


  if (loading) {
      return <div>Loading...</div>;
  }

  return (
    <div style={formStyle}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>
        Create Your Account
      </h1>
      <form onSubmit={handleSignUp}>
        <label style={labelStyle}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={inputStyle}
            required
          />
        </label>
        <label style={labelStyle}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            style={inputStyle}
            required
            minLength={6}
          />
        </label>

        <label style={labelStyle}>
          I am a:
          <div style={radioContainerStyle}>
            <label>
              <input
                type="radio"
                name="userType"
                value="Neighbor"
                checked={userType === 'Neighbor'}
                onChange={(e) => setUserType(e.target.value)}
              /> Neighbor
            </label>
            <label>
              <input
                type="radio"
                name="userType"
                value="Business"
                checked={userType === 'Business'}
                onChange={(e) => setUserType(e.target.value)}
              /> Business
            </label>
          </div>
        </label>

        {userType === 'Business' && (
          <label style={labelStyle}>
            Referral Code (Optional)
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.trim().toUpperCase())}
              placeholder="Enter code if you have one"
              style={inputStyle}
              maxLength={6}
            />
          </label>
        )}

        <button type="submit" style={buttonStyle} disabled={isLoading}>
           {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>

        {error && <p style={errorStyle}>{error}</p>}
        {message && <p style={messageStyle}>{message}</p>}
      </form>
    </div>
  );
}