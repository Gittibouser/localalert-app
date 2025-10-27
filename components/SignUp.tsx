import React, { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, Timestamp } from "firebase/firestore"; // Timestamp লাগবে UserData-র জন্য
import { auth, db } from '../firebaseConfig'; // generateReferralCode এখানে নেই
import { useAuth } from '../AuthContext';

// --- রেফারাল কোড তৈরির ফাংশন (ফাইলের ভেতরে) ---
const generateReferralCode = (length = 6): string => {
  console.log("[Signup Func] Generating referral code..."); // Debug
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  console.log("[Signup Func] Generated code:", result); // Debug
  return result;
};

// --- UserData Interface (এখানে ডিফাইন করা হলো) ---
interface UserData {
    uid: string;
    email: string | null;
    userType: string;
    createdAt: Timestamp; // Changed from Date to Timestamp
    myReferralCode?: string;
    referredByCode?: string;
    isVerifiedNeighbor?: boolean;
    subscriptionEndDate?: Timestamp | null;
    walletBalance?: number;
    activeReferredBusinesses?: number;
    currentTierLevel?: number;
    verificationStatus?: string; // For Businesses
    subTier?: string; // Business Sub Tier
    earningSuspended?: boolean; // For suspension
    suspensionReason?: string;
    // Add any other fields you expect in your user document
}
// --- UserData Interface শেষ ---


export default function SignUp() {
  // --- Hooks (একদম উপরে) ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('Neighbor');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { currentUser, loading: authLoading } = useAuth();
  // --- Hooks শেষ ---

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && currentUser) {
      window.location.href = '/';
    }
  }, [currentUser, authLoading]);

  // Handle Signup Logic
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMessage(''); setIsLoading(true);
    console.log("[Signup Handle] Signup process started...");

    // Basic Validation
    if (!email || !password) {
      setError("Email and Password cannot be empty."); setIsLoading(false); return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long."); setIsLoading(false); return;
    }
    console.log("[Signup Handle] Validation passed. UserType:", userType);

    try {
      // 1. Create Auth User
      console.log("[Signup Handle] Attempting Auth Create...");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("[Signup Handle] Auth user created:", user.uid);

      // 2. Prepare Firestore Data
      let generatedCode: string | null = null;
      if (userType === 'Neighbor') {
        generatedCode = generateReferralCode(); // Generate code only for neighbors
      }

      // Explicitly define all fields for the UserData type
      const userData: UserData = {
        uid: user.uid,
        email: user.email,
        userType: userType,
        createdAt: Timestamp.now(), // Use Firestore Timestamp here
        // Conditional fields - ensure undefined is not accidentally passed
        ...(userType === 'Neighbor' && generatedCode && { myReferralCode: generatedCode }),
        ...(userType === 'Business' && referralCode.trim() && { referredByCode: referralCode.trim().toUpperCase() }),
        ...(userType === 'Neighbor' && { isVerifiedNeighbor: false, subscriptionEndDate: null, walletBalance: 0, activeReferredBusinesses: 0, currentTierLevel: 0, earningSuspended: false }),
        ...(userType === 'Business' && { verificationStatus: 'Unverified', subscriptionEndDate: null, subTier: 'None' })
      };
      console.log("[Signup Handle] UserData prepared:", JSON.stringify(userData));

      // 3. Save to Firestore
      console.log("[Signup Handle] Attempting Firestore setDoc for user:", user.uid);
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(userDocRef, userData);
      console.log("[Signup Handle] Firestore setDoc SUCCESSFUL for user:", user.uid);

      setMessage("Success! Account created. Redirecting...");
      setTimeout(() => { window.location.href = '/'; }, 1500);

    } catch (authOrFirestoreError: any) {
      console.error("[Signup Handle] ERROR:", authOrFirestoreError); // Log the full error
      if (authOrFirestoreError.code?.startsWith('auth/')) { // Check if it's an Auth error
          if (authOrFirestoreError.code === 'auth/email-already-in-use') {
              setError('This email address is already in use.');
          } else if (authOrFirestoreError.code === 'auth/weak-password') {
              setError('Password should be at least 6 characters.');
          } else {
              setError(`Authentication Error: ${authOrFirestoreError.message}`);
          }
      } else { // Assume Firestore or other error
          setError(`Failed to save profile data: ${authOrFirestoreError.message}. Account created, please contact support.`);
          // IMPORTANT: Consider deleting the Auth user here if Firestore fails,
          // or implement a retry mechanism, or admin alert.
          // For now, we inform the user.
          // Example (Needs careful implementation):
          // if (userCredential?.user) {
          //    try { await deleteUser(userCredential.user); console.log("Auth user deleted due to Firestore failure."); }
          //    catch (deleteError) { console.error("Failed to delete auth user after Firestore error:", deleteError); }
          // }
      }
    } finally {
       setIsLoading(false);
       console.log("[Signup Handle] Signup process finished.");
    }
  };

  // --- Style definitions (Only Once) ---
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
  // Redirect is handled by useEffect if currentUser exists

  return (
    <div style={formStyle}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>
        Create Your Account
      </h1>
      <form onSubmit={handleSignUp}>
        {/* Email */}
        <label style={labelStyle}> Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} required />
        </label>
        {/* Password */}
        <label style={labelStyle}> Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" style={inputStyle} required minLength={6} />
        </label>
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