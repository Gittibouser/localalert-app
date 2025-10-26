import React from 'react';
import { Alert, AlertCategory } from '../types';

interface AlertCardProps {
  alert: Alert;
}

// Fix: Changed JSX.Element to React.ReactNode to resolve "Cannot find namespace 'JSX'" error.
const categoryStyles: { [key in AlertCategory]: { bg: string; text: string; icon: React.ReactNode } } = {
  [AlertCategory.SAFETY]: {
    bg: 'bg-red-100', text: 'text-red-800', 
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
  },
  [AlertCategory.TRAFFIC]: {
    bg: 'bg-yellow-100', text: 'text-yellow-800', 
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
  },
  [AlertCategory.WEATHER]: {
    bg: 'bg-blue-100', text: 'text-blue-800',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.201-4.459 4 4 0 117.753-1.977A5.5 5.5 0 0115.312 11.424zM11 14a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM11 8a1 1 0 011 1v3a1 1 0 11-2 0V9a1 1 0 011-1z" clipRule="evenodd" /></svg>
  },
  [AlertCategory.COMMUNITY]: {
    bg: 'bg-green-100', text: 'text-green-800',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
  },
  [AlertCategory.EVENT]: {
    bg: 'bg-purple-100', text: 'text-purple-800',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>
  },
  [AlertCategory.LOST_FOUND]: {
    bg: 'bg-orange-100', text: 'text-orange-800',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg>
  },
  [AlertCategory.BUSINESS_OFFER]: {
    bg: 'bg-teal-100', text: 'text-teal-800',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a1 1 0 011-1h5a1 1 0 01.707.293l7 7zM6 6a2 2 0 100-4 2 2 0 000 4z" /></svg>
  },
};

const AlertCard: React.FC<AlertCardProps> = ({ alert }) => {
  const style = categoryStyles[alert.category] || categoryStyles[AlertCategory.COMMUNITY];
  
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <div className="p-5">
        <div className="flex justify-between items-start">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${style.bg} ${style.text}`}>
                {style.icon}
                {alert.category.charAt(0) + alert.category.slice(1).toLowerCase().replace('_', ' & ')}
            </div>
        </div>
        <h3 className="mt-3 text-xl font-bold text-gray-800">{alert.title}</h3>
        <p className="mt-2 text-gray-600">{alert.description}</p>
        <div className="mt-4 flex items-center text-sm text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <span>{alert.location}</span>
            <span className="mx-2">|</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <span>{new Date(alert.timestamp).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export default AlertCard;