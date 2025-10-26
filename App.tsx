
import React from 'react';
import Navbar from './components/Navbar';
import AlertFeed from './components/AlertFeed';

const App: React.FC = () => {
  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <AlertFeed />
      </main>
    </div>
  );
};

export default App;
