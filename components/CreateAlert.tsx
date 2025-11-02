import React, { useState, useEffect } from 'react';
import { db, storage } from "../firebaseConfig";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  collection,
  addDoc,
  serverTimestamp,
  GeoPoint,
  doc, // Firestore document functions
  getDoc,
  Timestamp // Timestamp type for subscription check
} from "firebase/firestore";
import { useAuth } from '../AuthContext';

// --- UserData Interface (এখানে ডিফাইন করা হলো) ---
// Firestore-এর users collection-এর ডেটার কাঠামো
interface UserData {
    userType?: string;
    subscriptionEndDate?: Timestamp | null;
    // Add other relevant fields if needed for checks later
}
// --- UserData Interface শেষ ---

export default function CreateAlert() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Safety');
  const [image, setImage] = useState<File | null>(null);
  const [areaName, setAreaName] = useState('');
  const [cityTown, setCityTown] = useState('');
  const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationFetchError, setLocationFetchError] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false); // লোডিং স্টেট ফর্ম সাবমিশনের জন্য
  const [isCheckingSub, setIsCheckingSub] = useState(true); // নতুন: সাবস্ক্রিপশন চেক করার লোডিং স্টেট
  const [canPost, setCanPost] = useState(false); // নতুন: ইউজার পোস্ট করতে পারবে কিনা

  const { currentUser, loading: authLoading } = useAuth();

  // পেজ লোড হলে লোকেশন নেওয়া এবং সাবস্ক্রিপশন চেক করা
  useEffect(() => {
    // 1. Redirect if not logged in
    if (!authLoading && !currentUser) {
      alert("You must be logged in to create an alert.");
      window.location.href = '/login';
      setIsCheckingSub(false); // Stop subscription check loading
      return; // Stop further execution
    }

    // Only proceed if user is available
    if (!authLoading && currentUser) {
        // 2. Fetch Location
        if (!locationCoords && !locationFetchError) {
          setLocationFetchError('');
          if (navigator.geolocation) {
            console.log("Fetching location for alert creation...");
            navigator.geolocation.getCurrentPosition(
              (position) => {
                setLocationCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
                console.log("Location fetched for form:", position.coords);
              },
              (err) => {
                console.error("Error getting location for form:", err);
                let errorMsg = `Could not get location automatically: ${err.message}.`;
                if (err.code === 1) errorMsg += " Please grant permission.";
                setLocationFetchError(errorMsg + " Location might not be saved.");
              }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
            );
          } else { setLocationFetchError("Geolocation is not supported."); }
        }

        // 3. Check Subscription Status (especially for Business users)
        const checkSubscription = async () => {
            setIsCheckingSub(true); // Start subscription check loading
            try {
                const userDocRef = doc(db, "users", currentUser.uid);
                const docSnap = await getDoc(userDocRef);
                if (docSnap.exists()) {
                    const userData = docSnap.data() as UserData;
                    if (userData.userType === 'Business') {
                        const isSubscribed = !!(userData.subscriptionEndDate && userData.subscriptionEndDate.toDate() > new Date());
                        if (isSubscribed) {
                            setCanPost(true); // Business is subscribed, allow posting
                            setError(''); // Clear previous subscription errors
                        } else {
                            setError("Business accounts require an active subscription to post alerts. Please subscribe via your profile.");
                            setCanPost(false); // Business not subscribed, disallow posting
                        }
                    } else {
                        setCanPost(true); // Neighbor can always post (earning depends on verification)
                        setError(''); // Clear previous subscription errors
                    }
                } else {
                    console.warn("User document not found for subscription check in CreateAlert.");
                    setError("Could not verify user status. Unable to post.");
                    setCanPost(false); // Disallow if user doc missing
                }
            } catch (err) {
                console.error("Error checking subscription in CreateAlert:", err);
                setError("Could not verify subscription status. Please try again.");
                setCanPost(false); // Disallow on error
            } finally {
                setIsCheckingSub(false); // Finish subscription check loading
            }
        };
        checkSubscription(); // Run the subscription check
    }

  }, [currentUser, authLoading, locationCoords, locationFetchError]); // Dependencies

  // Image Change Handler (অপরিবর্তিত)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) { setImage(e.target.files[0]); }
    else { setImage(null); }
  };

  // Form Submit Handler
  const handleSubmitAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMessage('');

    // Double check auth and posting ability
    if (!currentUser) { setError("Auth error."); return; }
    if (!canPost) {
        setError("You do not have permission to post alerts. Please check your subscription status.");
        return;
    }
    if (!title || !description || !areaName || !cityTown) {
        setError("Title, Description, Area, and City/Town are required.");
        return;
    }

    setIsLoading(true); // Start submission loading
    let imageUrl = "";
    let locationData = {};

    // ######################################################################
    // ### TESTING ZONE: Fake Location Data (পরীক্ষার জন্য নকল লোকেশন) ###
    // ######################################################################
    // নিচের তিনটি লাইনের মধ্যে *শুধুমাত্র একটি* লাইনের সামনের '//' কেটে দিন (uncomment)
    // পরীক্ষা করার জন্য। পরীক্ষা শেষ হলে আবার '//' দিয়ে দেবেন বা পুরো সেকশন ডিলিট করে দেবেন।
    // ----------------------------------------------------------------------

    // ## পরীক্ষা ১: কাছের লোকেশন (আপনার ৩ কিমি-র মধ্যে দেখানো উচিত) ##
    // locationData = { location: new GeoPoint(22.7542, 88.0350) }; // আপনার আসল লোকেশনের কাছাকাছি

    // ## পরীক্ষা ২: দূরের লোকেশন (আপনার ৩ কিমি-র বাইরে দেখানো উচিত নয়) ##
    // locationData = { location: new GeoPoint(22.7000, 88.1000) }; // আগের চেয়ে একটু দূরে

    // ## পরীক্ষা ৩: অনেক দূরের লোকেশন (দেখানো উচিত নয়) ##
    // locationData = { location: new GeoPoint(22.5726, 88.3639) }; // কলকাতা

    // ----------------------------------------------------------------------
    // ### TESTING ZONE END ###
    // ######################################################################

    // --- আসল লোকেশন ব্যবহার করা (যদি পরীক্ষার জন্য নকল লোকেশন সেট করা না থাকে) ---
    if (locationCoords && !Object.prototype.hasOwnProperty.call(locationData,'location')) { // Check using hasOwnProperty
      locationData = {
          location: new GeoPoint(locationCoords.lat, locationCoords.lng)
      };
      console.log("Using REAL captured location:", locationCoords);
    } else if (!locationCoords && !Object.prototype.hasOwnProperty.call(locationData,'location')) {
      console.warn("Posting alert without location coordinates.");
      if (locationFetchError) {
          // Optionally add a non-blocking warning to the user message
          // setMessage("Warning: Location not captured. Alert posted without coordinates.");
      }
    } else if (Object.prototype.hasOwnProperty.call(locationData,'location')) {
       console.log("Using FAKE location for testing:", (locationData as any).location);
    }
    // --- আসল লোকেশন ব্যবহার শেষ ---

    try {
      // ছবি আপলোড
      if (image) {
        const imagePath = `alerts/${currentUser.uid}/${Date.now()}_${image.name}`;
        const imageRef = ref(storage, imagePath);
        const snapshot = await uploadBytes(imageRef, image);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      // Firestore ডেটা অবজেক্ট
      const alertData = {
        title: title.trim(),
        description: description.trim(),
        category: category,
        imageUrl: imageUrl,
        areaName: areaName.trim(),
        cityTown: cityTown.trim(),
        ...locationData, // নকল বা আসল লোকেশন
        authorId: currentUser.uid,
        authorEmail: currentUser.email,
        createdAt: serverTimestamp(),
        helpfulVotes: 0, // Initialize vote counts
        falseVotes: 0,
      };

      // ডেটা সেভ
      await addDoc(collection(db, "alerts"), alertData);

      setMessage("Success! Alert posted. Redirecting...");
      setTimeout(() => { window.location.href = '/'; }, 1500);

    } catch (err: any) {
      console.error("Error submitting alert:", err);
      setError(`Failed to post alert. ${err.message}`);
    } finally {
      setIsLoading(false); // Stop submission loading
    }
  };

  // --- Style definitions (Only Once) ---
  const formStyle: React.CSSProperties = { padding: '2rem', maxWidth: '600px', margin: '2rem auto', backgroundColor: '#ffffff', borderRadius: '0.5rem', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', marginTop: '0.5rem', boxSizing: 'border-box' };
  const fileInputStyle: React.CSSProperties = { ...inputStyle, padding: '0.6rem' };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '1rem', fontWeight: '500', color: '#111827' };
  const buttonStyle: React.CSSProperties = { width: '100%', padding: '0.75rem', backgroundColor: '#2563eb', color: 'white', fontWeight: 'bold', borderRadius: '0.375rem', cursor: 'pointer', border: 'none', opacity: (isLoading || !canPost || isCheckingSub) ? 0.5 : 1 }; // Disable button visually if cannot post
  const errorStyle: React.CSSProperties = { color: 'red', marginTop: '1rem', fontSize: '0.9rem', fontWeight: '500' };
  const messageStyle: React.CSSProperties = { color: 'green', marginTop: '1rem', fontSize: '0.9rem', fontWeight: '500' };
  const infoTextStyle: React.CSSProperties = { fontSize: '0.8rem', color: '#6b7280', marginTop: '0.3rem', marginBottom: '1rem' };
  const locationErrorStyle: React.CSSProperties = { ...infoTextStyle, color: 'orange', fontWeight: '500' };
  const loadingOverlayStyle: React.CSSProperties = { textAlign: 'center', color: '#6b7280', margin: '2rem 0', fontStyle: 'italic' };


  // Handle various loading states
  if (authLoading || isCheckingSub) {
      return <div style={loadingOverlayStyle}>Loading...</div>;
  }
  if (!currentUser) {
       // Should have been redirected, but show message just in case
      return <div style={loadingOverlayStyle}>Please log in.</div>;
  }

  // Render the form
  return (
    <div style={formStyle}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>
        Post a New Alert
      </h1>

      {/* Location Status */}
      {!locationCoords && !locationFetchError && <p style={infoTextStyle}>Attempting to fetch current location...</p>}
      {locationFetchError && <p style={locationErrorStyle}>{locationFetchError}</p>}
      {locationCoords && <p style={infoTextStyle}>✅ Current location captured ({locationCoords.lat.toFixed(4)}, {locationCoords.lng.toFixed(4)}). Will be saved with alert (unless testing).</p>}

      {/* Display general errors first if posting is blocked */}
      {error && <p style={errorStyle}>{error}</p>}
      {message && <p style={messageStyle}>{message}</p>}

      {/* Form */}
      <form onSubmit={handleSubmitAlert}>
        {/* Title */}
        <label style={labelStyle}> Alert Title <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Waterlogging" style={inputStyle} required disabled={!canPost || isLoading}/> </label>
        {/* Description */}
        <label style={labelStyle}> Description <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide details..." style={{...inputStyle, minHeight: '100px'}} required disabled={!canPost || isLoading}/> </label>
        {/* Category */}
        <label style={labelStyle}> Category <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle} disabled={!canPost || isLoading}> <option>Safety</option> <option>Community</option> <option>Lost & Found</option> <option>Business Offer</option> </select> </label>
        {/* Area */}
        <label style={labelStyle}> Area / Landmark <input type="text" value={areaName} onChange={(e) => setAreaName(e.target.value)} placeholder="e.g., Near Post Office" style={inputStyle} required disabled={!canPost || isLoading}/> </label>
        {/* City */}
        <label style={labelStyle}> City / Town <input type="text" value={cityTown} onChange={(e) => setCityTown(e.target.value)} placeholder="e.g., Uluberia" style={inputStyle} required disabled={!canPost || isLoading}/> </label>
        {/* Image */}
        <label style={labelStyle}> Upload Image (Optional) <input type="file" accept="image/*" onChange={handleImageChange} style={fileInputStyle} disabled={!canPost || isLoading}/> </label>
        {/* Submit Button */}
        <button type="submit" style={buttonStyle} disabled={!canPost || isLoading}> {isLoading ? 'Posting...' : 'Submit Alert'} </button>
      </form>
    </div>
  );
}