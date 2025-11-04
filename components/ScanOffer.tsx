import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScannerState } from 'html5-qrcode'; // <-- Html5QrcodeScannerState import kora holo
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***

export default function ScanOffer() {
    // *** Notun: 'theme' context theke neoa holo ***
    const { currentUser, loading: authLoading, theme } = useAuth();
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [error, setError] = useState('');
    
    // *** Notun: Scanner-ke state-e rakha holo cleanup-er jonno ***
    const [scannerInstance, setScannerInstance] = useState<Html5QrcodeScanner | null>(null);

    useEffect(() => {
        if (authLoading || !currentUser || scannerInstance) {
            return; // লগইন না করলে বা স্ক্যানার চালু থাকলে আর কিছু করবে না
        }

        const scanner = new Html5QrcodeScanner(
            'qr-reader', // HTML div-এর ID
            { 
                fps: 10, 
                qrbox: { width: 250, height: 250 } 
            },
            false // verbose
        );
        setScannerInstance(scanner); // <-- Scanner-ke state-e save kora holo

        const onScanSuccess = (decodedText: string, decodedResult: any) => {
            // scanner.clear(); // <-- Ekhane clear na korleo cholbe, redirect hobe
            setScanResult(decodedText);
            // স্ক্যান সফল হলে, ইউজারকে রিডিম পেজে পাঠান
            window.location.href = `/redeem-offer/${decodedText}`;
        };

        const onScanError = (errorMessage: string) => {
            // setError(errorMessage); // অনবরত এরর দেখানো বন্ধ করা হলো
        };

        scanner.render(onScanSuccess, onScanError);

        // কম্পোনেন্ট বন্ধ হলে স্ক্যানার বন্ধ করুন
        return () => {
            if (scanner && scanner.getState() !== Html5QrcodeScannerState.NOT_STARTED) { // 1 = NOT_STARTED
                 scanner.clear().catch(err => console.warn("Failed to clear scanner:", err));
                 setScannerInstance(null);
            }
        };
    }, [currentUser, authLoading, scannerInstance]); // <-- scannerInstance dependency jog holo

    // --- *** Theme Onujayi Dynamic Style *** ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#1f2937'; // Light Text / Dark Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#e5e7eb'; // Dark Border / Light Border
    const loadingText = isDark ? '#9ca3af' : '#6b7280'; // Loading Text Color

    // --- Styles (Dynamic Kora Holo) ---
    const pageStyle: React.CSSProperties = { 
        maxWidth: '500px', 
        margin: '3rem auto', 
        padding: '2rem', 
        textAlign: 'center',
        backgroundColor: cardBG, // <-- Dynamic
        borderRadius: '0.75rem', 
        boxShadow: isDark ? '0 6px 15px rgba(0, 0, 0, 0.2)' : '0 6px 15px rgba(0, 0, 0, 0.08)', // <-- Dynamic
        transition: 'background-color 0.2s ease-in-out',
    };
    
    const headingStyle: React.CSSProperties = { 
        fontSize: '1.8rem', 
        fontWeight: 'bold', 
        color: textPrimary, // <-- Dynamic
        marginBottom: '1.5rem' 
    };
    
    const readerStyle: React.CSSProperties = { 
        border: `2px solid ${borderLight}`, // <-- Dynamic
        borderRadius: '0.5rem', 
        overflow: 'hidden',
        marginTop: '1.5rem',
    };
    
    const loadingStyle: React.CSSProperties = { 
        textAlign: 'center', 
        color: loadingText, // <-- Dynamic
        margin: '2rem 0' 
    };
    // --- Styles End ---

    if (authLoading) {
        return <div style={loadingStyle}>Loading scanner...</div>;
    }

    // *** Notun: Login check-ke return-er bhitore ana holo ***
    if (!currentUser) {
        return (
            <div style={pageStyle}>
                 <p style={{...loadingStyle, margin: 0, color: isDark ? '#f59e0b' : '#d97706'}}>
                     Please <a href="/login" style={{color: '#2563eb'}}>log in</a> to scan offers.
                 </p>
            </div>
        );
    }

    return (
        <div style={pageStyle}>
            <h1 style={headingStyle}>Scan Business Offer QR</h1>
            {scanResult ? (
                <div style={loadingStyle}>Success! Redirecting to offer...</div>
            ) : (
                <div id="qr-reader" style={readerStyle}></div>
            )}
            {error && <p style={{color: 'red', marginTop: '1rem'}}>{error}</p>}
        </div>
    );
}
