import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig'; 
import { collection, getDocs, query, orderBy, where, Timestamp, Query } from "firebase/firestore"; 

// --- নতুন: ডেটাবেস-এর কাঠামোতে imageUrl যোগ করা হলো ---
interface Alert {
  id: string;
  title: string;
  description: string;
  category: string;
  authorEmail: string;
  createdAt: Timestamp;
  imageUrl?: string; // <-- নতুন: ছবি (optional)
}

// --- একটা সিঙ্গেল অ্যালার্ট কার্ড দেখানোর জন্য কম্পোনেন্ট (আপডেট করা হলো) ---
const AlertCard: React.FC<Alert> = ({ title, description, category, authorEmail, createdAt, imageUrl }) => {
  const date = createdAt ? createdAt.toDate().toLocaleString() : 'Loading...';
  const getCategoryStyle = (cat: string) => {
    // ... (এই ফাংশন-টা অপরিবর্তিত আছে) ...
    switch (cat.toLowerCase()) {
      case 'safety':
        return { icon: '🛡️', color: '#be123c' }; // Red
      case 'traffic':
        return { icon: '🚗', color: '#ca8a04' }; // Yellow
      case 'community':
        return { icon: '👥', color: '#1d4ed8' }; // Blue
      case 'business offer':
        return { icon: '💰', color: '#059669' }; // Green
      case 'lost & found':
        return { icon: '🔍', color: '#7c3aed' }; // Purple
      default:
        return { icon: '🔔', color: '#525252' }; // Gray
    }
  };
  const style = getCategoryStyle(category);

  // --- কার্ডের ডিজাইন (অপরিবর্তিত) ---
  const cardStyle: React.CSSProperties = {
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '0.5rem',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
  };
  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: style.color,
    fontWeight: '600',
    fontSize: '0.9rem',
  };
  const titleStyle: React.CSSProperties = {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#111827',
    marginTop: '0.75rem',
  };
  const descriptionStyle: React.CSSProperties = {
    color: '#374151',
    marginTop: '0.5rem',
    lineHeight: '1.6',
  };
  const footerStyle: React.CSSProperties = {
    fontSize: '0.8rem',
    color: '#6b7280',
    marginTop: '1rem',
    borderTop: '1px solid #f3f4f6',
    paddingTop: '1rem',
  };
  // --- নতুন: ছবির স্টাইল ---
  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: 'auto',
    borderRadius: '0.375rem',
    marginTop: '1rem',
    border: '1px solid #f3f4f6',
  };


  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        <span>{style.icon}</span>
        <span>{category}</span>
      </div>
      <h3 style={titleStyle}>{title}</h3>
      <p style={descriptionStyle}>{description}</p>
      
      {/* --- নতুন: যদি ছবির URL থাকে, তাহলে ছবিটা দেখাও --- */}
      {imageUrl && (
        <img src={imageUrl} alt={title} style={imageStyle} />
      )}
      
      <div style={footerStyle}>
        Posted by {authorEmail} on {date}
      </div>
    </div>
  );
};


// --- প্রধান অ্যালার্ট ফিড কম্পোনেন্ট (এই কোড-টা অপরিবর্তিত আছে) ---
export default function AlertFeed() {
  const [alerts, setAlerts] = useState<Alert[]>([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterCategory, setFilterCategory] = useState('All'); 

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true); 
      try {
        const alertsCollection = collection(db, "alerts");
        let q: Query; 
        if (filterCategory === 'All') {
          q = query(alertsCollection, orderBy("createdAt", "desc"));
        } else {
          q = query(
            alertsCollection,
            where("category", "==", filterCategory),
            orderBy("createdAt", "desc")
          );
        }
        const querySnapshot = await getDocs(q);
        const alertsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Alert));
        setAlerts(alertsData);
      } catch (err: any) {
        console.error("Error fetching alerts: ", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [filterCategory]); 

  // --- ডিজাইনের স্টাইল (অপরিবর্তিত) ---
  const containerStyle: React.CSSProperties = {
    maxWidth: '800px',
    margin: '2rem auto',
    padding: '0 1rem',
  };
  const headingStyle: React.CSSProperties = {
    fontSize: '2.25rem',
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: '1.5rem',
    textAlign: 'center'
  };
  const filterContainerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.75rem',
    marginBottom: '2rem',
    flexWrap: 'wrap'
  };
  const filterButtonStyle: React.CSSProperties = {
    padding: '0.5rem 1rem',
    borderRadius: '2rem',
    border: '1px solid #d1d5db',
    backgroundColor: 'white',
    color: '#374151',
    cursor: 'pointer',
    fontWeight: '500',
  };
  const activeFilterButtonStyle: React.CSSProperties = {
    ...filterButtonStyle,
    backgroundColor: '#2563eb',
    color: 'white',
    borderColor: '#2563eb',
  };

  const categories = ['All', 'Safety', 'Community', 'Business Offer', 'Lost & Found'];

  return (
    <div style={containerStyle}>
      <h1 style={headingStyle}>Live Alerts Near You</h1>
      
      <div style={filterContainerStyle}>
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setFilterCategory(category)}
            style={filterCategory === category ? activeFilterButtonStyle : filterButtonStyle}
          >
            {category === 'All' ? 'All Alerts' : category}
          </button>
        ))}
      </div>
      
      {loading && <p style={{textAlign: 'center'}}>Loading alerts...</p>}
      {error && <p style={{color: 'red', textAlign: 'center'}}>Error: {error}</p>}
      {!loading && alerts.length === 0 && (
        <p style={{textAlign: 'center', color: '#6b7280'}}>
          No alerts found for this category.
        </p>
      )}

      <div>
        {alerts.map(alert => (
          <AlertCard key={alert.id} {...alert} />
        ))}
      </div>
    </div>
  );
}