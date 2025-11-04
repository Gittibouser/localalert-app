import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***
import { db } from '../firebaseConfig';
import { doc, getDoc, collection, addDoc, serverTimestamp, Timestamp, GeoPoint } from 'firebase/firestore';

// UserData Interface (অপরিবর্তিত)
interface UserData {
    userType?: string;
    verificationStatus?: string;
    subscriptionEndDate?: Timestamp | null;
    businessAddress?: string; // <-- ভেরিফিকেশন থেকে ঠিকানা আনার জন্য
    verificationLocation?: GeoPoint; // <-- ভেরিফিকেশন থেকে লোকেশন আনার জন্য
}

export default function CreateOffer() {
    // --- Hooks ---
    // *** Notun: 'theme' context theke neoa holo ***
    const { currentUser, loading: authLoading, theme } = useAuth();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true); // Combined Loading
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [offerTitle, setOfferTitle] = useState('');
    const [offerDescription, setOfferDescription] = useState('');
    const [pointsRequired, setPointsRequired] = useState<number | ''>('');
    const [expiryDate, setExpiryDate] = useState(''); // Store as YYYY-MM-DD
    // --- End Hooks ---

    // Fetch User Data (Check eligibility) - অপরিবর্তিত
    useEffect(() => {
        const checkEligibility = async () => {
            if (currentUser) {
                setLoading(true); setError('');
                try {
                    const userDocRef = doc(db, "users", currentUser.uid);
                    const docSnap = await getDoc(userDocRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data() as UserData;
                        setUserData(data);
                        const isActiveSub = !!(data.subscriptionEndDate && data.subscriptionEndDate.toDate() > new Date());
                        // Must be Business, Location Verified, and Subscribed
                        if (data.userType !== 'Business') {
                            setError("Only Business accounts can create offers.");
                        } else if (data.verificationStatus !== 'Location Verified') {
                            setError("Your business location must be verified first.");
                        } else if (!isActiveSub) {
                            setError("An active subscription is required to create offers.");
                        }
                    } else { setError("User profile not found."); }
                } catch (err: any) { setError(`Failed to check eligibility: ${err.message}`); }
                finally { setLoading(false); }
            } else { setLoading(false); setError("Please log in."); }
        };
        if (!authLoading) { checkEligibility(); }
    }, [currentUser, authLoading]);

    // Handle Form Submission - অপরিবর্তিত (শুধু 'isActive: true' যোগ করা আছে)
    const handleCreateOffer = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setMessage('');

        // Double check eligibility based on current state
        const isActiveSub = !!(userData?.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
        if (!currentUser || userData?.userType !== 'Business' || userData?.verificationStatus !== 'Location Verified' || !isActiveSub) {
            setError("You are not eligible to create offers. Check status."); return;
        }
        if (!offerTitle || !offerDescription || pointsRequired === '' || pointsRequired <= 0) {
            setError("Offer Title, Description, and Points Required (> 0) are mandatory."); return;
        }

        setIsSubmitting(true);
        try {
            // --- ধাপ ১: অফার তৈরি করা ---
            const offerData: any = {
                businessId: currentUser.uid,
                businessEmail: currentUser.email,
                title: offerTitle.trim(),
                description: offerDescription.trim(),
                pointsRequired: Number(pointsRequired),
                createdAt: serverTimestamp(),
                isActive: true,
                ...(expiryDate && { expiryDate: Timestamp.fromDate(new Date(expiryDate)) })
            };
            const docRef = await addDoc(collection(db, "offers"), offerData);

            // --- ধাপ ২: বাধ্যতামূলক অ্যালার্ট পোস্ট তৈরি করা ---
            const alertDescription = `Offer: ${offerDescription.trim()}\n\nRedeem this offer for ${Number(pointsRequired)} points!`;
            
            const alertData = {
              title: offerTitle.trim(),
              description: alertDescription, // অফারের বিবরণ + পয়েন্ট
              category: "Business Offer", // <-- বাধ্যতামূলক ক্যাটাগরি
              imageUrl: "", 
              areaName: userData?.businessAddress || "At the business location", // ইউজারের সেভ করা ঠিকানা
              cityTown: "", 
              location: userData?.verificationLocation || null, // ইউজারের সেভ করা GeoPoint
              authorId: currentUser.uid,
              authorEmail: currentUser.email,
              createdAt: serverTimestamp(), // একই টাইমস্ট্যাম্প
              helpfulVotes: 0, 
              falseVotes: 0,
              isActive: true, // (এই লাইনটি আগের আপডেটে যোগ করা হয়েছিল)
            };

            // "alerts" কালেকশনে সেভ করুন
            await addDoc(collection(db, "alerts"), alertData);

            // --- ধাপ ৩: ইউজারকে জানানো ---
            setMessage(`Success! Offer created (ID: ${docRef.id}) and posted to the Alert Feed.`);
            
            // Reset form
            setOfferTitle(''); setOfferDescription(''); setPointsRequired(''); setExpiryDate('');
        
        } catch (err: any) { 
            setError(`Failed to create offer and alert: ${err.message}`); 
        } finally { 
            setIsSubmitting(false); 
        }
    };

    // --- *** Theme Onujayi Dynamic Style *** ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#d1d5db'; // Dark Border / Light Border
    const inputBG = isDark ? '#374151' : '#ffffff'; // Dark Input / White Input
    const infoBG = isDark ? '#374151' : '#eff6ff'; // Dark Info BG / Light Info BG
    const loadingText = isDark ? '#9ca3af' : '#6b7280'; // Loading Text Color

    // --- Style Definitions (Dynamic Kora Holo) ---
    const pageStyle: React.CSSProperties = { 
        maxWidth: '700px', 
        margin: '3rem auto', 
        padding: '2rem', 
        backgroundColor: cardBG, // <-- Dynamic
        borderRadius: '0.75rem', 
        boxShadow: isDark ? '0 6px 15px rgba(0, 0, 0, 0.2)' : '0 6px 15px rgba(0, 0, 0, 0.08)', // <-- Dynamic
        transition: 'background-color 0.2s ease-in-out',
    };
    const headingStyle: React.CSSProperties = { 
        fontSize: '1.8rem', 
        fontWeight: 'bold', 
        color: textPrimary, // <-- Dynamic
        marginBottom: '1.5rem', 
        borderBottom: `1px solid ${borderLight}`, // <-- Dynamic
        paddingBottom: '0.75rem' 
    };
    const formStyle: React.CSSProperties = { marginTop: '1.5rem' };
    
    const inputStyle: React.CSSProperties = { 
        width: '100%', 
        padding: '0.75rem', 
        border: `1px solid ${borderLight}`, // <-- Dynamic
        borderRadius: '0.375rem', 
        marginTop: '0.5rem', 
        boxSizing: 'border-box',
        backgroundColor: inputBG, // <-- Dynamic
        color: textPrimary, // <-- Dynamic
        '::placeholder': { 
            color: textSecondary,
        }
    };
    
    const labelStyle: React.CSSProperties = { 
        display: 'block', 
        marginBottom: '1.5rem', 
        fontWeight: '500', 
        color: textSecondary // <-- Dynamic
    };
    
    const buttonStyle: React.CSSProperties = { 
        width: '100%', 
        padding: '0.8rem', 
        backgroundColor: '#1d4ed8', 
        color: 'white', 
        fontWeight: 'bold', 
        borderRadius: '0.375rem', 
        cursor: 'pointer', 
        border: 'none', 
        marginTop: '1.5rem', 
        opacity: isSubmitting ? 0.7 : 1 
    };
    
    const infoTextStyle: React.CSSProperties = { 
        fontSize: '0.9rem', 
        color: isDark ? '#a5b4fc' : textMuted, // <-- Dynamic
        marginBottom: '1.5rem', 
        backgroundColor: infoBG, // <-- Dynamic
        padding: '0.8rem', 
        borderRadius: '0.3rem', 
        borderLeft: '4px solid #3b82f6'
    };
    
    const requiredMarkerStyle: React.CSSProperties = { color: 'red', marginLeft: '0.2rem' };
    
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
        fontWeight: '500', 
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

    // Loading / Auth / Eligibility Check
    if (authLoading || loading) { return <div style={loadingStyle}>Loading eligibility...</div>; }
    if (!currentUser) { return <div style={{...loadingStyle, color: 'orange'}}>Please log in. <a href="/login">Login</a></div>; }

    // Show eligibility error if conditions not met after loading
    if (error && !message) { // Show eligibility errors more prominently
        return (
            <div style={pageStyle}>
                <h1 style={headingStyle}>Create Point Offer</h1>
                <p style={errorStyle}>{error}</p>
                <p style={{...infoTextStyle, backgroundColor:'transparent', borderLeft:'none', marginTop:'1rem', color: textMuted}}>Go to your <a href="/profile" style={{color: '#2563eb', fontWeight:'bold'}}>Profile</a> to subscribe or complete verification.</p>
            </div>
        );
    }
    // Handle case where user data failed to load entirely but no specific error set
    if (!userData && !error) { return <div style={loadingStyle}>Could not load user data.</div>; }


    // Render the form if eligible (error is empty means eligible)
    return (
        <div style={pageStyle}>
            <h1 style={headingStyle}>Create New Point Offer</h1>
            <p style={infoTextStyle}>Create offers that Neighbour users can redeem using their earned points.</p>

            <form onSubmit={handleCreateOffer} style={formStyle}>
                <label style={labelStyle}>
                    Offer Title <span style={requiredMarkerStyle}>*</span>
                    <input type="text" value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} placeholder="e.g., 10% Off Total Bill" style={inputStyle} required />
                </label>
                <label style={labelStyle}>
                    Offer Description <span style={requiredMarkerStyle}>*</span>
                    <textarea rows={3} value={offerDescription} onChange={(e) => setOfferDescription(e.target.value)} placeholder="e.g., Valid on purchases above ₹200, one use per customer" style={{...inputStyle, minHeight: '80px', colorScheme: isDark ? 'dark' : 'light'}} required />
                </label>
                <label style={labelStyle}>
                    Points Required <span style={requiredMarkerStyle}>*</span>
                    <input type="number" value={pointsRequired} onChange={(e) => setPointsRequired(e.target.value === '' ? '' : Math.max(1, Number(e.target.value)))} /* Ensure positive */ placeholder="e.g., 100" style={{...inputStyle, colorScheme: isDark ? 'dark' : 'light'}} required min="1" step="1"/>
                </label>
                <label style={labelStyle}>
                    Expiry Date (Optional)
                    <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} style={{...inputStyle, colorScheme: isDark ? 'dark' : 'light'}} min={new Date().toISOString().split('T')[0]} />
                </label>

                <button type="submit" style={buttonStyle} disabled={isSubmitting}>
                    {isSubmitting ? 'Creating Offer...' : 'Create Offer'}
                </button>

                {/* Show general submission error or success message */}
                {error && <p style={errorStyle}>{error}</p>}
                {message && <p style={messageStyle}>{message}</p>}
            </form>
        </div>
    );
}
