import React, { useState, useEffect, useCallback } from 'react'; // useCallback যোগ করা হলো
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***
import { db, storage } from '../firebaseConfig';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// UserData Interface (অপরিবর্তিত)
interface UserData {
    userType?: string;
    verificationStatus?: string;
    subscriptionEndDate?: Timestamp | null; // Subscription check-এর জন্য লাগবে
    // Add other fields if needed
}

export default function BusinessVerification() {
    // --- Hooks: অবশ্যই কম্পোনেন্টের একদম উপরে থাকবে ---
    // *** Notun: 'theme' context theke neoa holo ***
    const { currentUser, loading: authLoading, theme } = useAuth();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true); // Combined loading state
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false); // Form submission loading

    // Form state
    const [businessAddress, setBusinessAddress] = useState('');
    const [livePhoto, setLivePhoto] = useState<File | null>(null);
    const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [googleMapsLink, setGoogleMapsLink] = useState('');
    const [facebookPageLink, setFacebookPageLink] = useState('');
    const [fetchError, setFetchError] = useState(''); // Geolocation error
    const [isFetchingLocation, setIsFetchingLocation] = useState(false); // Geolocation fetching state
    // --- End Hooks ---

    // Fetch user data logic (অপরিবর্তিত)
    const fetchUserData = useCallback(async () => {
        if (currentUser) {
            setLoading(true); setError('');
            try {
                const userDocRef = doc(db, "users", currentUser.uid);
                const docSnap = await getDoc(userDocRef);
                if (docSnap.exists()) {
                    const data = docSnap.data() as UserData;
                    setUserData(data);
                    // Check conditions *after* setting data
                    if (data.userType !== 'Business') {
                        setError("Only Business accounts can access this page.");
                    } else {
                        const isSubscribed = !!(data.subscriptionEndDate && data.subscriptionEndDate.toDate() > new Date());
                        if (!isSubscribed) {
                            setError("Subscription required. Please subscribe from your profile page before verifying.");
                        } else if (data.verificationStatus && data.verificationStatus !== 'Unverified') {
                            setMessage(`Your current status is: ${data.verificationStatus}.`);
                        }
                    }
                } else { setError("User profile data not found."); }
            } catch (err: any) { setError(`Failed to load data: ${err.message}`); }
            finally { setLoading(false); }
        } else { setLoading(false); }
    }, [currentUser]); // Dependency: currentUser

    // useEffect to trigger fetchUserData (অপরিবর্তিত)
    useEffect(() => {
        if (!authLoading) {
            fetchUserData();
        }
    }, [currentUser, authLoading, fetchUserData]); // Added fetchUserData as dependency


    // Get GPS Location function (অপরিবর্তিত)
    const handleGetLocation = useCallback(() => {
        setFetchError(''); setLocationCoords(null); setIsFetchingLocation(true); // Start fetching indicator
        if (!navigator.geolocation) {
            setFetchError("Geolocation not supported.");
            setIsFetchingLocation(false); return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocationCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
                setFetchError(''); // Clear error on success
                setIsFetchingLocation(false); // Stop fetching indicator
            },
            (err) => {
                let msg = `Location error: ${err.message}.`;
                if (err.code === 1) msg = "Permission denied.";
                setFetchError(msg);
                setIsFetchingLocation(false); // Stop fetching indicator
            }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }, []); // Empty dependency array


    // Handle photo change function (অপরিবর্তিত)
    const handlePhotoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) { setLivePhoto(e.target.files[0]); }
        else { setLivePhoto(null); }
    }, []);

    // Handle form submission (অপরিবর্তিত)
    const handleSubmitVerification = useCallback(async (e: React.FormEvent) => {
        e.preventDefault(); setError(''); setMessage('');
        const isSubscribed = !!(userData?.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());

        if (!currentUser || userData?.userType !== 'Business' || !isSubscribed || userData?.verificationStatus !== 'Unverified') {
            setError("Cannot submit verification. Check login, subscription, and status."); return;
        }
        if (!businessAddress.trim()) { setError("Business Address is required."); return; }
        if (!locationCoords) { setError("GPS Location capture is required."); return; }
        if (!livePhoto) { setError("Live storefront photo is required."); return; }

        setIsSubmitting(true);
        let photoUrl = "";
        try {
            const photoPath = `verification_photos/${currentUser.uid}/${Date.now()}_${livePhoto.name}`;
            const photoRef = ref(storage, photoPath);
            const snapshot = await uploadBytes(photoRef, livePhoto);
            photoUrl = await getDownloadURL(snapshot.ref);

            const updateData: any = {
                verificationStatus: "Location Verified",
                businessAddress: businessAddress.trim(),
                verificationPhotoUrl: photoUrl,
                verificationLocation: locationCoords,
                verifiedAt: Timestamp.now(),
                subTier: "Level 1 Active", // Mark as active Tier 1
                // We keep subscriptionEndDate as it is
                ...(googleMapsLink.trim() && { googleMapsLink: googleMapsLink.trim() }),
                ...(facebookPageLink.trim() && { facebookPageLink: facebookPageLink.trim() }),
            };
            const userDocRef = doc(db, "users", currentUser.uid);
            await updateDoc(userDocRef, updateData);
            setMessage("Congratulations! Your business location is instantly verified (Tier 1).");
            setUserData(prev => ({ ...prev, verificationStatus: "Location Verified" })); // Update UI
        } catch (err: any) { setError(`Submission failed: ${err.message}`); }
        finally { setIsSubmitting(false); }
    }, [currentUser, userData, businessAddress, locationCoords, livePhoto, googleMapsLink, facebookPageLink]); // Dependencies for useCallback


    // --- *** Theme Onujayi Dynamic Style *** ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#d1d5db'; // Dark Border / Light Border
    const inputBG = isDark ? '#374151' : '#ffffff'; // Dark Input / White Input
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
    
    const fileInputStyle: React.CSSProperties = { 
        ...inputStyle, 
        padding: '0.6rem',
        color: textSecondary, // <-- Dynamic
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
        backgroundColor: '#2563eb', 
        color: 'white', 
        fontWeight: 'bold', 
        borderRadius: '0.375rem', 
        cursor: 'pointer', 
        border: 'none', 
        marginTop: '1.5rem', 
        opacity: isSubmitting ? 0.7 : 1 
    };
    
    const locationButtonStyle: React.CSSProperties = { 
        padding: '0.6rem 1rem', 
        backgroundColor: isDark ? '#374151' : '#f9fafb', // <-- Dynamic
        color: textSecondary, // <-- Dynamic
        border: `1px solid ${borderLight}`, // <-- Dynamic
        borderRadius: '0.375rem', 
        cursor: 'pointer', 
        marginRight: '1rem', 
        marginBottom: '0.5rem', 
        fontWeight: '500', 
        opacity: isFetchingLocation ? 0.7 : 1
    };
    
    const infoTextStyle: React.CSSProperties = { 
        fontSize: '0.9rem', 
        color: textMuted, // <-- Dynamic
        marginBottom: '1.5rem' 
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

    // Loading/Auth/Status Checks
    if (authLoading || loading) { return <div style={loadingStyle}>Loading verification status...</div>; }
    if (!currentUser) { return <div style={{ ...loadingStyle, color: 'orange' }}>Please log in as a Business user. <a href="/login">Login</a></div>; }
    if (userData?.userType !== 'Business') { return <div style={{ ...loadingStyle, color: 'red' }}>Error: Only Business accounts can verify.</div>; }

    // Check Subscription status *after* loading user data
    const isSubscribed = !!(userData?.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
    if (!isSubscribed) {
        return (
             <div style={pageStyle}>
                 <h1 style={headingStyle}>Business Verification</h1>
                 <p style={{color: 'orange', fontWeight: 'bold'}}>Subscription required. Please go to your <a href="/profile" style={{color: '#2563eb'}}>Profile Page</a> to activate your subscription first.</p>
             </div>
         );
    }

    // If already verified
    if (userData?.verificationStatus && userData.verificationStatus !== 'Unverified') {
        return (
            <div style={pageStyle}>
                <h1 style={headingStyle}>Business Verification</h1>
                <p style={messageStyle}>Your current status: <strong>{userData.verificationStatus}</strong>.</p>
            </div>
        );
    }

    // Render the form only if Unverified and Subscribed
    return (
        <div style={pageStyle}>
            <h1 style={headingStyle}>Verify Your Business Location (Instant - Tier 1)</h1>
            <p style={infoTextStyle}>Submit required details for instant Tier 1 verification. Ensure you are at your business location to capture GPS.</p>
            <form onSubmit={handleSubmitVerification} style={formStyle}>
                <label style={labelStyle}>
                    1. Business Address <span style={requiredMarkerStyle}>*</span>
                    <input type="text" value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} placeholder="Enter full shop/business address" style={inputStyle} required />
                </label>
                <label style={labelStyle}>
                    2. Capture GPS Location (From Business Location) <span style={requiredMarkerStyle}>*</span><br />
                    <button type="button" onClick={handleGetLocation} style={locationButtonStyle} disabled={isFetchingLocation}>
                        {isFetchingLocation ? 'Fetching...' : 'Get Current Location'}
                    </button>
                    {locationCoords && <span style={{ color: 'green', fontWeight: 'bold' }}>📍 Captured!</span>}
                    {fetchError && <p style={{ ...errorStyle, marginTop: '0.5rem', fontSize: '0.8rem', backgroundColor: 'transparent', padding: 0 }}>{fetchError}</p>}
                </label>
                <label style={labelStyle}>
                    3. Upload Live Storefront Photo <span style={requiredMarkerStyle}>*</span><br/>
                    <span style={{fontSize: '0.8rem', color: textMuted}}>Use camera now. Show shop front clearly.</span>
                    <input type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} style={fileInputStyle} required />
                    {livePhoto && <p style={{ fontSize: '0.8rem', color: 'green', marginTop: '0.3rem' }}>Selected: {livePhoto.name}</p>}
                </label>
                <label style={labelStyle}>4. Google Maps Link (Optional)</label>
                <input type="url" value={googleMapsLink} onChange={(e) => setGoogleMapsLink(e.target.value)} placeholder="Paste Google Maps URL" style={inputStyle} />
                <label style={labelStyle}>5. Facebook Page Link (Optional)</label>
                <input type="url" value={facebookPageLink} onChange={(e) => setFacebookPageLink(e.target.value)} placeholder="Paste Facebook Page URL" style={inputStyle} />
                <button type="submit" style={buttonStyle} disabled={isSubmitting || isFetchingLocation}>
                    {isSubmitting ? 'Verifying...' : 'Submit & Get Verified (Tier 1)'}
                </button>
                {error && <p style={errorStyle}>{error}</p>}
                {message && <p style={messageStyle}>{message}</p>}
            </form>
        </div>
    );
}
