import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../firebaseConfig';
import { collection, getDocs, query, orderBy, where, Timestamp, Query, GeoPoint } from "firebase/firestore"; // GeoPoint লাগবে
import { doc, setDoc, getDoc, serverTimestamp as firestoreServerTimestamp } from "firebase/firestore"; // Feedback-এর জন্য
import { useAuth } from '../AuthContext';

// --- Alert Interface (GeoPoint সহ) ---
interface Alert {
  id: string;
  title: string;
  description: string;
  category: string;
  authorEmail: string;
  createdAt: Timestamp;
  imageUrl?: string;
  areaName?: string;
  cityTown?: string;
  location?: GeoPoint; // Firestore GeoPoint
  helpfulVotes?: number;
  falseVotes?: number;
}

// --- Haversine দূরত্ব গণনার ফাংশন (শুধুমাত্র একবার) ---
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
}

// --- AlertCard Component (শুধুমাত্র একবার, এখানেই) ---
// --- AlertCard Component (শুধুমাত্র একবার, এখানেই) ---
const AlertCard: React.FC<Alert & { onFeedbackSubmit: (alertId: string, message: string) => void; userLocation: { lat: number; lng: number } | null; }> =
 ({ id, title, description, category, authorEmail, createdAt, imageUrl, areaName, cityTown, location, onFeedbackSubmit, userLocation }) => {
    const date = createdAt ? createdAt.toDate().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short'}) : 'Loading...';
    const getCategoryStyle = (cat: string) => { /* ... Style logic ... */
         switch (cat.toLowerCase()) {
            case 'safety': return { icon: '🛡️', color: '#be123c' };
            case 'traffic': return { icon: '🚗', color: '#ca8a04' };
            case 'community': return { icon: '👥', color: '#1d4ed8' };
            case 'business offer': return { icon: '💰', color: '#059669' };
            case 'lost & found': return { icon: '🔍', color: '#7c3aed' };
            default: return { icon: '🔔', color: '#52525b' };
        }
    };
    const style = getCategoryStyle(category);
    const { currentUser } = useAuth(); // Needs AuthContext
    const [feedbackMessageLocal, setFeedbackMessageLocal] = useState(''); // Local message state for card

    const handleFeedback = async (voteType: 'helpful' | 'false') => {
        let message = '';
        setFeedbackMessageLocal(''); // Clear previous local message
        if (!currentUser) { alert("Please log in."); return; }

        // --- লজিক শুরু ---
        const VOTE_RADIUS_KM = 1; // ১ কিমি ব্যাসার্ধ

        // ধাপ ১: অ্যালার্ট পোস্টের লোকেশন আছে কি?
        if (location?.latitude && location?.longitude) {
            
            // ধাপ ২: ইউজারের লোকেশন পাওয়া গেছে কি?
            if (!userLocation) {
                // --- পরিবর্তিত ইংরেজি বার্তা ---
                message = `Your location is required to vote. Please activate the "My Zone" button.`;
                setFeedbackMessageLocal(message);
                setTimeout(() => setFeedbackMessageLocal(''), 4000);
                return; // ইউজারের লোকেশন না থাকলে বন্ধ করুন
            }

            // ধাপ ৩: দূরত্ব গণনা
            const distance = calculateDistance(
                userLocation.lat, userLocation.lng,
                location.latitude, location.longitude
            );

            // ধাপ ৪: দূরত্ব ১ কিমি-র বেশি হলে বন্ধ করুন
            if (distance > VOTE_RADIUS_KM) {
                // --- পরিবর্তিত ইংরেজি বার্তা ---
                message = `You must be within ${VOTE_RADIUS_KM} km of the alert to vote. (You are ${distance.toFixed(2)} km away)`;
                setFeedbackMessageLocal(message);
                setTimeout(() => setFeedbackMessageLocal(''), 4000);
                return; // খুব দূরে থাকলে বন্ধ করুন
            }
        } 
        // দ্রষ্টব্য: অ্যালার্টে কোনো লোকেশন সেভ করা না থাকলে, যে কেউ ভোট দিতে পারবে।
        // --- লজিক শেষ ---

        if (!id) { message = 'Error: Cannot submit.'; onFeedbackSubmit(id, message); return; }

        const feedbackRef = doc(db, "alerts", id, "feedback", currentUser.uid);
        try {
            const feedbackSnap = await getDoc(feedbackRef);
            if (feedbackSnap.exists()) { message = "Already voted."; }
            else { await setDoc(feedbackRef, { userId: currentUser.uid, vote: voteType, votedAt: firestoreServerTimestamp() }); message = `Feedback (${voteType}) submitted!`; }
        } catch (error: any) { message = `Failed: ${error.message}`; }
        setFeedbackMessageLocal(message); // Show message locally on the card
        onFeedbackSubmit(id, message); // Inform parent (optional, maybe for global message)
        // Clear local message after a delay
        setTimeout(() => setFeedbackMessageLocal(''), 4000);
    };

    // --- AlertCard Styles (Only Once) ---
    const cardStyle: React.CSSProperties = { backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)'};
    const headerStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '0.5rem', color: style.color, fontWeight: '600', fontSize: '0.9rem' };
    const titleStyle: React.CSSProperties = { fontSize: '1.25rem', fontWeight: 'bold', color: '#111827', marginTop: '0.75rem' };
    const descriptionStyle: React.CSSProperties = { color: '#374151', marginTop: '0.5rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' };
    const locationStyle: React.CSSProperties = { fontSize: '0.8rem', color: '#6b7280', marginTop: '0.75rem', fontWeight: '500' };
    const footerStyle: React.CSSProperties = { fontSize: '0.8rem', color: '#6b7280', marginTop: '1rem', borderTop: '1px solid #f3f4f6', paddingTop: '1rem' };
    const imageStyle: React.CSSProperties = { width: '100%', maxWidth: '100%', height: 'auto', borderRadius: '0.375rem', marginTop: '1rem', border: '1px solid #f3f4f6', objectFit: 'cover' };
    const feedbackContainerStyle: React.CSSProperties = { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' };
    const feedbackButtonStyle: React.CSSProperties = { padding: '0.3rem 0.8rem', borderRadius: '1rem', border: '1px solid #d1d5db', backgroundColor: '#f9fafb', color: '#374151', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', transition: 'background-color 0.2s' };
    const helpfulButtonStyle: React.CSSProperties = { ...feedbackButtonStyle, borderColor: '#34d399', color: '#065f46'};
    const falseButtonStyle: React.CSSProperties = { ...feedbackButtonStyle, borderColor: '#fca5a5', color: '#b91c1c'};
    const feedbackMessageCardStyle: React.CSSProperties = { fontSize: '0.8rem', fontStyle: 'italic', color: '#6b7280', marginLeft: '1rem'}; // Style for local message

    return (
        <div style={cardStyle}>
            <div style={headerStyle}> <span>{style.icon}</span> <span>{category}</span> </div>
            <h3 style={titleStyle}>{title}</h3>
            <p style={descriptionStyle}>{description}</p>
            {(areaName || cityTown) && ( <p style={locationStyle}> 📍 Location: {areaName}{cityTown ? `, ${cityTown}` : ''} </p> )}
            {imageUrl && ( <img src={imageUrl} alt={title} style={imageStyle} /> )}
            {currentUser && (
                <div style={feedbackContainerStyle}>
                    <button onClick={() => handleFeedback('helpful')} style={helpfulButtonStyle} title="Mark helpful">👍 Helpful</button>
                    <button onClick={() => handleFeedback('false')} style={falseButtonStyle} title="Mark false">👎 False Alert</button>
                    {/* Show local feedback message */}
                    {feedbackMessageLocal && <span style={feedbackMessageCardStyle}>{feedbackMessageLocal}</span>}
                </div>
            )}
            <div style={footerStyle}> Posted by {authorEmail} on {date} </div>
        </div>
    );
};
// --- End AlertCard Component ---


// --- AlertFeed Component (Main Logic) ---
export default function AlertFeed() {
    const [allAlerts, setAllAlerts] = useState<Alert[]>([]);
    const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [myZoneActive, setMyZoneActive] = useState(false);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationError, setLocationError] = useState('');
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [cardFeedbackMessages, setCardFeedbackMessages] = useState<Record<string, string>>({}); // For global messages if needed

    // --- Geolocation Fetch Function (Defined only ONCE here) ---
    const fetchUserLocation = useCallback(() => {
        setLocationError('');
        setUserLocation(null);
        if (!navigator.geolocation) {
            setLocationError("Geolocation not supported.");
            setMyZoneActive(false);
            return;
        }
        setIsFetchingLocation(true);
        console.log("Requesting user location..."); // Debug log
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
                setUserLocation(coords);
                console.log("User location fetched:", coords); // Debug log
                setIsFetchingLocation(false);
                setLocationError(''); // Clear error on success
            },
            (err) => {
                console.error("Error getting user location:", err);
                let msg = `Location error: ${err.message}.`;
                if (err.code === 1) msg = "Location permission denied.";
                else if (err.code === 2) msg = "Location unavailable.";
                else if (err.code === 3) msg = "Location request timed out.";
                setLocationError(msg);
                setMyZoneActive(false); // Turn off My Zone on error
                setIsFetchingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    }, []); // Empty dependency array means this function is created once
    // --- End fetchUserLocation ---

    // My Zone Toggle Function
    const handleMyZoneToggle = () => {
        const nextState = !myZoneActive;
        setMyZoneActive(nextState);
        if (nextState) {
            fetchUserLocation(); // Fetch location when turning ON
        } else {
            setUserLocation(null); // Clear location when turning OFF
            setLocationError(''); // Clear error when turning OFF
        }
    };

    // Fetch all alerts on initial load
    useEffect(() => {
        const fetchAllAlerts = async () => { setLoading(true); setError(''); try { const q = query(collection(db, "alerts"), orderBy("createdAt", "desc")); const querySnapshot = await getDocs(q); const alertsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Alert)); setAllAlerts(alertsData); setFilteredAlerts(alertsData); } catch (err: any) { setError(`Failed to load alerts: ${err.message}`); } finally { setLoading(false); } }; fetchAllAlerts();
    }, []);

    // // Apply filters when dependencies change
    useEffect(() => {
        let currentAlerts = [...allAlerts];
        const myZoneRadiusKm = 3;

        // Step 1: Apply Location Filter (My Zone OR Text Filter)
        if (myZoneActive && userLocation) {
            // "My Zone" filter active
            console.log(`Filtering within ${myZoneRadiusKm}km of`, userLocation);
            currentAlerts = currentAlerts.filter(alert => {
                if (alert.location?.latitude && alert.location?.longitude) {
                    const distance = calculateDistance(
                        userLocation.lat, userLocation.lng,
                        alert.location.latitude, alert.location.longitude
                    );
                    return distance <= myZoneRadiusKm;
                }
                return false;
            });
            console.log(`Found ${currentAlerts.length} alerts within radius.`);
        
        } else if (locationFilter) { 
            // Location *Text* filter active (only if My Zone is OFF)
            const locQuery = locationFilter.toLowerCase().trim();
            currentAlerts = currentAlerts.filter(alert =>
                (alert.areaName && alert.areaName.toLowerCase().includes(locQuery)) ||
                (alert.cityTown && alert.cityTown.toLowerCase().includes(locQuery))
            );
        }

        // Step 2: Apply Category Filter (Eita ekhon My Zone-er satheo kaj korbe)
        if (filterCategory !== 'All') {
            currentAlerts = currentAlerts.filter(alert => alert.category === filterCategory);
        }

        // Step 3: Apply Search Query Filter (Eita sob somoy kaj korbe)
        if (searchQuery) {
            const queryText = searchQuery.toLowerCase().trim();
            currentAlerts = currentAlerts.filter(alert =>
                alert.title.toLowerCase().includes(queryText) ||
                alert.description.toLowerCase().includes(queryText)
            );
        }

        setFilteredAlerts(currentAlerts);

    }, [allAlerts, myZoneActive, userLocation, filterCategory, locationFilter, searchQuery]); // Dependencies for filtering

    // Callback for feedback messages (optional, can be removed if local card message is enough)
    const handleCardFeedback = (alertId: string, message: string) => {
        console.log(`Feedback on ${alertId}: ${message}`); // Log feedback result
        // setCardFeedbackMessages(prev => ({ ...prev, [alertId]: message }));
        // setTimeout(() => { setCardFeedbackMessages(prev => ({ ...prev, [alertId]: '' })); }, 4000);
    };

    // --- Style definitions for AlertFeed (Only Once) ---
    const containerStyle: React.CSSProperties = { maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' };
    const headingStyle: React.CSSProperties = { fontSize: '2.25rem', fontWeight: 'bold', color: '#111827', marginBottom: '1.5rem', textAlign: 'center' };
    const searchContainerStyle: React.CSSProperties = { marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' };
    const searchInputStyle: React.CSSProperties = { flexGrow: 1, minWidth: '200px', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '2px solid #e5e7eb', fontSize: '1rem' };
    const locationInputStyle: React.CSSProperties = { ...searchInputStyle, flexGrow: 0.5, minWidth: '150px' };
    const zoneButtonStyle: React.CSSProperties = { padding: '0.75rem 1rem', borderRadius: '0.5rem', border: `2px solid ${myZoneActive ? '#16a34a' : '#e5e7eb'}`, backgroundColor: myZoneActive ? '#dcfce7' : 'white', color: myZoneActive ? '#15803d' : '#4b5563', cursor: isFetchingLocation ? 'wait' : 'pointer', fontWeight: '600', height: 'calc(1.5rem + 1.5rem + 4px)' };
    const filterContainerStyle: React.CSSProperties = { display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' };
    const filterButtonStyle: React.CSSProperties = { padding: '0.5rem 1rem', borderRadius: '2rem', border: '1px solid #d1d5db', backgroundColor: 'white', color: '#374151', cursor: 'pointer', fontWeight: '500' };
    const activeFilterButtonStyle: React.CSSProperties = { ...filterButtonStyle, backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' };
    const loadingErrorStyle: React.CSSProperties = { textAlign: 'center', color: '#6b7280', marginTop: '2rem', fontStyle: 'italic' };
    const locationErrorStyle: React.CSSProperties = { color: 'red', fontSize: '0.8rem', fontWeight: '500', marginLeft: 'auto', textAlign: 'right', flexBasis: '100%' /* Ensure it takes full width if needed */};
    // --- Styles End ---

    const categories = ['All', 'Safety', 'Community', 'Business Offer', 'Lost & Found'];

    return (
        <div style={containerStyle}>
            <h1 style={headingStyle}>Live Alerts Near You</h1>
            <div style={searchContainerStyle}>
                <input type="text" placeholder="Search alerts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={searchInputStyle} />
                <input type="text" placeholder="Filter Area/City" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} style={locationInputStyle} disabled={myZoneActive} />
                <button onClick={handleMyZoneToggle} style={zoneButtonStyle} disabled={isFetchingLocation}> {isFetchingLocation ? 'Finding...' : (myZoneActive ? 'My Zone 🟢 (3km)' : 'My Zone ⚪')} </button>
                {/* Location error now spans full width below inputs if needed */}
                {locationError && <span style={locationErrorStyle}>{locationError}</span>}
            </div>
            <div style={filterContainerStyle}>
                {categories.map(category => ( <button key={category} onClick={() => setFilterCategory(category)} style={filterCategory === category ? activeFilterButtonStyle : filterButtonStyle}>{category === 'All' ? 'All Alerts' : category}</button> ))}
            </div>
            {loading && <p style={loadingErrorStyle}>Loading alerts...</p>}
            {error && <p style={{ ...loadingErrorStyle, color: 'red' }}>Error: {error}</p>}
            {!loading && filteredAlerts.length === 0 && <p style={loadingErrorStyle}>No alerts found matching current filters.</p>}
            <div>
                {!loading && filteredAlerts.map(alert => ( <AlertCard key={alert.id} {...alert} onFeedbackSubmit={handleCardFeedback} userLocation={userLocation} /> ))}
                {/* Global feedback messages if needed */}
                {/* {Object.entries(cardFeedbackMessages)... } */}
            </div>
        </div>
    );
}