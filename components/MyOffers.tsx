import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***
import { db } from '../firebaseConfig';
import { collection, query, where, getDocs, Timestamp, orderBy, onSnapshot } from 'firebase/firestore';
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

    const [selectedQrOfferId, setSelectedQrOfferId] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const initializedRefs = useRef<{ [key: string]: boolean }>({});

    // Task 3: Real-time listener for redemptions
    useEffect(() => {
        if (offers.length === 0) return;
        
        const unsubscribes = offers.map(offer => {
            const redemptionsRef = collection(db, "offers", offer.id, "redemptions");
            
            return onSnapshot(redemptionsRef, (snapshot) => {
                // Ignore the initial load
                if (!initializedRefs.current[offer.id]) {
                    initializedRefs.current[offer.id] = true;
                    return;
                }
                
                snapshot.docChanges().forEach((change) => {
                    if (change.type === "added") {
                        const data = change.doc.data();
                        setToastMessage(`Deal Confirmed! ${data.userEmail} has successfully redeemed "${data.offerTitle}".`);
                        setTimeout(() => setToastMessage(null), 8000);
                    }
                });
            });
        });

        return () => {
            unsubscribes.forEach(unsub => unsub());
        };
    }, [offers]);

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
                    <div 
                        style={{...qrContainerStyle, cursor: 'pointer'}} 
                        onClick={() => setSelectedQrOfferId(offer.id)}
                        title="View Full Screen QR"
                    >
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

            {selectedQrOfferId && (
                <div 
                    style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
                    onClick={() => setSelectedQrOfferId(null)}
                >
                    <div 
                        style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                        onClick={e => e.stopPropagation()}
                    >
                        <QRCodeCanvas value={selectedQrOfferId} size={300} bgColor="#ffffff" fgColor="#000000" />
                        <button 
                            onClick={() => setSelectedQrOfferId(null)}
                            style={{ marginTop: '1.5rem', width: '100%', padding: '0.75rem', backgroundColor: '#ef4444', color: 'white', fontWeight: 'bold', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontSize: '1.1rem' }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {toastMessage && (
                <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', backgroundColor: '#10b981', color: 'white', padding: '1rem 1.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 2000, maxWidth: '400px', fontWeight: '500', fontSize: '1.05rem' }}>
                    <span>✅</span>
                    <span>{toastMessage}</span>
                    <button onClick={() => setToastMessage(null)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.2rem', marginLeft: '0.5rem' }}>&times;</button>
                </div>
            )}
        </div>
    );
}

