import React, { createContext, useContext, useEffect, useState, useCallback } from "react"; // <-- useCallback যোগ করা হলো
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseConfig"; 

// 1. Context-এর টাইপ বা কাঠামো ডিফাইন করা
interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  theme: 'light' | 'dark'; // <-- *** নতুন: থিম স্টেট ***
  toggleTheme: () => void; // <-- *** নতুন: থিম পরিবর্তনের ফাংশন ***
}

// 2. আসল Context-টা তৈরি করা
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 3. একটা 'Provider' কম্পোনেন্ট বানানো
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // *** নতুন: ডার্ক মোড স্টেট ***
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    // পেজ লোড হওয়ার সময় localStorage থেকে পুরনো পছন্দ লোড করুন
    const savedTheme = localStorage.getItem('theme');
    return (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light'; // ডিফল্ট 'light'
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user); 
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // *** নতুন: থিম পরিবর্তন করার ফাংশন ***
  const toggleTheme = useCallback(() => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme); // নতুন পছন্দ সেভ করুন
      return newTheme;
    });
  }, []); // খালি dependency array

  const value = {
    currentUser,
    loading,
    theme, // <-- নতুন
    toggleTheme, // <-- নতুন
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// 4. একটা সহজ 'hook' বানানো
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}