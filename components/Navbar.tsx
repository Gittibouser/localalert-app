import React from "react";
import { useAuth } from "../AuthContext"; 
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig"; 
import ThemeToggle from './ThemeToggle'; 

export default function Navbar() {
  // *** Notun: 'theme' context theke neoa holo ***
  const { currentUser, theme } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log("User logged out");
      window.location.href = "/"; 
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  // --- Theme Onujayi Dynamic Style ---
  const isDark = theme === 'dark';

  const navBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
  const textPrimary = isDark ? '#f3f4f6' : '#374151'; // Light Text / Dark Text
  const textSecondary = isDark ? '#9ca3af' : '#6b7280'; // Lighter Text / Gray Text
  const borderLight = isDark ? '#374151' : '#d1d5db'; // Dark Border / Light Border

  // --- Style Definitions ---
  const navStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "flex-start",
    alignItems: "center",
    padding: "1rem 2rem",
    backgroundColor: navBG, // <-- Dynamic
    boxShadow: isDark ? '0 2px 4px rgba(0, 0, 0, 0.3)' : '0 2px 4px rgba(0, 0, 0, 0.05)',
    transition: 'background-color 0.2s ease-in-out, color 0.2s ease-in-out',
    borderBottom: `1px solid ${borderLight}`, // <-- Dynamic Border
  };

  const docLinkStyle: React.CSSProperties = {
    fontSize: "1rem",
    fontWeight: "600",
    color: textSecondary, // <-- Dynamic
    textDecoration: "none",
    marginRight: "1.5rem",
    padding: "0.25rem 0.5rem",
    borderRadius: "0.375rem",
    border: `1px solid ${borderLight}`, // <-- Dynamic
    backgroundColor: isDark ? '#374151' : 'transparent', // <-- Dynamic
  };
  
  const logoStyle: React.CSSProperties = {
    fontSize: "1.5rem",
    fontWeight: "bold",
    color: "#2563eb",
    textDecoration: "none",
    marginRight: "2rem",
  };

  const navLinksStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
    marginLeft: "auto",
  };

  const linkStyle: React.CSSProperties = {
    color: textPrimary, // <-- Dynamic
    textDecoration: "none",
    fontWeight: "500",
  };

  // (Button style-gulo oporibortito)
  const buttonStyle: React.CSSProperties = {
    padding: "0.5rem 1rem",
    borderRadius: "0.375rem",
    fontWeight: "600",
    cursor: "pointer",
    textDecoration: "none",
    border: "none",
  };
  // ... (baki button style-gulo ekhanei thakbe) ...
  const primaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#2563eb", // Neel
    color: "white",
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#dc2626", // Lal (logout)
    color: "white",
  };

  const greenButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#16a34a", // Sobuj
    color: "white",
  };

  return (
    <nav style={navStyle}>
      <a href="/docs" style={docLinkStyle}>
        📄 Docs
      </a>
      
      <a href="/" style={logoStyle}>
        LocalAlert
      </a>
      
      <div style={navLinksStyle}>
        <ThemeToggle /> 
        
        <a href="/feed" style={linkStyle}>
          Alert Feed
        </a>
        <a href="/create" style={greenButtonStyle}>
          Create Alert
        </a>

        {currentUser ? (
          <>
            <span style={{ color: textSecondary }}>Hello, {currentUser.displayName || currentUser.email}</span> {/* <-- Dynamic */}
            <a href="/profile" style={linkStyle}>
              My Profile
            </a>
            <button onClick={handleLogout} style={secondaryButtonStyle}>
              Logout
            </button>
          </>
        ) : (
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