import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***
import { db } from '../firebaseConfig';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
// Cloud Function ব্যবহারের জন্য Import
import { getFunctions, httpsCallable } from "firebase/functions";

// Offer Interface
interface Offer {
    id: string;
    title: string;
    description: string;
    pointsRequired: number;
    businessId: string;
    isActive: boolean;
    expiryDate?: Timestamp;
}
// User Interface
interface UserData {
    pointsBalance?: number;
}

// এই পেজটি App.tsx থেকে offerId prop হিসাবে পাবে
export default function RedeemOffer({ offerId }: { offerId: string }) {
    // *** Notun: 'theme' context theke neoa holo ***
    const { currentUser, loading: authLoading, theme } = useAuth();
    const [offer, setOffer] = useState<Offer | null>(null);
    const [userPoints, setUserPoints] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isRedeeming, setIsRedeeming] = useState(false);
    
    // Cloud Function-কে কল করার প্রস্তুতি
    const functions = getFunctions();
    const redeemOfferCall = httpsCallable(functions, 'redeemOffer');

    useEffect(() => {
        const fetchDetails = async () => {
            if (!currentUser || !offerId) {
                setLoading(false);
                return;
            }
            setLoading(true); setError(''); setMessage('');
            try {
                // ১. অফারের তথ্য আনুন
                const offerDocRef = doc(db, "offers", offerId);
                const offerSnap = await getDoc(offerDocRef);
                
                if (!offerSnap.exists()) {
                    throw new Error("Offer not found or invalid QR code.");
                }
                
                const offerData = { id: offerSnap.id, ...offerSnap.data() } as Offer;

                // ২. অফারটি Active এবং Expired নয় তো?
                if (!offerData.isActive) {
                    throw new Error("This offer is no longer active.");
                }
                if (offerData.expiryDate && offerData.expiryDate.toDate() < new Date()) {
                    throw new Error("This offer has expired.");
                }
                setOffer(offerData);

                // ৩. ইউজারের পয়েন্ট ব্যালেন্স আনুন
                const userDocRef = doc(db, "users", currentUser.uid);
                const userSnap = await getDoc(userDocRef);
                if (userSnap.exists()) {
                    setUserPoints(userSnap.data()?.pointsBalance ?? 0);
                } else {
                    throw new Error("Could not find your user profile.");
                }

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchDetails();
        }
    }, [currentUser, authLoading, offerId]);

    // ডিল কনফার্ম করার ফাংশন
    const handleRedeem = async () => {
        if (!currentUser || !offer || isRedeeming) return;
        
        if (userPoints === null || userPoints < offer.pointsRequired) {
            setError(`You need ${offer.pointsRequired} points, but you only have ${userPoints ?? 0}.`);
            return;
        }

        setIsRedeeming(true); setError(''); setMessage('');
        
        try {
            // ** এখানে আমরা Cloud Function-কে কল করব **
            const result = await redeemOfferCall({ offerId: offer.id });
            
            // @ts-ignore
            if (result.data.success) {
                // @ts-ignore
                setMessage(result.data.message || "Redemption Successful! Deal Confirmed.");
                // পয়েন্ট ব্যালেন্স আপডেট করুন
                setUserPoints(currentPoints => (currentPoints !== null ? currentPoints - offer.pointsRequired : 0));
            } else {
                // @ts-ignore
                throw new Error(result.data.error || "Redemption failed.");
            }
            
        } catch (err: any) {
            setError(`Error: ${err.message}`);
        } finally {
            setIsRedeeming(false);
        }
    };

    // --- *** Theme Onujayi Dynamic Style *** ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
    const loadingText = isDark ? '#9ca3af' : '#6b7280'; // Loading Text Color
    const disabledButtonBG = isDark ? '#4b5563' : '#d1d5db'; // Disabled Button BG

    // --- Styles (Dynamic Kora Holo) ---
    const pageStyle: React.CSSProperties = { 
        maxWidth: '500px', 
        margin: '3rem auto', 
        padding: '2rem', 
        backgroundColor: cardBG, // <-- Dynamic
        borderRadius: '0.75rem', 
        boxShadow: isDark ? '0 6px 15px rgba(0, 0, 0, 0.2)' : '0 6px 15px rgba(0, 0, 0, 0.08)', // <-- Dynamic
        textAlign: 'center',
        transition: 'background-color 0.2s ease-in-out',
    };
    
    const titleStyle: React.CSSProperties = { 
        fontSize: '1.5rem', 
        fontWeight: 'bold', 
        color: textPrimary, // <-- Dynamic
        marginBottom: '1rem' 
    };
    
    const descriptionStyle: React.CSSProperties = {
        color: textSecondary, // <-- Dynamic
        marginBottom: '1rem'
    };

    const pointsStyle: React.CSSProperties = { 
        fontSize: '2rem', 
        fontWeight: 'bold', 
        color: '#7c3aed', // Purple
        margin: '1rem 0' 
    };
    
    const balanceStyle: React.CSSProperties = { 
        fontSize: '1rem', 
        color: textSecondary, // <-- Dynamic
        marginBottom: '1.5rem' 
    };
    
    const buttonStyle: React.CSSProperties = { 
        width: '100%', 
        padding: '0.8rem', 
        backgroundColor: '#16a34a', // Sobuj
        color: 'white', 
        fontWeight: 'bold', 
        borderRadius: '0.375rem', 
        cursor: 'pointer', 
        border: 'none', 
        marginTop: '1.5rem', 
        opacity: isRedeeming ? 0.7 : 1, 
        fontSize: '1.1rem' 
    };
    
    const errorStyle: React.CSSProperties = { 
        color: isDark ? '#fca5a5' : '#b91c1c', // <-- Dynamic
        marginTop: '1rem', 
        fontWeight: '500',
        backgroundColor: isDark ? '#450a0a' : '#fee2e2', // <-- Dynamic
        padding: '0.8rem', 
        borderRadius: '0.3rem' 
    };
    
    const messageStyle: React.CSSProperties = { 
        color: isDark ? '#bbf7d0' : '#15803d', // <-- Dynamic
        marginTop: '1rem', 
        fontWeight: 'bold', 
        fontSize: '1.2rem',
        backgroundColor: isDark ? '#14532d' : '#dcfce7', // <-- Dynamic
        padding: '0.8rem', 
        borderRadius: '0.3rem' 
    };
    
    const loadingStyle: React.CSSProperties = { 
        textAlign: 'center', 
        color: loadingText, // <-- Dynamic
        margin: '2rem 0' 
    };
    // --- Styles End ---

    if (authLoading || loading) {
        return <div style={loadingStyle}>Loading offer details...</div>;
    }
    
    if (!currentUser) {
        return (
             <div style={pageStyle}>
                 <p style={{...loadingStyle, margin: 0, color: isDark ? '#f59e0b' : '#d97706'}}>
                     Please <a href="/login" style={{color: '#2563eb'}}>log in</a> to redeem.
                 </p>
            </div>
        );
    }
    
    if (error) {
        return <div style={pageStyle}><p style={errorStyle}>{error}</p></div>;
    }
    
    if (message) {
         return <div style={pageStyle}><h1 style={messageStyle}>{message} ✅</h1></div>;
    }
    
    if (!offer) {
        return <div style={pageStyle}><p style={errorStyle}>Could not load offer.</p></div>;
    }

    const hasEnoughPoints = userPoints !== null && userPoints >= offer.pointsRequired;

    return (
        <div style={pageStyle}>
            <h1 style={titleStyle}>{offer.title}</h1>
            <p style={descriptionStyle}>{offer.description}</p>
            <p style={pointsStyle}>USE {offer.pointsRequired} Points 💎</p>
            <p style={balanceStyle}>Your current balance: {userPoints ?? '...'} Points</p>

            <button 
                onClick={handleRedeem} 
                style={{
                    ...buttonStyle, 
                    backgroundColor: hasEnoughPoints ? '#16a34a' : disabledButtonBG, // <-- Dynamic Disabled Color
                    cursor: hasEnoughPoints ? 'pointer' : 'not-allowed'
                }} 
                disabled={isRedeeming || !hasEnoughPoints}
            >
                {isRedeeming ? 'Processing...' : 'Confirm Redemption'}
            </button>
            {!hasEnoughPoints && 
                <p style={{
                    ...errorStyle, 
                    fontSize: '0.9rem', 
                    backgroundColor: 'transparent', // <-- Error-er background soriye deoa holo
                    color: isDark ? '#f87171' : '#dc2626', // <-- Dynamic Error Text
                    padding: '0.5rem 0 0 0'
                }}>
                    You do not have enough points to redeem this offer.
                </p>
            }
        </div>
    );
}
