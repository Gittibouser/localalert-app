import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import { db } from '../firebaseConfig';
import { doc, getDoc, updateDoc, Timestamp, collection, query, where, getDocs } from 'firebase/firestore';

// UserData Interface (pointsBalance সহ)
interface UserData {
    email?: string;
    userType?: string;
    myReferralCode?: string;
    isVerifiedNeighbor?: boolean;
    subscriptionEndDate?: Timestamp | null;
    walletBalance?: number;
    pointsBalance?: number; // <-- Points Wallet
    activeReferredBusinesses?: number;
    currentTierLevel?: number;
    verificationStatus?: string; // Business
    subTier?: string; // Business
    // Add other fields like createdAt etc. if needed
}

export default function ProfilePage() {
    // --- Hooks ---
    const { currentUser, loading: authLoading } = useAuth();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);
    // --- End Hooks ---

    // --- Helper Functions (Defined ONCE) ---
    const getEarningTier = useCallback((activeRefs: number | undefined): number => {
        const count = activeRefs ?? 0;
        if (count >= 3) return 2; // Tier 2 (₹2)
        if (count >= 1) return 1; // Tier 1 (₹1)
        return 0; // Tier 0 (Points/None)
    }, []);

    const getEarningRate = useCallback((tier: number | undefined): string => {
        switch (tier ?? 0) {
            case 2: return "₹2.00 per valid post";
            case 1: return "₹1.00 per valid post";
            default: return "Points per valid post (Refer 1+ active business to earn cash)";
        }
    }, []);
    // --- End Helper Functions ---

    // Fetch User Data and Calculate Referrals/Tier
    const fetchUserDataAndRefs = useCallback(async () => { // useCallback যোগ করা হলো fetch-এর জন্য
        if (currentUser) {
            setLoading(true); setError('');
            try {
                const userDocRef = doc(db, "users", currentUser.uid);
                const docSnap = await getDoc(userDocRef);

                if (docSnap.exists()) {
                    let fetchedData = docSnap.data() as UserData;

                    // Calculate active referrals for Neighbors
                    if (fetchedData.userType === 'Neighbor' && fetchedData.myReferralCode) {
                        try {
                            const businessesRef = collection(db, "users");
                            const q = query(businessesRef,
                                where("userType", "==", "Business"),
                                where("referredByCode", "==", fetchedData.myReferralCode),
                                where("subscriptionEndDate", ">", Timestamp.now()) // <-- আসল অ্যাক্টিভ চেক
                            );
                            const querySnapshot = await getDocs(q);
                            fetchedData.activeReferredBusinesses = querySnapshot.size; // Count *only* active subscribers
                            fetchedData.currentTierLevel = getEarningTier(fetchedData.activeReferredBusinesses);
                            console.log(`Found ${querySnapshot.size} ACTIVE businesses referred by ${fetchedData.myReferralCode}. Current Tier: ${fetchedData.currentTierLevel}`);
                        } catch (refErr: any) {
                            console.error("Error fetching referred businesses count:", refErr);
                            fetchedData.activeReferredBusinesses = 0; // Default on error
                            fetchedData.currentTierLevel = 0;
                        }
                    }
                    // Initialize wallet and points balance if missing for Neighbors
                    if (fetchedData.userType === 'Neighbor') {
                        if (fetchedData.walletBalance === undefined) { fetchedData.walletBalance = 0; }
                        if (fetchedData.pointsBalance === undefined) { fetchedData.pointsBalance = 0; } // <-- Points Initialize
                    }
                    setUserData(fetchedData);
                } else { setError("User profile data not found."); }
            } catch (err: any) { setError(`Failed to load profile: ${err.message}`); }
            finally { setLoading(false); }
        } else { setLoading(false); }
    }, [currentUser, getEarningTier]); // Dependency added

    useEffect(() => {
        if (!authLoading) {
            fetchUserDataAndRefs(); // Call the memoized fetch function
        }
    }, [currentUser, authLoading, fetchUserDataAndRefs]); // Dependency added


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
            // Re-fetch user data to reflect changes immediately
            await fetchUserDataAndRefs(); // <-- Re-fetch data after update
            alert(`Subscription Activated (Simulation)! Valid until ${oneMonthLater.toLocaleDateString('en-IN')}.`);
        } catch (err: any) { setError(`Failed to activate subscription: ${err.message}`); }
        finally { setIsSubscribing(false); }
    };


    // --- Style Definitions (Only Once) ---
    const pageStyle: React.CSSProperties = { maxWidth: '700px', margin: '3rem auto', padding: '2rem', backgroundColor: '#ffffff', borderRadius: '0.75rem', boxShadow: '0 6px 15px rgba(0, 0, 0, 0.08)' };
    const headingStyle: React.CSSProperties = { fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem' };
    const sectionHeadingStyle: React.CSSProperties = { fontSize: '1.2rem', fontWeight: '600', color: '#374151', marginTop: '2rem', marginBottom: '1rem', borderTop: '1px dashed #d1d5db', paddingTop: '1rem' };
    const infoRowStyle: React.CSSProperties = { marginBottom: '1.2rem', fontSize: '1rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap' };
    const labelStyle: React.CSSProperties = { fontWeight: '600', color: '#4b5563', marginRight: '1rem', minWidth: '180px', display: 'inline-block', marginBottom: '0.3rem' };
    const valueStyle: React.CSSProperties = { color: '#1f2937', wordBreak: 'break-word' };
    const referralCodeStyle: React.CSSProperties = { ...valueStyle, fontWeight: 'bold', backgroundColor: '#e0e7ff', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontFamily: 'monospace' };
    const walletBalanceValueStyle: React.CSSProperties = { ...valueStyle, fontWeight: 'bold', color: '#059669', fontSize: '1.1rem' };
    const pointsBalanceValueStyle: React.CSSProperties = { ...valueStyle, fontWeight: 'bold', color: '#7c3aed', fontSize: '1.1rem' };
    const loadingErrorStyle: React.CSSProperties = { textAlign: 'center', color: '#6b7280', marginTop: '2rem', fontStyle: 'italic' };
    const tierInfoStyle: React.CSSProperties = { marginTop: '1rem', fontSize: '0.9rem', color: '#4b5563', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem', border: '1px solid #e5e7eb' };
    const subscribeButtonStyle: React.CSSProperties = { display: 'inline-block', marginTop: '1rem', padding: '0.7rem 1.4rem', backgroundColor: '#059669', color: 'white', textDecoration: 'none', borderRadius: '0.3rem', fontWeight: '600', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer', border: 'none', opacity: isSubscribing ? 0.7 : 1 };
    const verifyButtonStyle: React.CSSProperties = { display: 'inline-block', marginTop: '1rem', padding: '0.6rem 1.2rem', backgroundColor: '#16a34a', color: 'white', textDecoration: 'none', borderRadius: '0.3rem', fontWeight: '600', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' };
    const withdrawButtonStyle: React.CSSProperties = { ...subscribeButtonStyle, backgroundColor: '#d1d5db', cursor: 'not-allowed', marginTop: '0', marginLeft: '1rem' };
    // --- নতুন: Create Offer Button Style ---
    const createOfferButtonStyle: React.CSSProperties = {
         ...verifyButtonStyle, // Use similar style as verify button
         backgroundColor: '#3b82f6', // Blue color
         display: 'block', // Make it block level for better spacing
         width: 'fit-content' // Adjust width
    };
    // --- Styles End ---
    // ... createOfferButtonStyle-এর পরে ...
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

    // Loading and Error Handling
    if (authLoading || loading) { return <div style={loadingErrorStyle}>Loading profile...</div>; }
    if (!currentUser) { return <div style={{...loadingErrorStyle, color: 'orange'}}>Please log in. <a href="/login" style={{color: '#2563eb'}}>Login</a></div>; }
    if (error && !userData) { return <div style={{ ...loadingErrorStyle, color: 'red' }}>Error: {error}</div>; }
    if (!userData) { return <div style={loadingErrorStyle}>Could not load profile data.</div>; }

    // Derived states
    const isNeighborSubscribed = !!(userData.userType === 'Neighbor' && userData.isVerifiedNeighbor && userData.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
    const isBusinessSubscribed = !!(userData.userType === 'Business' && userData.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
    const canBusinessVerify = isBusinessSubscribed && userData.verificationStatus === 'Unverified';
    const isBusinessVerifiedAndSubscribed = isBusinessSubscribed && userData.verificationStatus === 'Location Verified'; // নতুন ভেরিয়েবল

    const earningRateString = getEarningRate(userData.currentTierLevel);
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
                    {/* ... (Referral Code, Subscription Status & Button) ... */}
                    <div style={infoRowStyle}> <span style={labelStyle}>Your Referral Code:</span> <span style={referralCodeStyle}>{userData.myReferralCode || 'N/A'}</span> </div>
                    <div style={infoRowStyle}> <span style={labelStyle}>Subscription (₹10/mo):</span> <span style={valueStyle}>{isNeighborSubscribed ? `Verified ✅ (Active until: ${subEndDateString})` : 'Inactive / Not Verified ❌'}</span> </div>
                    {!isNeighborSubscribed && ( <button onClick={() => handleSimulateSubscription('Neighbor')} style={subscribeButtonStyle} disabled={isSubscribing}>{isSubscribing ? 'Processing...' : 'Subscribe Now (₹10/month)'}</button> )}

                    {/* Wallet & Points */}
                    <div style={infoRowStyle}> <span style={labelStyle}>Points Balance:</span> <span style={pointsBalanceValueStyle} title="Earn points by posting alerts!"> {formattedPoints} </span> </div>
                    <div style={infoRowStyle}> <span style={labelStyle}>Cash Wallet Balance:</span> <span style={walletBalanceValueStyle}>{formattedBalance}</span> {isNeighborSubscribed && ( <button style={withdrawButtonStyle} disabled={true}> Withdraw (Soon) </button> )} </div>

                    {/* Tier Info */}
                    <div style={tierInfoStyle}>
                         {isNeighborSubscribed ? ( <> <p>Active Referred Businesses: {userData.activeReferredBusinesses ?? 0} / 3</p> <p>Current Earning Rate: {earningRateString} (Tier {userData.currentTierLevel ?? 0})</p> {(userData.activeReferredBusinesses ?? 0) < 3 && <p style={{color: '#ca8a04'}}>Refer more active businesses!</p>} </> ) : ( <p>Subscribe and refer businesses to earn.</p> )}
                    </div>
                    {/* --- নতুন: Scan Offer Button --- */}
                    <a href="/scan-offer" style={scanOfferButtonStyle}>
                        Scan Business Offer QR
                    </a>
                </>
            )}

            {/* === Business Specific Section === */}
            {userData.userType === 'Business' && (
                <>
                  <h2 style={sectionHeadingStyle}>Business Details</h2>
                  {/* Subscription Status & Button */}
                  <div style={infoRowStyle}> <span style={labelStyle}>Subscription (₹100/mo):</span> <span style={valueStyle}>{isBusinessSubscribed ? `Active ✅ (Until: ${subEndDateString})` : 'Inactive ❌'}</span> </div>
                  {!isBusinessSubscribed && ( <button onClick={() => handleSimulateSubscription('Business')} style={subscribeButtonStyle} disabled={isSubscribing}>{isSubscribing ? 'Processing...' : 'Subscribe to Verify & Post'}</button> )}

                  {/* Verification Status & Button */}
                  <div style={infoRowStyle}> <span style={labelStyle}>Verification Status:</span> <span style={valueStyle}>{userData.verificationStatus || 'N/A'}</span> </div>
                  {canBusinessVerify && ( <a href="/verify-business" style={verifyButtonStyle}> Verify Your Business Now </a> )}
                  {userData.verificationStatus === 'Location Verified' && !isBusinessSubscribed && <p style={{color: 'orange', fontWeight: '500'}}>Verified ✅ but Subscription Inactive.</p>}
                  {userData.verificationStatus === 'Location Verified' && isBusinessSubscribed && <p style={{color: 'green', fontWeight: '500'}}>Subscribed & Verified ✅</p>}

                  {/* --- নতুন: Create Offer Link/Button --- */}
                  {isBusinessVerifiedAndSubscribed && ( // শুধুমাত্র ভেরিফায়েড এবং সাবস্ক্রাইব করা থাকলে দেখাবে
                      <div style={{ marginTop: '1.5rem', borderTop: '1px dashed #d1d5db', paddingTop: '1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <a href="/create-offer" style={{...createOfferButtonStyle, marginTop: 0}}>
                                  Create New Point Offer
                              </a>
                              {/* --- নতুন: My Offers Button --- */}
                              <a href="/my-offers" style={myOffersButtonStyle}>
                                  View My Offers (QR)
                              </a>
                          </div>
                          <p style={{fontSize: '0.8rem', color: '#6b7280', marginTop: '0.5rem'}}>
                              Create offers or view existing offer QR codes.
                          </p>
                      </div>
                  )}
                  {/* --- Create Offer Link End --- */}
                </>
            )}
            {/* General Error Display */}
            {error && !loading && <p style={{color:'red', marginTop: '2rem', fontWeight: '500', textAlign: 'center'}}>{error}</p>}
        </div>
    );
}