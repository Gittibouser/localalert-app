import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../firebaseConfig';
import { collection, query, orderBy, Timestamp, Query, GeoPoint, onSnapshot, doc, getDoc, limit, startAfter, where, getDocs } from "firebase/firestore"; 
import { setDoc, serverTimestamp as firestoreServerTimestamp } from "firebase/firestore"; 
import { useAuth } from '../AuthContext';

// --- Alert Interface (অপরিবর্তিত) ---
interface Alert {
  id: string;
  title: string;
  description: string;
  category: string;
  authorEmail: string;
  authorName?: string;
  createdAt: Timestamp;
  imageUrl?: string;
  areaName?: string;
  cityTown?: string;
  location?: any; 
  helpfulVotes?: number;
  falseVotes?: number;
  authorId?: string;
  isActive?: boolean;
}

// UserData Interface (অপরিবর্তিত)
interface UserData {
    userType?: string;
}

// --- Haversine দূরত্ব গণনার ফাংশন (অপরিবর্তিত) ---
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

// --- Helper Function: লোকেশন অবজেক্ট সাপোর্ট করার জন্য (অপরিবর্তিত) ---
function getCoords(location: any): { latitude: number, longitude: number } | null {
    if (!location) {
        return null;
    }
    if (typeof location.latitude === 'number' && typeof location.longitude === 'number') {
        return { latitude: location.latitude, longitude: location.longitude };
    }
    if (typeof location.lat === 'number' && typeof location.lng === 'number') {
        return { latitude: location.lat, longitude: location.lng };
    }
    return null;
}
// --- Helper Function শেষ ---


