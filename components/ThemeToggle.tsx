import React from 'react';
import { useAuth } from '../AuthContext'; // আমাদের AuthContext

export default function ThemeToggle() {
  const { theme, toggleTheme } = useAuth(); // থিম স্টেট এবং টগল ফাংশন নিলাম

  // --- Styles for the Modern Toggle ---
  
  // বাটনের বাইরের অংশ
  const toggleContainerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.25rem', // 4px
    width: '3.5rem', // 56px
    height: '1.75rem', // 28px
    borderRadius: '9999px', // Full rounded
    cursor: 'pointer',
    backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb', // Dark/Light background
    position: 'relative',
    border: '1px solid #4b5563',
  };

  // ভেতরের আইকন (Sun/Moon)
  const iconStyle: React.CSSProperties = {
    width: '1.25rem', // 20px
    height: '1.25rem', // 20px
    lineHeight: '1.25rem',
    textAlign: 'center',
    fontSize: '0.9rem', // 14px
    position: 'absolute',
    transition: 'opacity 0.2s ease-in-out',
  };
  
  const sunIconStyle: React.CSSProperties = {
      ...iconStyle,
      left: '0.35rem', // 6px
      opacity: theme === 'light' ? 1 : 0, // শুধু light মোডে দেখা যাবে
  };
  
  const moonIconStyle: React.CSSProperties = {
      ...iconStyle,
      right: '0.35rem', // 6px
      opacity: theme === 'dark' ? 1 : 0, // শুধু dark মোডে দেখা যাবে
  };

  // সাদা গোল বাটন (Slider)
  const toggleSliderStyle: React.CSSProperties = {
    width: '1.375rem', // 22px
    height: '1.375rem', // 22px
    borderRadius: '50%',
    backgroundColor: 'white',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s ease-in-out',
    // থিম অনুযায়ী অবস্থান পরিবর্তন
    transform: theme === 'dark' ? 'translateX(1.625rem)' : 'translateX(0)',
  };

  return (
    <button 
      onClick={toggleTheme} 
      style={toggleContainerStyle} 
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      aria-label="Toggle dark mode"
    >
      <span style={sunIconStyle}>☀️</span>
      <span style={moonIconStyle}>🌙</span>
      <div style={toggleSliderStyle}></div>
    </button>
  );
}