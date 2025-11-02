import React, { createContext, useContext, useEffect, useState } from "react"; // <-- এই লাইন-টা ঠিক করা হয়েছে
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseConfig"; // আমাদের Firebase config

// 1. Context-এর টাইপ বা কাঠামো ডিফাইন করা
interface AuthContextType {
  currentUser: User | null; // বর্তমানে কোন ইউজার লগইন আছে (বা null)
  loading: boolean;       // লগইন স্ট্যাটাস লোড হচ্ছে কিনা
}

// 2. আসল Context-টা তৈরি করা
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 3. একটা 'Provider' কম্পোনেন্ট বানানো, যেটা পুরো অ্যাপকে 'wrap' করবে
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChanged হলো Firebase-এর একটা 'সিস্টেম'
    // এটা লগইন বা লগআউট হলেই নিজে থেকে কাজ করে
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user); // ইউজার লগইন করলে 'user' অবজেক্ট, না করলে 'null'
      setLoading(false);
    });

    // কম্পোনেন্ট বন্ধ হলে এই সিস্টেম-টাও বন্ধ করে দেওয়া
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading,
  };

  // 'value' (অর্থাৎ currentUser) -কে পুরো অ্যাপের মধ্যে ছড়িয়ে দেওয়া
  // লোডিং শেষ না হওয়া পর্যন্ত অ্যাপ না দেখানো
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// 4. একটা সহজ 'hook' বানানো, যাতে অন্য ফাইল থেকে সহজে ইউজার-কে পাওয়া যায়
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}