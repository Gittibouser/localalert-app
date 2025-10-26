import React, { useState, useEffect } from 'react';
// --- নতুন: Storage-এর জন্য এগুলো ইমপোর্ট করা হলো ---
import { db, storage } from '../firebaseConfig'; // <-- storage ইমপোর্ট করা হলো
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore"; 
import { useAuth } from '../AuthContext'; 

export default function CreateAlert() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Safety');
  const [image, setImage] = useState<File | null>(null); // <-- নতুন: ছবি সেভ রাখার জন্য
  
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { currentUser, loading } = useAuth(); 

  useEffect(() => {
    if (!loading && !currentUser) {
      alert("You must be logged in to create an alert.");
      window.location.href = '/login'; 
    }
  }, [currentUser, loading]);

  // --- নতুন: ফাইল বাছলে এই ফাংশন-টা কাজ করবে ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmitAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!currentUser) {
      setError("You must be logged in to post an alert.");
      return;
    }
    if (!title || !description) {
      setError("Title and Description cannot be empty.");
      return;
    }

    setIsLoading(true);
    let imageUrl = ""; // ছবির URL সেভ করার জন্য

    try {
      // --- নতুন: ধাপ ১ - যদি ছবি আপলোড করা হয়ে থাকে ---
      if (image) {
        // ছবির একটা ইউনিক নাম তৈরি করা
        const imageRef = ref(storage, `alerts/${image.name + Date.now()}`);
        
        // ছবিটা Firebase Storage-এ আপলোড করা
        const snapshot = await uploadBytes(imageRef, image);
        
        // আপলোড করা ছবির URL-টা বের করা
        imageUrl = await getDownloadURL(snapshot.ref);
        console.log("Image uploaded, URL:", imageUrl);
      }

      // --- নতুন: ধাপ ২ - Firestore Database-এ ডেটা সেভ করা (ছবির URL সহ) ---
      await addDoc(collection(db, "alerts"), {
        title: title,
        description: description,
        category: category,
        imageUrl: imageUrl, // <-- নতুন: ছবির URL-টা সেভ করা হলো
        authorId: currentUser.uid,
        authorEmail: currentUser.email,
        createdAt: serverTimestamp(),
      });

      setMessage("Success! Your alert has been posted. Redirecting...");
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    } catch (err: any) {
      console.error("Error adding document: ", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- ডিজাইনের স্টাইল (একবার) ---
  const formStyle: React.CSSProperties = {
    padding: '2rem',
    maxWidth: '600px',
    margin: '2rem auto',
    backgroundColor: '#ffffff',
    borderRadius: '0.5rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
  };
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    marginTop: '0.5rem',
    boxSizing: 'border-box'
  };
  // --- নতুন: ফাইল ইনপুট-এর জন্য আলাদা স্টাইল ---
  const fileInputStyle: React.CSSProperties = {
    ...inputStyle,
    padding: '0.6rem' // প্যাডিং অ্যাডজাস্ট করা
  };
  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '1rem',
    fontWeight: '500',
    color: '#111827',
  };
  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#2563eb', // blue-600
    color: 'white',
    fontWeight: 'bold',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    border: 'none',
    opacity: isLoading ? 0.7 : 1,
  };
  const errorStyle: React.CSSProperties = {
    color: 'red',
    marginTop: '1rem',
  };
  const messageStyle: React.CSSProperties = {
    color: 'green',
    marginTop: '1rem',
  };


  if (loading || !currentUser) {
    return <div>Loading...</div>; 
  }

  return (
    <div style={formStyle}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>
        Post a New Alert
      </h1>
      <form onSubmit={handleSubmitAlert}>
        <label style={labelStyle}>
          Alert Title
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Lost Dog in Milan Pally"
            style={inputStyle}
          />
        </label>
        <label style={labelStyle}>
          Description
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the situation in detail..."
            style={{...inputStyle, minHeight: '100px'}}
          />
        </label>
        <label style={labelStyle}>
          Category
          <select 
            id="category" 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={inputStyle}
          >
            <option>Safety</option>
            <option>Community</option>
            <option>Lost & Found</option>
            <option>Business Offer</option>
          </select>
        </label>

        {/* --- নতুন: ছবি আপলোড করার ইনপুট --- */}
        <label style={labelStyle}>
          Upload Image (Optional)
          <input
            type="file"
            id="image"
            accept="image/png, image/jpeg, image/gif"
            onChange={handleImageChange}
            style={fileInputStyle}
          />
        </label>
        
        <button type="submit" style={buttonStyle} disabled={isLoading}>
          {isLoading ? 'Posting...' : 'Submit Alert'}
        </button>
        {error && <p style={errorStyle}>{error}</p>}
        {message && <p style={messageStyle}>{message}</p>}
      </form>
    </div>
  );
}