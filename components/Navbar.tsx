import React from "react";
import { useAuth } from "../AuthContext"; // <-- আমাদের বানানো 'ব্রেন'-টাকে ইমপোর্ট করা
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig"; // <-- আমাদের Firebase config

// Navbar পেজের জন্য নতুন, হাই-কোয়ালিটি কম্পোনেন্ট
export default function Navbar() {
  // 'ব্রেন' থেকে জানাচ্ছি বর্তমানে কোন ইউজার লগইন আছে
  const { currentUser } = useAuth();

  // লগআউট বাটনে ক্লিক করলে এই ফাংশন-টা কাজ করবে
  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log("User logged out");
      // লগআউট হয়ে গেলে, ইউজার-কে হোম পেজে পাঠিয়ে দেওয়া
      window.location.href = "/"; // পেজ রিফ্রেশ করে হোম-এ পাঠানো
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  // --- ডিজাইনের স্টাইল (আগের মতোই) ---
  const navStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 2rem",
    backgroundColor: "white",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
  };

  const logoStyle: React.CSSProperties = {
    fontSize: "1.5rem",
    fontWeight: "bold",
    color: "#2563eb", // নীল
    textDecoration: "none",
  };

  const navLinksStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
  };

  const linkStyle: React.CSSProperties = {
    color: "#374151", // ধূসর
    textDecoration: "none",
    fontWeight: "500",
  };

  const buttonStyle: React.CSSProperties = {
    padding: "0.5rem 1rem",
    borderRadius: "0.375rem",
    fontWeight: "600",
    cursor: "pointer",
    textDecoration: "none",
    border: "none",
  };

  const primaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#2563eb", // নীল
    color: "white",
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#dc2626", // লাল (লগআউট)
    color: "white",
  };

  const greenButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#16a34a", // সবুজ
    color: "white",
  };

  return (
    <nav style={navStyle}>
      <a href="/" style={logoStyle}>
        LocalAlert
      </a>
      <div style={navLinksStyle}>
        <a href="/feed" style={linkStyle}>
          Alert Feed
        </a>
        <a href="/create" style={greenButtonStyle}>
          Create Alert
        </a>

        {/* --- আসল লজিক (Logic) এখানেই --- */}

        {currentUser ? (
          // If user is logged in
          <>
            <span style={{ color: "#6b7280" }}>Hello, {currentUser.email}</span>
            <a href="/profile" style={linkStyle}>
              My Profile
            </a>{" "}
            {/* <-- Add this link */}
            <button onClick={handleLogout} style={secondaryButtonStyle}>
              Logout
            </button>
          </>
        ) : (
          // যদি ইউজার লগইন করা না থাকে (currentUser is null)
          <>
            <a href="/login" style={linkStyle}>
              Login
            </a>
            <a href="/signup" style={primaryButtonStyle}>
              Sign Up
            </a>
          </>
        )}
      </div>
    </nav>
  );
}
