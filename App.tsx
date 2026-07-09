import React, { useState, useEffect } from 'react';

// Import all your page/component files
import Navbar from './components/Navbar';
import AlertFeed from './components/AlertFeed';
import Login from './components/Login';
import SignUp from './components/SignUp';
import CreateAlert from './components/CreateAlert';
import ProfilePage from './components/ProfilePage';
import BusinessVerification from './components/BusinessVerification';
import CreateOffer from './components/CreateOffer';
import MyOffers from './components/MyOffers';
import ScanOffer from './components/ScanOffer';
import RedeemOffer from './components/RedeemOffer';
import DocsPage from './components/DocsPage'; 

// Import the AuthProvider to wrap the app
import { AuthProvider, useAuth } from './AuthContext'; // <-- useAuth import kora holo
import { auth } from './firebaseConfig';

// --- Welcome Popup Component (Oporibortito) ---
const WelcomePopup = ({ onSkip }: { onSkip: () => void }) => {
  const popupOverlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  };
  const popupContentStyle: React.CSSProperties = {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '0.75rem',
    maxWidth: '600px',
    textAlign: 'center',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  };
  const titleStyle: React.CSSProperties = {
    fontSize: '1.75rem',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '1rem',
  };
  const textStyle: React.CSSProperties = {
    fontSize: '1rem',
    color: '#4b5563',
    marginBottom: '1.5rem',
  };
  const buttonContainerStyle: React.CSSProperties = {
    display: 'flex',
    gap: '1rem',
  };
  const buttonStyle: React.CSSProperties = {
    flex: 1,
    padding: '0.75rem',
    borderRadius: '0.5rem',
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '1rem',
  };
  const readDocsButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#2563eb',
    color: 'white',
  };
  const skipButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#e5e7eb',
    color: '#374151',
  };

  return (
    <div style={popupOverlayStyle}>
      <div style={popupContentStyle}>
        <h1 style={titleStyle}>Welcome to LocalAlert!</h1>
        <p style={textStyle}>
          Thank you for joining. To get the most out of the app, we recommend
          reading our quick guide. It explains how to earn Points, Cash, and
          how the community works.
        </p>
        <div style={buttonContainerStyle}>
          <button
            onClick={() => {
              window.location.href = '/docs'; // Docs page-e pathano
              onSkip(); // Popup bondho kora
            }}
            style={readDocsButtonStyle}
          >
            Read Docs
          </button>
          <button onClick={onSkip} style={skipButtonStyle}>
            Skip for Now
          </button>
        </div>
      </div>
    </div>
  );
};
// --- Welcome Popup Component Shesh ---


// --- AppContent Component (*** Poriborton Kora Holo ***) ---
function AppContent() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const [showDocPopup, setShowDocPopup] = useState(false);
  const { currentUser, theme } = useAuth(); // <-- *** 'theme' jog kora holo ***

  // *** নতুন: থিম অনুযায়ী পুরো পেজের স্টাইল পরিবর্তন ***
  useEffect(() => {
    if (theme === 'dark') {
      document.body.style.backgroundColor = '#111827'; // Dark background
      document.body.style.color = '#d1d5db'; // Light gray text
    } else {
      document.body.style.backgroundColor = '#f9fafb'; // Light background
      document.body.style.color = '#1f2937'; // Dark text
    }
  }, [theme]); // 'theme' পরিবর্তন হলেই এটি কাজ করবে

  // Popup dekhanor logic
  useEffect(() => {
    if (currentUser && localStorage.getItem('isNewUser') === 'true') {
      setShowDocPopup(true); 
      localStorage.removeItem('isNewUser'); 
      localStorage.setItem('hasSeenDocPopup', 'true'); 
    }
  }, [currentUser]); 

  const onLocationChange = () => {
    setPathname(window.location.pathname);
  };

  useEffect(() => {
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  useEffect(() => {
    const handleLinkClick = (event: MouseEvent) => {
      const target = event.target as Element; 
      const anchor = target.closest('a');

      if (anchor && anchor.href && anchor.origin === window.location.origin && anchor.target !== '_blank') {
        event.preventDefault(); 
        const newPathname = anchor.pathname;
        window.history.pushState({}, '', newPathname);
        setPathname(newPathname);
      }
    };
    document.addEventListener('click', handleLinkClick);
    return () => {
      document.removeEventListener('click', handleLinkClick);
    };
  }, []); 

  // Router Logic (Oporibortito)
  const renderComponent = () => {
    console.log("Current Pathname:", pathname); 

    if (pathname.startsWith('/redeem-offer/')) {
        console.log("Routing to RedeemOffer");
        const parts = pathname.split('/');
        const offerId = parts[2]; 
        return <RedeemOffer offerId={offerId} />;
    }

    switch (pathname) {
      case '/':
      case '/feed': 
        console.log("Routing to AlertFeed");
        return <AlertFeed />;
      case '/login':
        console.log("Routing to Login");
        return <Login />;
      case '/signup':
        console.log("Routing to SignUp");
        return <SignUp />;
      case '/create':
        console.log("Routing to CreateAlert");
        return <CreateAlert />;
      case '/profile':
        console.log("Routing to ProfilePage");
        return <ProfilePage />;
      case '/verify-business':
        console.log("Routing to BusinessVerification");
        return <BusinessVerification />;
      case '/create-offer':
        console.log("Routing to CreateOffer");
        return <CreateOffer />;
      case '/my-offers': 
        console.log("Routing to MyOffers");
        return <MyOffers />;
      case '/scan-offer': 
        console.log("Routing to ScanOffer");
        return <ScanOffer />;
      case '/docs':
        console.log("Routing to DocsPage");
        return <DocsPage />;
      default:
        console.log(`Routing to default (404 -> AlertFeed) for path: ${pathname}`);
        return <AlertFeed />;
    }
  };
  // --- End Router Logic ---

  const strictMode = import.meta.env.VITE_STRICT_EMAIL_CHECK === 'true';
  if (currentUser && strictMode && !currentUser.emailVerified) {
    return (
      <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem', textAlign: 'center' }}>Verification Required</h2>
        <p style={{ marginBottom: '2rem', fontSize: '1.1rem', textAlign: 'center', maxWidth: '400px' }}>
          Please check your email and click the verification link to access the app. Refresh this page after verifying.
        </p>
        <button 
          onClick={() => auth.signOut()}
          style={{ padding: '0.75rem 1.5rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '0.5rem', fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div>
      {showDocPopup && <WelcomePopup onSkip={() => setShowDocPopup(false)} />}
      <Navbar /> 
      <main style={{ paddingTop: '1rem' }}> 
        {renderComponent()} 
      </main>
    </div>
  );
}
// --- AppContent Component Shesh ---


// --- Mool App Component (Oporibortito) ---
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;