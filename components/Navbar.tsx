import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="w-full bg-white shadow-sm p-4 sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <a href="/" className="text-2xl font-bold text-blue-600">
          LocalAlert
        </a>
        <div className="hidden md:flex items-center space-x-6">
          <a href="/" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">
            Alert Feed
          </a>
          <a
            href="/create"
            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors duration-200 shadow"
          >
            Create Alert
          </a>
          <a href="/login" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">
            Login
          </a>
          <a
            href="/signup"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 shadow"
          >
            Sign Up
          </a>
        </div>
        <div className="md:hidden">
          <button className="text-gray-600 hover:text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;