// --- AlertCard Component (*** Dark Mode-er jonno poriborton kora holo ***) ---
const AlertCard: React.FC<Alert & { onFeedbackSubmit: (alertId: string, message: string) => void; userLocation: { lat: number; lng: number } | null; currentUserType?: string; theme: 'light' | 'dark'; }> = // <-- *** 'theme' prop jog holo ***
 ({ id, title, description, category, authorEmail, authorName, createdAt, imageUrl, areaName, cityTown, location, onFeedbackSubmit, userLocation, currentUserType, theme }) => { // <-- *** 'theme' prop jog holo ***
    
    const { currentUser } = useAuth(); 
    const [feedbackMessageLocal, setFeedbackMessageLocal] = useState(''); 
    const [isHovered, setIsHovered] = useState(false);
    
    const date = createdAt ? createdAt.toDate().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short'}) : 'Loading...';
    
    const getCategoryStyle = (cat: string) => {
         // Category rong-gulo light ba dark mode-e eki thakbe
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

    // --- handleFeedback ফাংশন (অপরিবর্তিত) ---
    const handleFeedback = async (voteType: 'helpful' | 'false') => {
        let message = '';
        setFeedbackMessageLocal(''); 
        if (!currentUser) { alert("Please log in."); return; }

        if (currentUserType === 'Business' && category === 'Business Offer' && voteType === 'false') {
            message = "Forbidden: Business accounts cannot submit false votes on other business posts.";
            setFeedbackMessageLocal(message);
            setTimeout(() => setFeedbackMessageLocal(''), 4000);
            return;
        }

        const VOTE_RADIUS_KM = 1;
        const postCoords = getCoords(location); 

        if ((category === 'Business Offer') || postCoords) {
            
            if (!userLocation) {
                message = `Your location is required to vote. Please activate the "My Zone" button.`;
                setFeedbackMessageLocal(message);
                setTimeout(() => setFeedbackMessageLocal(''), 4000);
                return; 
            }
            
            if (!postCoords) {
                 message = `Cannot vote: Location data is missing or invalid for this post.`;
                 setFeedbackMessageLocal(message);
                 setTimeout(() => setFeedbackMessageLocal(''), 4000);
                 return;
            }

            const distance = calculateDistance(
                userLocation.lat, userLocation.lng,
                postCoords.latitude, postCoords.longitude
            );
            
            if (distance > VOTE_RADIUS_KM) {
                message = `You must be within ${VOTE_RADIUS_KM} km of the alert to vote. (You are ${distance.toFixed(2)} km away)`;
                setFeedbackMessageLocal(message);
                setTimeout(() => setFeedbackMessageLocal(''), 4000);
                return;
            }
        } 

        if (!id) { message = 'Error: Cannot submit.'; onFeedbackSubmit(id, message); return; }

        const feedbackRef = doc(db, "alerts", id, "feedback", currentUser.uid);
        try {
            const feedbackSnap = await getDoc(feedbackRef);
            if (feedbackSnap.exists()) { message = "Already voted."; }
            else { await setDoc(feedbackRef, { userId: currentUser.uid, vote: voteType, votedAt: firestoreServerTimestamp() }); message = `Feedback (${voteType}) submitted!`; }
        } catch (error: any) { 
            message = `Failed: ${error.message}`; 
            console.error("Feedback error:", error);
        }
        setFeedbackMessageLocal(message); 
        onFeedbackSubmit(id, message);
        setTimeout(() => setFeedbackMessageLocal(''), 4000);
    };

    // --- Theme Onujayi Dynamic Card Style ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#374151'; // Lighter Text / Medium Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#e5e7eb'; // Dark Border / Light Border
    const borderLighter = isDark ? '#374151' : '#f3f4f6';
    const feedbackBG = isDark ? '#374151' : '#f9fafb';
    const feedbackBorder = isDark ? '#4b5563' : '#d1d5db';

    // --- AlertCard Styles (*** Dynamic Kora Holo ***) ---
    const cardStyle: React.CSSProperties = { 
        backgroundColor: cardBG, // <-- Dynamic
        border: `1px solid ${borderLight}`, // <-- Dynamic
        borderRadius: '0.5rem', 
        padding: '1.5rem', 
        marginBottom: '1.5rem', 
        boxShadow: isDark ? '0 2px 4px rgba(0, 0, 0, 0.2)' : '0 2px 4px rgba(0, 0, 0, 0.03)',
        transition: 'transform 0.2s ease-out, box-shadow 0.2s ease-out, background-color 0.2s ease-out, border-color 0.2s ease-out',
    };
    
    const hoverStyle: React.CSSProperties = {
        transform: 'scale(1.02) translateY(-4px)',
        boxShadow: isDark ? '0 8px 16px rgba(0, 0, 0, 0.4)' : '0 8px 16px rgba(0, 0, 0, 0.1)' // <-- Dynamic
    };
    
    const headerStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '0.5rem', color: style.color, fontWeight: '600', fontSize: '0.9rem' };
    const titleStyle: React.CSSProperties = { fontSize: '1.25rem', fontWeight: 'bold', color: textPrimary, marginTop: '0.75rem' }; // <-- Dynamic
    const descriptionStyle: React.CSSProperties = { color: textSecondary, marginTop: '0.5rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }; // <-- Dynamic
    const locationStyle: React.CSSProperties = { fontSize: '0.8rem', color: textMuted, marginTop: '0.75rem', fontWeight: '500' }; // <-- Dynamic
    const footerStyle: React.CSSProperties = { fontSize: '0.8rem', color: textMuted, marginTop: '1rem', borderTop: `1px solid ${borderLighter}`, paddingTop: '1rem' }; // <-- Dynamic
    const imageStyle: React.CSSProperties = { width: '100%', maxWidth: '100%', height: 'auto', borderRadius: '0.375rem', marginTop: '1rem', border: `1px solid ${borderLighter}`, objectFit: 'cover' }; // <-- Dynamic
    const feedbackContainerStyle: React.CSSProperties = { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' };
    
    const feedbackButtonStyle: React.CSSProperties = { 
        padding: '0.3rem 0.8rem', 
        borderRadius: '1rem', 
        border: `1px solid ${feedbackBorder}`, // <-- Dynamic
        backgroundColor: feedbackBG, // <-- Dynamic
        color: textSecondary, // <-- Dynamic
        cursor: 'pointer', 
        fontSize: '0.8rem', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.3rem', 
        transition: 'background-color 0.2s' 
    };
    
    const helpfulButtonStyle: React.CSSProperties = { ...feedbackButtonStyle, borderColor: '#34d399', color: '#065f46'};
    const falseButtonStyle: React.CSSProperties = { ...feedbackButtonStyle, borderColor: '#fca5a5', color: '#b91c1c'};
    const feedbackMessageCardStyle: React.CSSProperties = { fontSize: '0.8rem', fontStyle: 'italic', color: textMuted, marginLeft: '1rem'}; // <-- Dynamic

    return (
        <div 
          style={isHovered ? { ...cardStyle, ...hoverStyle } : cardStyle}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
            <div style={headerStyle}> <span>{style.icon}</span> <span>{category}</span> </div>
            <h3 style={titleStyle}>{title}</h3>
            <p style={descriptionStyle}>{description}</p>
            {(areaName || cityTown) && ( <p style={locationStyle}> 📍 Location: {areaName}{cityTown ? `, ${cityTown}` : ''} </p> )}
            {imageUrl && ( <img src={imageUrl} alt={title} style={imageStyle} /> )}
            {currentUser && (
                <div style={feedbackContainerStyle}>
                    <button onClick={() => handleFeedback('helpful')} style={helpfulButtonStyle} title="Mark helpful">👍 Helpful</button>
                    <button onClick={() => handleFeedback('false')} style={falseButtonStyle} title="Mark false">👎 False Alert</button>
                    {feedbackMessageLocal && <span style={feedbackMessageCardStyle}>{feedbackMessageLocal}</span>}
                </div>
            )}
            <div style={footerStyle}> Posted by {authorName || authorEmail} on {date} </div>
        </div>
    );
};
// --- End AlertCard Component ---


// --- AlertFeed Component (*** Dark Mode-er jonno poriborton kora holo ***) ---
export default function AlertFeed() {
    // *** Notun: 'theme' context theke neoa holo ***
    const { currentUser, theme } = useAuth();

    const [allAlerts, setAllAlerts] = useState<Alert[]>([]);
    const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    
    // Pagination state
    const [lastVisible, setLastVisible] = useState<any>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [myZoneActive, setMyZoneActive] = useState(false);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationError, setLocationError] = useState('');
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [cardFeedbackMessages, setCardFeedbackMessages] = useState<Record<string, string>>({});

    // Date Filter & My Posts Filter
    const [dateFilter, setDateFilter] = useState('All'); 
    const [customStartDate, setCustomStartDate] = useState(''); 
    const [customEndDate, setCustomEndDate] = useState(''); 
    const [showMyPosts, setShowMyPosts] = useState(false); 
    const [currentUserData, setCurrentUserData] = useState<UserData | null>(null);

    // --- Geolocation Fetch Function (অপরিবর্তিত) ---
    const fetchUserLocation = useCallback(() => {
        setLocationError('');
        setUserLocation(null);
        if (!navigator.geolocation) {
            setLocationError("Geolocation not supported.");
            setMyZoneActive(false);
            return;
        }
        setIsFetchingLocation(true);
        console.log("Requesting user location (Timeout: 20s)..."); 
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
                setUserLocation(coords);
                console.log("User location fetched:", coords); 
                setIsFetchingLocation(false);
                setLocationError(''); 
            },
            (err) => {
                console.error("Error getting user location:", err);
                let msg = `Location error: ${err.message}.`;
                if (err.code === 1) msg = "Location permission denied.";
                else if (err.code === 2) msg = "Location unavailable. Try turning on GPS.";
                else if (err.code === 3) msg = "Taking too long on Mobile Data. Please wait or move near a window."; 
                setLocationError(msg);
                setMyZoneActive(false); 
                setIsFetchingLocation(false);
            },
            { 
                enableHighAccuracy: true,   // নিখুঁত লোকেশনের জন্য 
                timeout: 35000,           // ৩৫ সেকেন্ড সময় দেওয়া হলো (যাতে মোবাইল ডেটাতেও কাজ করে)
                maximumAge: 300000        // ৫ মিনিট পর্যন্ত পুরনো লোকেশন ক্যাশে সেভ রাখবে
            }
        );
    }, []);

    // My Zone Toggle Function (অপরিবর্তিত)
    const handleMyZoneToggle = () => {
        if (!currentUser) { 
            alert("Please log in to use My Zone.");
            return;
        }
        const nextState = !myZoneActive;
        setMyZoneActive(nextState);
        if (nextState) {
            fetchUserLocation(); 
            setShowMyPosts(false); 
        } else {
            setUserLocation(null); 
            setLocationError('');
        }
    };
    
    // My Posts Toggle Function (অপরিবর্তিত)
    const handleMyPostsToggle = () => {
        if (!currentUser) {
            alert("Please log in to see your posts.");
            return;
        }
        const nextState = !showMyPosts;
        setShowMyPosts(nextState);
        
        if (nextState) {
            setMyZoneActive(false); 
            setUserLocation(null);
            setLocationError('');
        }
    };

    // ইউজারের userType আনার জন্য (অপরিবর্তিত)
    useEffect(() => {
        const fetchUserData = async () => {
            if (currentUser) {
                try {
                    const userDocRef = doc(db, "users", currentUser.uid);
                    const docSnap = await getDoc(userDocRef);
                    if (docSnap.exists()) {
                        setCurrentUserData(docSnap.data() as UserData);
                    }
                } catch (err) {
                    console.error("Failed to fetch user data:", err);
                }
            } else {
                setCurrentUserData(null);
            }
        };
        fetchUserData();
    }, [currentUser]); 

    // Paginated Fetch Function (Replaces Real-time Listener)
    const fetchAlerts = async (isLoadMore = false) => {
        if (!isLoadMore) {
            setLoading(true);
            setLastVisible(null);
        } else {
            setLoadingMore(true);
        }
        setError('');

        try {
            let constraints: any[] = [];
            
            // 1. Database-Level Filtering for Exact Matches
            if (filterCategory !== 'All') {
                constraints.push(where("category", "==", filterCategory));
            }
            
            constraints.push(orderBy("createdAt", "desc"));
            constraints.push(limit(20));

            if (isLoadMore && lastVisible) {
                constraints.push(startAfter(lastVisible));
            }

            const q = query(collection(db, "alerts"), ...constraints);
            const querySnapshot = await getDocs(q);

            const fetchedAlerts = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Alert));

            if (isLoadMore) {
                setAllAlerts(prev => {
                    const newAlerts = fetchedAlerts.filter(newA => !prev.some(p => p.id === newA.id));
                    return [...prev, ...newAlerts];
                });
            } else {
                setAllAlerts(fetchedAlerts);
            }

            // Update pagination cursors
            if (querySnapshot.docs.length > 0) {
                setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
            }
            if (querySnapshot.docs.length < 20) {
                setHasMore(false);
            } else {
                setHasMore(true);
            }

        } catch (err: any) {
            console.error("Failed to fetch alerts:", err);
            setError(`Failed to load alerts: ${err.message}`);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // Initial Fetch & Refetch when DB-level criteria changes
    useEffect(() => {
        fetchAlerts(false);
    }, [filterCategory]); 

    // Apply filters when dependencies change (অপরিবর্তিত)
    useEffect(() => {
        let currentAlerts = [...allAlerts];
        
        currentAlerts = currentAlerts.filter(alert => alert.isActive !== false);
        
        const myZoneRadiusKm = 3;

        // My Posts Filter
        if (showMyPosts && currentUser) {
            currentAlerts = currentAlerts.filter(alert => alert.authorId === currentUser.uid);
        
        } else {
            // Location Filter (My Zone or Text)
            if (myZoneActive && userLocation) {
                currentAlerts = currentAlerts.filter(alert => {
                    const postCoords = getCoords(alert.location); // Helper Function
                    if (postCoords) { 
                        const distance = calculateDistance(
                            userLocation.lat, userLocation.lng,
                            postCoords.latitude, postCoords.longitude
                        );
                        return distance <= myZoneRadiusKm;
                    }
                    return false; 
                });
            
            } else if (locationFilter) { 
                const locQuery = locationFilter.toLowerCase().trim();
                currentAlerts = currentAlerts.filter(alert =>
                    (alert.areaName && alert.areaName.toLowerCase().includes(locQuery)) ||
                    (alert.cityTown && alert.cityTown.toLowerCase().includes(locQuery))
                );
            }
        }

        // Category Filter removed from client-side (now in DB)

        // Search Query Filter
        if (searchQuery) {
            const queryText = searchQuery.toLowerCase().trim();
            currentAlerts = currentAlerts.filter(alert =>
                alert.title.toLowerCase().includes(queryText) ||
                alert.description.toLowerCase().includes(queryText)
            );
        }

        // Date Filter
        if (dateFilter !== 'All' && !showMyPosts) { 
            const now = new Date();
            let startDate: Date | null = null;
            let endDate: Date | null = new Date(); 
            endDate.setHours(23, 59, 59, 999); 
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

            switch (dateFilter) {
                case 'today': startDate = todayStart; break;
                case 'yesterday':
                    startDate = new Date(todayStart);
                    startDate.setDate(startDate.getDate() - 1); 
                    endDate = new Date(todayStart);
                    endDate.setMilliseconds(endDate.getMilliseconds() - 1); 
                    break;
                case 'last7days':
                    startDate = new Date(todayStart);
                    startDate.setDate(startDate.getDate() - 6); 
                    break;
                case 'last30days':
                    startDate = new Date(todayStart);
                    startDate.setDate(startDate.getDate() - 29); 
                    break;
                case 'last6months':
                    startDate = new Date(todayStart);
                    startDate.setMonth(startDate.getMonth() - 6);
                    break;
                case 'last1year':
                    startDate = new Date(todayStart);
                    startDate.setFullYear(startDate.getFullYear() - 1);
                    break;
                case 'custom':
                    startDate = null; 
                    endDate = null;
                    if (customStartDate) {
                        startDate = new Date(customStartDate);
                        startDate.setHours(0, 0, 0, 0); 
                    }
                    if (customEndDate) {
                        endDate = new Date(customEndDate);
                        endDate.setHours(23, 59, 59, 999); 
                    }
                    break;
            }
            
            currentAlerts = currentAlerts.filter(alert => {
                const alertDate = alert.createdAt.toDate();
                const afterStart = startDate ? alertDate >= startDate : true;
                const beforeEnd = endDate ? alertDate <= endDate : true;
                return afterStart && beforeEnd;
            });
        }

        setFilteredAlerts(currentAlerts);

    }, [
        allAlerts, 
        myZoneActive, 
        userLocation, 
        locationFilter, 
        searchQuery, 
        currentUser, 
        showMyPosts,     
        dateFilter,      
        customStartDate, 
        customEndDate    
    ]); 


    // Callback for feedback messages
    const handleCardFeedback = (alertId: string, message: string) => {
        console.log(`Feedback on ${alertId}: ${message}`);
    };

    // --- Theme Onujayi Dynamic Style (AlertFeed) ---
    const isDark = theme === 'dark';
    
    const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
    const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
    const textSecondary = isDark ? '#d1d5db' : '#4b5563'; // Lighter Text / Medium Text
    const textMuted = isDark ? '#9ca3af' : '#6b7280'; // Lightest Text / Gray Text
    const borderLight = isDark ? '#374151' : '#e5e7eb'; // Dark Border / Light Border
    const inputBG = isDark ? '#374151' : '#ffffff'; // Dark Input / White Input

    // --- Style definitions for AlertFeed (*** Dynamic Kora Holo ***) ---
    const containerStyle: React.CSSProperties = { maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' };
    const headingStyle: React.CSSProperties = { fontSize: '2.25rem', fontWeight: 'bold', color: textPrimary, marginBottom: '1.5rem', textAlign: 'center' };
    const searchContainerStyle: React.CSSProperties = { marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' };
    
    const searchInputStyle: React.CSSProperties = { 
        flexGrow: 1, 
        minWidth: '200px', 
        padding: '0.75rem 1rem', 
        borderRadius: '0.5rem', 
        border: `2px solid ${borderLight}`, // <-- Dynamic
        backgroundColor: inputBG, // <-- Dynamic
        color: textPrimary, // <-- Dynamic
        fontSize: '1rem' 
    };
    const locationInputStyle: React.CSSProperties = { ...searchInputStyle, flexGrow: 0.5, minWidth: '150px' };
    
    const zoneButtonStyle: React.CSSProperties = { 
        padding: '0.75rem 1rem', 
        borderRadius: '0.5rem', 
        border: `2px solid ${myZoneActive ? '#16a34a' : borderLight}`, // <-- Dynamic
        backgroundColor: myZoneActive ? '#dcfce7' : cardBG, // <-- Dynamic
        color: myZoneActive ? '#15803d' : textSecondary, // <-- Dynamic
        cursor: isFetchingLocation ? 'wait' : 'pointer', 
        fontWeight: '600', 
        height: 'calc(1.5rem + 1.5rem + 4px)' 
    };
    
    const filterContainerStyle: React.CSSProperties = { display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' };
    
    const filterButtonStyle: React.CSSProperties = { 
        padding: '0.5rem 1rem', 
        borderRadius: '2rem', 
        border: `1px solid ${borderLight}`, // <-- Dynamic
        backgroundColor: cardBG, // <-- Dynamic
        color: textSecondary, // <-- Dynamic
        cursor: 'pointer', 
        fontWeight: '500' 
    };
    
    const activeFilterButtonStyle: React.CSSProperties = { ...filterButtonStyle, backgroundColor: '#2563eb', color: 'white', borderColor: '#2563eb' };
    const loadingErrorStyle: React.CSSProperties = { textAlign: 'center', color: textMuted, marginTop: '2rem', fontStyle: 'italic' }; // <-- Dynamic
    const locationErrorStyle: React.CSSProperties = { color: 'red', fontSize: '0.8rem', fontWeight: '500', marginLeft: 'auto', textAlign: 'right', flexBasis: '100%' };

    const myPostsButtonStyle: React.CSSProperties = { 
        ...zoneButtonStyle, 
        border: `2px solid ${showMyPosts ? '#3b82f6' : borderLight}`, // <-- Dynamic
        backgroundColor: showMyPosts ? '#dbeafe' : cardBG, // <-- Dynamic
        color: showMyPosts ? '#2563eb' : textSecondary, // <-- Dynamic
        opacity: !currentUser ? 0.6 : 1, 
        cursor: !currentUser ? 'not-allowed' : 'pointer'
    };
    
    const dateSelectStyle: React.CSSProperties = { 
        ...filterButtonStyle, 
        borderRadius: '0.5rem', 
        paddingRight: '2rem',
        appearance: 'none', 
        backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 20 20\' fill=\'currentColor\'%3e%3cpath fill-rule=\'evenodd\' d=\'M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z\' clip-rule=\'evenodd\' /%3e%3c/svg%3e")',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 0.5rem center',
        backgroundSize: '1.5em 1.5em',
        color: isDark ? 'white' : 'inherit', // <-- Select-er text color dark mode-e
    };

    const customDateContainerStyle: React.CSSProperties = { display: 'flex', gap: '0.5rem', alignItems: 'center', marginLeft: '0.5rem' };
    const dateInputStyle: React.CSSProperties = { ...filterButtonStyle, borderRadius: '0.5rem', padding: '0.4rem 0.5rem', color: textPrimary, colorScheme: isDark ? 'dark' : 'light' }; // <-- Dynamic
    // --- Styles End ---

    const categories = ['All', 'Safety', 'Community', 'Business Offer', 'Lost & Found'];

    return (
        <div style={containerStyle}>
            <h1 style={headingStyle}>Live Alerts Near You</h1>
            
            {/* Search & Location/MyPosts Bar */}
            <div style={searchContainerStyle}>
                <input type="text" placeholder="Search alerts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={searchInputStyle} />
                <input type="text" placeholder="Filter Area/City" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} style={locationInputStyle} disabled={myZoneActive || showMyPosts} />
                <button 
                  onClick={handleMyZoneToggle} 
                  style={{...zoneButtonStyle, opacity: (showMyPosts || !currentUser) ? 0.6 : (isFetchingLocation ? 0.7 : 1), cursor: (showMyPosts || !currentUser) ? 'not-allowed' : (isFetchingLocation ? 'wait' : 'pointer')}} 
                  disabled={isFetchingLocation || !currentUser || showMyPosts}
                  title={!currentUser ? "Please log in to use My Zone" : (showMyPosts ? "Disable 'My Posts' to use 'My Zone'" : "Toggle My Zone")}
                > 
                  {isFetchingLocation ? 'Finding...' : (myZoneActive ? 'My Zone 🟢 (3km)' : 'My Zone ⚪')} 
                </button>
                <button
                  onClick={handleMyPostsToggle}
                  style={myPostsButtonStyle}
                  disabled={!currentUser || myZoneActive}
                  title={!currentUser ? "Log in to see your posts" : (myZoneActive ? "Disable 'My Zone' to see 'My Posts'" : "Toggle My Posts")}
                >
                  {showMyPosts ? 'My Posts 🔵' : 'My Posts ⚪'}
                </button>
                {locationError && <span style={locationErrorStyle}>{locationError}</span>}
            </div>

            {/* Date Filter Bar */}
            <div style={{...filterContainerStyle, justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center'}}>
                <select value={dateFilter} onChange={e => setDateFilter(e.target.value)} style={dateSelectStyle} disabled={showMyPosts} title={showMyPosts ? "Date filter is disabled when 'My Posts' is active" : "Select date range"}>
                    <option value="All">All Time</option>
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="last7days">Last 7 Days</option>
                    <option value="last30days">Last 30 Days</option>
                    <option value="last6months">Last 6 Months</option>
                    <option value="last1year">Last 1 Year</option>
                    <option value="custom">Custom Range</option>
                </select>
                {dateFilter === 'custom' && !showMyPosts && (
                    <div style={customDateContainerStyle}>
                        <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} style={dateInputStyle} />
                        <span>to</span>
                        <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} style={dateInputStyle} />
                    </div>
                )}
            </div>
            
            {/* Category Filter Bar */}
            <div style={filterContainerStyle}>
                {categories.map(category => ( <button key={category} onClick={() => setFilterCategory(category)} style={filterCategory === category ? activeFilterButtonStyle : filterButtonStyle}>{category === 'All' ? 'All Alerts' : category}</button>))}
            </div>

            {/* Alert List */}
            {loading && <p style={loadingErrorStyle}>Loading alerts...</p>}
            {error && <p style={{ ...loadingErrorStyle, color: 'red' }}>Error: {error}</p>}
            {!loading && filteredAlerts.length === 0 && <p style={loadingErrorStyle}>No alerts found matching current filters.</p>}
            <div>
                {filteredAlerts.map(alert => ( 
                    <AlertCard 
                        key={alert.id} 
                        {...alert} 
                        onFeedbackSubmit={handleCardFeedback} 
                        userLocation={userLocation} 
                        currentUserType={currentUserData?.userType} 
                        theme={theme} 
                    /> 
                ))}
            </div>

            {/* Load More Button */}
            {!loading && hasMore && (
                <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '3rem' }}>
                    <button 
                        onClick={() => fetchAlerts(true)} 
                        style={{ ...filterButtonStyle, padding: '0.75rem 2rem', fontWeight: 'bold' }}
                        disabled={loadingMore}
                    >
                        {loadingMore ? 'Loading More...' : 'Load More Alerts ↓'}
                    </button>
                </div>
            )}
            {!hasMore && !loading && allAlerts.length > 0 && (
                <p style={{ textAlign: 'center', color: textMuted, marginTop: '1.5rem', marginBottom: '3rem' }}>No more alerts to load.</p>
            )}
        </div>
    );
}