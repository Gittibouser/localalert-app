import React from 'react';
import Navbar from './components/Navbar';
import AlertFeed from './components/AlertFeed';
import Login from './components/Login';
import SignUp from './components/SignUp';
import CreateAlert from './components/CreateAlert';

const App: React.FC = () => {
  // Simple router based on window.location.pathname
  const [pathname, setPathname] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const onLocationChange = () => {
      setPathname(window.location.pathname);
    };

    const handleLinkClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const anchor = target.closest('a');
        // Intercept clicks on local links to prevent full page reloads
        if (anchor && anchor.href && anchor.target !== '_blank') {
            const url = new URL(anchor.href);
            if(url.origin === window.location.origin) {
                 e.preventDefault();
                 window.history.pushState({}, '', anchor.href);
                 onLocationChange();
            }
        }
    };
    
    window.addEventListener('popstate', onLocationChange);
    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', onLocationChange);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  const renderComponent = () => {
    switch (pathname) {
      case '/login':
        return <Login />;
      case '/signup':
        return <SignUp />;
      case '/create':
        return <CreateAlert />;
      case '/':
      default:
        return <AlertFeed />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        {renderComponent()}
      </main>
    </div>
  );
};

export default App;