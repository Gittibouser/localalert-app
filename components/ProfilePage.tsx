import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../AuthContext'; // <-- AuthContext import kora
import { db } from '../firebaseConfig';
import { doc, getDoc, updateDoc, Timestamp, collection, query, where, getDocs } from 'firebase/firestore';

// UserData Interface (অপরিবর্তিত)
interface UserData {
    email?: string;
    userType?: string;
    myReferralCode?: string;
    isVerifiedNeighbor?: boolean;
    subscriptionEndDate?: Timestamp | null;
    walletBalance?: number;
    pointsBalance?: number; 
    activeReferredBusinesses?: number;
    currentTierLevel?: string;
    verificationStatus?: string; // Business
    subTier?: string; // Business
}

export default function ProfilePage() {
    // --- Hooks ---
    // *** Notun: 'theme' context theke neoa holo ***
    const { currentUser, loading: authLoading, theme } = useAuth();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);
    // --- End Hooks ---

    // --- Helper Functions (অপরিবর্তিত) ---
    const getEarningRate = useCallback((activeRefs: number | undefined, tier: string | undefined): string => {
        const count = activeRefs ?? 0;
        const currentTier = tier ?? "Tier 0"; 

        switch (currentTier) {
            case "Tier 0":
                return "5 Points per valid post (Refer 1+ active business to earn cash)";
            case "Tier 1":
                return "₹0.75 per valid post";
            case "Tier 2":
                return "₹1.50 per valid post";
            case "Tier 3":
                return "₹2.50 per valid post";
            case "Tier 3+":
                const rate = (count * 0.75).toFixed(2);
                return `₹${rate} per valid post`;
            default:
                return "5 Points per valid post";
        }
    }, []);
    // --- End Helper Functions ---

    // Fetch User Data (অপরিবর্তিত)
    const fetchUserDataAndRefs = useCallback(async () => {
        if (currentUser) {
            setLoading(true); setError('');
            try {
                const userDocRef = doc(db, "users", currentUser.uid);
                const docSnap = await getDoc(userDocRef);

                if (docSnap.exists()) {
                    let fetchedData = docSnap.data() as UserData;

                    if (fetchedData.userType === 'Neighbor') {
                        fetchedData.activeReferredBusinesses = Number(fetchedData.activeReferredBusinesses || 0);
                        fetchedData.currentTierLevel = fetchedData.currentTierLevel || "Tier 0";
                        console.log(`Active refs from server: ${fetchedData.activeReferredBusinesses}. Current Tier: ${fetchedData.currentTierLevel}`);
                    }

                    if (fetchedData.userType === 'Neighbor') {
                        if (fetchedData.walletBalance === undefined) { fetchedData.walletBalance = 0; }
                        if (fetchedData.pointsBalance === undefined) { fetchedData.pointsBalance = 0; }
                    }
                    setUserData(fetchedData);
                } else { setError("User profile data not found."); }
            } catch (err: any) { setError(`Failed to load profile: ${err.message}`); }
            finally { setLoading(false); }
        } else { setLoading(false); }
    }, [currentUser]); // <-- 'getEarningRate' dependency soriye neoa holo karon eti r callback-e use hocche na

    useEffect(() => {
        if (!authLoading) {
            fetchUserDataAndRefs(); 
        }
    }, [currentUser, authLoading, fetchUserDataAndRefs]);


    // Simulate Subscription Function (অপরিবর্তিত)
    const handleSimulateSubscription = async (plan: 'Neighbor' | 'Business') => {
       if (!currentUser) return;
        setIsSubscribing(true); setError('');
        try {
            const userDocRef = doc(db, "users", currentUser.uid);
            const now = new Date();
            const oneMonthLater = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
            const subscriptionEndDate = Timestamp.fromDate(oneMonthLater);
            let updateData: Partial<UserData> = { subscriptionEndDate };
            if (plan === 'Neighbor') { updateData.isVerifiedNeighbor = true; }
            else { updateData.subTier = "Level 1 Active"; }
            await updateDoc(userDocRef, updateData);
            
            await fetchUserDataAndRefs(); 
            alert(`Subscription Activated (Simulation)! Valid until ${oneMonthLater.toLocaleDateString('en-IN')}.`);
        } catch (err: any) { setError(`Failed to activate subscription: ${err.message}`); }
        finally { setIsSubscribing(false); }
    };

    // --- *** Theme Onujayi Dynamic Style *** ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#1f2937'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#e5e7eb'; // Dark Border / Light Border
    const borderDash = isDark ? '#4b5563' : '#d1d5db'; // Darker Border / Lighter Border
    const infoBG = isDark ? '#374151' : '#f9fafb'; // Dark Info BG / Light Info BG
    const referralBG = isDark ? '#4b5563' : '#e0e7ff'; // Dark Referral BG / Light Referral BG
    const loadingText = isDark ? '#9ca3af' : '#6b7280'; // Loading Text Color

    // --- Style Definitions (Dynamic Kora Holo) ---
    const pageStyle: React.CSSProperties = { 
        maxWidth: '700px', 
        margin: '3rem auto', 
        padding: '2rem', 
        backgroundColor: cardBG, // <-- Dynamic
        borderRadius: '0.75rem', 
        boxShadow: isDark ? '0 6px 15px rgba(0, 0, 0, 0.2)' : '0 6px 15px rgba(0, 0, 0, 0.08)', // <-- Dynamic
        transition: 'background-color 0.2s ease-in-out, color 0.2s ease-in-out',
    };
    const headingStyle: React.CSSProperties = { 
        fontSize: '1.8rem', 
        fontWeight: 'bold', 
        color: textPrimary, // <-- Dynamic
        marginBottom: '1.5rem', 
        borderBottom: `1px solid ${borderLight}`, // <-- Dynamic
        paddingBottom: '0.75rem' 
    };
    const sectionHeadingStyle: React.CSSProperties = { 
        fontSize: '1.2rem', 
        fontWeight: '600', 
        color: textSecondary, // <-- Dynamic
        marginTop: '2rem', 
        marginBottom: '1rem', 
        borderTop: `1px dashed ${borderDash}`, // <-- Dynamic
        paddingTop: '1rem' 
    };
    const infoRowStyle: React.CSSProperties = { marginBottom: '1.2rem', fontSize: '1rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap' };
    const labelStyle: React.CSSProperties = { 
        fontWeight: '600', 
        color: textSecondary, // <-- Dynamic
        marginRight: '1rem', 
        minWidth: '180px', 
        display: 'inline-block', 
        marginBottom: '0.3rem' 
    };
    const valueStyle: React.CSSProperties = { 
        color: textPrimary, // <-- Dynamic
        wordBreak: 'break-word' 
    };
    const referralCodeStyle: React.CSSProperties = { 
        ...valueStyle, 
        fontWeight: 'bold', 
        backgroundColor: referralBG, // <-- Dynamic
        color: isDark ? '#ffffff' : '#1e3a8a', // <-- Dynamic
        padding: '0.25rem 0.5rem', 
        borderRadius: '0.25rem', 
        fontFamily: 'monospace' 
    };
    const walletBalanceValueStyle: React.CSSProperties = { ...valueStyle, fontWeight: 'bold', color: '#059669', fontSize: '1.1rem' };
    const pointsBalanceValueStyle: React.CSSProperties = { ...valueStyle, fontWeight: 'bold', color: '#7c3aed', fontSize: '1.1rem' };
    
    const loadingErrorStyle: React.CSSProperties = { 
        textAlign: 'center', 
        color: loadingText, // <-- Dynamic
        marginTop: '2rem', 
        fontStyle: 'italic' 
    };
    
    const tierInfoStyle: React.CSSProperties = { 
        marginTop: '1rem', 
        fontSize: '0.9rem', 
        color: textSecondary, // <-- Dynamic
        padding: '1rem', 
        backgroundColor: infoBG, // <-- Dynamic
        borderRadius: '0.5rem', 
        border: `1px solid ${borderLight}` // <-- Dynamic
    };
    
    const subscribeButtonStyle: React.CSSProperties = { display: 'inline-block', marginTop: '1rem', padding: '0.7rem 1.4rem', backgroundColor: '#059669', color: 'white', textDecoration: 'none', borderRadius: '0.3rem', fontWeight: '600', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer', border: 'none', opacity: isSubscribing ? 0.7 : 1 };
    const verifyButtonStyle: React.CSSProperties = { display: 'inline-block', marginTop: '1rem', padding: '0.6rem 1.2rem', backgroundColor: '#16a34a', color: 'white', textDecoration: 'none', borderRadius: '0.3rem', fontWeight: '600', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' };
    const withdrawButtonStyle: React.CSSProperties = { ...subscribeButtonStyle, backgroundColor: '#d1d5db', cursor: 'not-allowed', marginTop: '0', marginLeft: '1rem' };
    const createOfferButtonStyle: React.CSSProperties = {
         ...verifyButtonStyle, 
         backgroundColor: '#3b82f6', 
         display: 'block', 
         width: 'fit-content' 
    };
    const myOffersButtonStyle: React.CSSProperties = {
         ...verifyButtonStyle,
         backgroundColor: '#ca8a04', // Yellow/Gold color
         marginLeft: '1rem',
    };
    const scanOfferButtonStyle: React.CSSProperties = {
         ...subscribeButtonStyle,
         backgroundColor: '#3b82f6', // Blue color
         marginTop: '1rem',
         width: '100%'
    };
    // --- Styles End ---

    // Loading and Error Handling
    if (authLoading || loading) { return <div style={loadingErrorStyle}>Loading profile...</div>; }
    if (!currentUser) { return <div style={{...loadingErrorStyle, color: 'orange'}}>Please log in. <a href="/login" style={{color: '#2563eb'}}>Login</a></div>; }
    if (error && !userData) { return <div style={{ ...loadingErrorStyle, color: 'red' }}>Error: {error}</div>; }
    if (!userData) { return <div style={loadingErrorStyle}>Could not load profile data.</div>; }

    // Derived states
    const isNeighborSubscribed = !!(userData.userType === 'Neighbor' && userData.isVerifiedNeighbor && userData.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
    const isBusinessSubscribed = !!(userData.userType === 'Business' && userData.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
    const canBusinessVerify = isBusinessSubscribed && userData.verificationStatus === 'Unverified';
    const isBusinessVerifiedAndSubscribed = isBusinessSubscribed && userData.verificationStatus === 'Location Verified'; 

    const earningRateString = getEarningRate(userData.activeReferredBusinesses, userData.currentTierLevel);
    const formattedBalance = `₹${(userData.walletBalance || 0).toFixed(2)}`;
    const formattedPoints = `${userData.pointsBalance ?? 0} Points 💎`;
    const subEndDateString = userData.subscriptionEndDate ? userData.subscriptionEndDate.toDate().toLocaleDateString('en-IN') : 'N/A';

    return (
        <div style={pageStyle}>
            <h1 style={headingStyle}>Your Profile</h1>
            {/* General Info */}
            <div style={infoRowStyle}><span style={labelStyle}>Email:</span><span style={valueStyle}>{userData.email || 'N/A'}</span></div>
            <div style={infoRowStyle}><span style={labelStyle}>User Type:</span><span style={valueStyle}>{userData.userType || 'N/A'}</span></div>

            {/* === Neighbor Specific Section === */}
            {userData.userType === 'Neighbor' && (
                <>
                    <h2 style={sectionHeadingStyle}>Neighbour Details, Wallet & Points</h2>
                    <div style={infoRowStyle}> <span style={labelStyle}>Your Referral Code:</span> <span style={referralCodeStyle}>{userData.myReferralCode || 'N/A'}</span> </div>
                    <div style={infoRowStyle}> <span style={labelStyle}>Subscription (₹10/mo):</span> <span style={valueStyle}>{isNeighborSubscribed ? `Verified ✅ (Active until: ${subEndDateString})` : 'Inactive / Not Verified ❌'}</span> </div>
                    {!isNeighborSubscribed && ( <button onClick={() => handleSimulateSubscription('Neighbor')} style={subscribeButtonStyle} disabled={isSubscribing}>{isSubscribing ? 'Processing...' : 'Subscribe Now (₹10/month)'}</button> )}

                    {/* Wallet & Points */}
                    <div style={infoRowStyle}> <span style={labelStyle}>Points Balance:</span> <span style={pointsBalanceValueStyle} title="Earn points by posting alerts!"> {formattedPoints} </span> </div>
                    <div style={infoRowStyle}> <span style={labelStyle}>Cash Wallet Balance:</span> <span style={walletBalanceValueStyle}>{formattedBalance}</span> {isNeighborSubscribed && ( <button style={withdrawButtonStyle} disabled={true}> Withdraw (Soon) </button> )} </div>

                    {/* Tier Info */}
                    <div style={tierInfoStyle}>
                         {isNeighborSubscribed ? ( 
                            <> 
                                <p>Active Referred Businesses: {userData.activeReferredBusinesses ?? 0}</p> 
                                <p>Current Earning Tier: <strong>{userData.currentTierLevel}</strong></p>
                                <p>Current Earning Rate: <strong>{earningRateString}</strong></p>
                                <p style={{fontSize: '0.8rem', color: textMuted, marginTop: '0.5rem'}}>*Cash earnings apply for the first 100 posts per month. After that, 5 points per post.</p>
                            </> 
                         ) : ( 
                            <p>Subscribe (₹10/mo) and get verified to start earning cash.</p> 
                         )}
                    </div>

                    <a href="/scan-offer" style={scanOfferButtonStyle}>
                        Scan Business Offer QR
                    </a>
                </>
            )}

            {/* === Business Specific Section === */}
            {userData.userType === 'Business' && (
                <>
                  <h2 style={sectionHeadingStyle}>Business Details</h2>
                  <div style={infoRowStyle}> <span style={labelStyle}>Subscription (₹100/mo):</span> <span style={valueStyle}>{isBusinessSubscribed ? `Active ✅ (Until: ${subEndDateString})` : 'Inactive ❌'}</span> </div>
                  {!isBusinessSubscribed && ( <button onClick={() => handleSimulateSubscription('Business')} style={subscribeButtonStyle} disabled={isSubscribing}>{isSubscribing ? 'Processing...' : 'Subscribe to Verify & Post'}</button> )}

                  <div style={infoRowStyle}> <span style={labelStyle}>Verification Status:</span> <span style={valueStyle}>{userData.verificationStatus || 'N/A'}</span> </div>
                  {canBusinessVerify && ( <a href="/verify-business" style={verifyButtonStyle}> Verify Your Business Now </a> )}
                  {userData.verificationStatus === 'Location Verified' && !isBusinessSubscribed && <p style={{color: 'orange', fontWeight: '500'}}>Verified ✅ but Subscription Inactive.</p>}
                  {userData.verificationStatus === 'Location Verified' && isBusinessSubscribed && <p style={{color: 'green', fontWeight: '500'}}>Subscribed & Verified ✅</p>}

                  {isBusinessVerifiedAndSubscribed && (
                      <div style={{ marginTop: '1.5rem', borderTop: `1px dashed ${borderDash}`, paddingTop: '1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <a href="/create-offer" style={{...createOfferButtonStyle, marginTop: 0}}>
                                  Create New Point Offer
                              </a>
                              <a href="/my-offers" style={myOffersButtonStyle}>
                                  View My Offers (QR)
                              </a>
                          </div>
                          <p style={{fontSize: '0.8rem', color: textMuted, marginTop: '0.5rem'}}>
                              Create offers or view existing offer QR codes.
                          </p>
                      </div>
                  )}
                </>
            )}
            
            {error && !loading && <p style={{color:'red', marginTop: '2rem', fontWeight: '500', textAlign: 'center'}}>{error}</p>}
        </div>
    );
}