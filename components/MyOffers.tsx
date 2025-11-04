import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***
import { db } from '../firebaseConfig';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { QRCodeCanvas } from 'qrcode.react'; // QR কোড জেনারেটর

// Offer Interface (অপরিবর্তিত)
interface Offer {
    id: string;
    title: string;
    description: string;
    pointsRequired: number;
    createdAt: Timestamp;
    isActive: boolean;
    expiryDate?: Timestamp;
}

export default function MyOffers() {
    // --- Hooks ---
    // *** Notun: 'theme' context theke neoa holo ***
    // *** BHUL SHONGSHODHON KORA HOLO (extra '}' bad deoa holo) ***
    const { currentUser, loading: authLoading, theme } = useAuth();
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOffers = async () => {
            if (currentUser) {
                setLoading(true); setError('');
                try {
                    const offersRef = collection(db, "offers");
                    const q = query(offersRef, 
                        where("businessId", "==", currentUser.uid),
                        orderBy("createdAt", "desc")
                    );
                    const querySnapshot = await getDocs(q);
                    const fetchedOffers = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    } as Offer));
                    
                    // Expiry date চেক করা
                    const now = new Date();
                    const validOffers = fetchedOffers.filter(offer => {
                        if (offer.expiryDate && offer.expiryDate.toDate() < now) {
                            return false; // Expired
                        }
                        return offer.isActive; // Active
                    });

                    setOffers(validOffers);
                } catch (err: any) {
                    setError(`Failed to fetch offers: ${err.message}`);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchOffers();
        }
    }, [currentUser, authLoading]);

    // --- *** Theme Onujayi Dynamic Style *** ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#1f2937'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#e5e7eb'; // Dark Border / Light Border
    const qrPaddingBG = isDark ? '#ffffff' : '#ffffff'; // QR Code-er padding shobshomoy sada thakbe

    // --- Styles (Dynamic Kora Holo) ---
    const pageStyle: React.CSSProperties = { 
        maxWidth: '800px', 
        margin: '3rem auto', 
        padding: '2rem',
        // Background color App.tsx theke asche
    };
    const headingStyle: React.CSSProperties = { 
        fontSize: '1.8rem', 
        fontWeight: 'bold', 
        color: textPrimary, // <-- Dynamic
        marginBottom: '1.5rem' 
    };
    const offerCardStyle: React.CSSProperties = { 
        backgroundColor: cardBG, // <-- Dynamic
        border: `1px solid ${borderLight}`, // <-- Dynamic
        borderRadius: '0.75rem', 
        padding: '1.5rem', 
        marginBottom: '1.5rem', 
        display: 'flex', 
        gap: '1.5rem', 
        alignItems: 'center',
        transition: 'background-color 0.2s ease-in-out, border-color 0.2s ease-in-out',
    };
    const qrContainerStyle: React.CSSProperties = { 
        padding: '0.5rem', 
        backgroundColor: qrPaddingBG, // <-- Dynamic (Shada padding)
        border: `1px solid ${borderLight}`, // <-- Dynamic
        borderRadius: '0.5rem' 
    };
    const infoContainerStyle: React.CSSProperties = { flex: 1 };
    const titleStyle: React.CSSProperties = { 
        fontSize: '1.25rem', 
        fontWeight: 'bold', 
        color: textPrimary // <-- Dynamic
    };
    const pointsStyle: React.CSSProperties = { fontSize: '1.1rem', fontWeight: '600', color: '#7c3aed', margin: '0.5rem 0' };
    const descStyle: React.CSSProperties = { 
        fontSize: '0.9rem', 
        color: textSecondary // <-- Dynamic
    };
    const loadingStyle: React.CSSProperties = { 
        textAlign: 'center', 
        color: textMuted, // <-- Dynamic
        margin: '2rem 0' 
    };
    // --- Styles End ---

    if (authLoading || loading) {
        return <div style={loadingStyle}>Loading your active offers...</div>;
    }
    if (!currentUser) {
        return <div style={loadingStyle}>Please log in as a Business user.</div>;
    }
    if (error) {
        return <div style={{...loadingStyle, color: 'red'}}>Error: {error}</div>;
    }

    return (
        <div style={pageStyle}>
            <h1 style={headingStyle}>My Active Offers (Show QR to Customer)</h1>
            {offers.length === 0 && (
                <p style={loadingStyle}>
                    You have no active offers. <a href="/create-offer" style={{color: '#2563eb'}}>Create one now!</a>
                </p>
            )}
            {offers.map(offer => (
                <div key={offer.id} style={offerCardStyle}>
                    {/* QR কোডটি অফারের ID দিয়ে তৈরি হবে */}
                    <div style={qrContainerStyle}>
                        <QRCodeCanvas 
                            value={offer.id} 
                            size={128} 
                            // *** Notun: QR Code-er rong theme onujayi bodlabe ***
                            bgColor={qrPaddingBG} // Background shobshomoy shada
                            fgColor={'#000000'}   // Code shobshomoy kalo
                        />
                    </div>
                    <div style={infoContainerStyle}>
                        <h2 style={titleStyle}>{offer.title}</h2>
                        <p style={pointsStyle}>{offer.pointsRequired} Points 💎</p>
                        <p style={descStyle}>{offer.description}</p>
                        <p style={{...descStyle, fontSize: '0.8rem', marginTop: '0.5rem', color: textMuted}}>Offer ID: {offer.id}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

