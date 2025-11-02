import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useAuth } from '../AuthContext';

export default function ScanOffer() {
    const { currentUser, loading: authLoading } = useAuth();
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (authLoading || !currentUser) {
            return; // লগইন না করলে স্ক্যানার চালু হবে না
        }

        const scanner = new Html5QrcodeScanner(
            'qr-reader', // HTML div-এর ID
            { 
                fps: 10, 
                qrbox: { width: 250, height: 250 } 
            },
            false // verbose
        );

        const onScanSuccess = (decodedText: string, decodedResult: any) => {
            scanner.clear();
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
            if (scanner) {
                scanner.clear().catch(err => console.warn("Failed to clear scanner:", err));
            }
        };
    }, [currentUser, authLoading]);

    // --- Styles ---
    const pageStyle: React.CSSProperties = { maxWidth: '500px', margin: '3rem auto', padding: '2rem', textAlign: 'center' };
    const headingStyle: React.CSSProperties = { fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' };
    const readerStyle: React.CSSProperties = { border: '2px solid #e5e7eb', borderRadius: '0.5rem', overflow: 'hidden' };
    const loadingStyle: React.CSSProperties = { textAlign: 'center', color: '#6b7280', margin: '2rem 0' };
    // --- Styles End ---

    if (authLoading) {
        return <div style={loadingStyle}>Loading scanner...</div>;
    }
    if (!currentUser) {
        return <div style={loadingStyle}>Please <a href="/login" style={{color: '#2563eb'}}>log in</a> to scan offers.</div>;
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