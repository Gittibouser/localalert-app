
import React, { useState, useEffect } from 'react';
import { Alert } from '../types';
import { generateLocalAlerts } from '../services/geminiService';
import AlertCard from './AlertCard';

const AlertFeed: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAlerts = () => {
      setLoading(true);
      setError(null);
      
      if (!navigator.geolocation) {
        setError("Geolocation is not supported by your browser.");
        setLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const fetchedAlerts = await generateLocalAlerts(latitude, longitude);
            setAlerts(fetchedAlerts);
          } catch (err) {
            console.error(err);
            setError("Failed to fetch alerts from the AI service. Please try again later.");
          } finally {
            setLoading(false);
          }
        },
        (geoError) => {
          switch (geoError.code) {
            case geoError.PERMISSION_DENIED:
              setError("Geolocation permission denied. Please enable it in your browser settings to see local alerts.");
              break;
            case geoError.POSITION_UNAVAILABLE:
              setError("Location information is unavailable.");
              break;
            case geoError.TIMEOUT:
              setError("The request to get user location timed out.");
              break;
            default:
              setError("An unknown error occurred while getting your location.");
              break;
          }
          setLoading(false);
        }
      );
    };

    fetchAlerts();
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-10">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-600">Fetching your location and local alerts...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      );
    }

    if (alerts.length === 0) {
      return (
        <div className="text-center p-10 bg-white rounded-lg shadow">
          <p className="text-lg text-gray-600">No alerts in your area right now. Stay safe!</p>
        </div>
      );
    }
    
    return (
        <div className="space-y-6">
            {alerts.map((alert) => (
                <AlertCard key={alert.id} alert={alert} />
            ))}
        </div>
    );
  };
  
  return (
    <div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-6">
          Live Alerts <span className="text-blue-600">Near You</span>
        </h1>
        {renderContent()}
    </div>
  );
};

export default AlertFeed;
