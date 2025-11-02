import React, { useState, useEffect } from 'react';

// Import all your page/component files
import Navbar from './components/Navbar';
import AlertFeed from './components/AlertFeed';
import Login from './components/Login';
import SignUp from './components/SignUp'; // Ensure the filename matches (Signup or SignUp)
import CreateAlert from './components/CreateAlert';
import ProfilePage from './components/ProfilePage';
import BusinessVerification from './components/BusinessVerification';
import CreateOffer from './components/CreateOffer'; // <-- নতুন পেজ ইমপোর্ট করা হলো

// Import the AuthProvider to wrap the app
import { AuthProvider } from './AuthContext';

function App() {
  // --- Simple Router Logic ---
  // This state helps re-render when URL changes via back/forward buttons
  const [pathname, setPathname] = useState(window.location.pathname);

  // Function to update state when URL changes
  const onLocationChange = () => {
    setPathname(window.location.pathname);
  };

  // Listen for browser navigation events (back/forward/manual typing)
  useEffect(() => {
    window.addEventListener('popstate', onLocationChange);
    // Cleanup listener when component unmounts
    return () => {
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  // --- VERY IMPORTANT: Handle clicks on internal links ---
  // This prevents full page reloads when clicking links like <a href="/profile">
  useEffect(() => {
    const handleLinkClick = (event: MouseEvent) => {
      const target = event.target as Element; // Cast to Element
      // Find the closest ancestor anchor tag (<a>)
      const anchor = target.closest('a');

      // Check if it's an internal link within our app
      if (anchor && anchor.href && anchor.origin === window.location.origin && anchor.target !== '_blank') {
        event.preventDefault(); // Stop the browser from doing a full reload
        const newPathname = anchor.pathname;
        // Update the URL in the browser bar without reloading
        window.history.pushState({}, '', newPathname);
        // Update our state to re-render the correct component
        setPathname(newPathname);
      }
    };

    // Listen for all clicks in the document
    document.addEventListener('click', handleLinkClick);
    // Cleanup listener
    return () => {
      document.removeEventListener('click', handleLinkClick);
    };
  }, []); // Run only once on mount


  // The "Traffic Police" function: Decides which component to show based on the current pathname state
  const renderComponent = () => {
    console.log("Current Pathname:", pathname); // Debugging line

    switch (pathname) {
      case '/':
      case '/feed': // Treat /feed the same as /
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
      case '/create-offer': // <-- **নতুন নিয়ম যোগ করা হলো**
        console.log("Routing to CreateOffer"); // Debugging line
        return <CreateOffer />; // <-- **নতুন পেজ দেখানো হচ্ছে**
      default:
        // Handle 404 Not Found - show AlertFeed for now
        console.log(`Routing to default (404 -> AlertFeed) for path: ${pathname}`);
        // You could create a specific NotFound component later
        // return <NotFoundPage />;
        return <AlertFeed />;
    }
  };
  // --- End Router Logic ---

  // Render the main application structure
  return (
    <AuthProvider> {/* Wrap everything in AuthProvider */}
      <div>
        <Navbar /> {/* Show Navbar on all pages */}
        <main style={{ paddingTop: '1rem' }}> {/* Add some padding below navbar */}
          {renderComponent()} {/* Render the component decided by the router */}
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
