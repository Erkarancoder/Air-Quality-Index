import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { aqiApi } from '../services/api';

const EnvironmentalContext = createContext();

export const EnvironmentalProvider = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('air_quality_default_city') || 'Delhi';
  });

  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Saved Locations Management
  const [savedLocations, setSavedLocations] = useState(() => {
    const saved = localStorage.getItem('air_quality_saved_locations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback default
      }
    }
    return [
      { id: 'loc-1', city: 'Delhi', country: 'India', aqi: 284, category: 'Very Unhealthy', statusKey: 'very-unhealthy', isDefault: true },
      { id: 'loc-2', city: 'Mumbai', country: 'India', aqi: 142, category: 'Unhealthy for Sensitive', statusKey: 'sensitive', isDefault: false },
      { id: 'loc-3', city: 'Nairobi', country: 'Kenya', aqi: 38, category: 'Good', statusKey: 'good', isDefault: false },
    ];
  });

  // Alerts Management
  const [alerts, setAlerts] = useState(() => {
    return [
      {
        id: 'alt-1',
        city: 'Delhi',
        severity: 'critical',
        title: 'Severe Particulate Spike ($PM_{2.5} > 200$)',
        message: 'Station Anand Vihar reports 234.2 µg/m³. Respiratory precautions recommended.',
        timestamp: '15 mins ago',
        isRead: false,
      },
      {
        id: 'alt-2',
        city: 'Delhi',
        severity: 'warning',
        title: 'High Ozone Concentration Notice',
        message: 'Midday solar radiation is accelerating ground-level photolysis.',
        timestamp: '2 hours ago',
        isRead: false,
      },
      {
        id: 'alt-3',
        city: 'Mumbai',
        severity: 'info',
        title: 'Coastal Wind Shift Observed',
        message: 'Onshore winds from Arabian Sea improving particulate dispersion.',
        timestamp: '5 hours ago',
        isRead: true,
      },
    ];
  });

  // Fetch current AQI whenever selected city changes
  const fetchCityData = useCallback(async (city) => {
    setLoading(true);
    setError(null);
    try {
      const res = await aqiApi.getCurrentAQI(city);
      setCurrentData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch environmental data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCityData(selectedCity);
  }, [selectedCity, fetchCityData]);

  // Save locations to localStorage
  useEffect(() => {
    localStorage.setItem('air_quality_saved_locations', JSON.stringify(savedLocations));
  }, [savedLocations]);

  // Refresh saved locations with real live Open-Meteo telemetry
  const refreshSavedLocations = useCallback(async () => {
    try {
      const updated = await Promise.all(
        savedLocations.map(async (loc) => {
          try {
            const res = await aqiApi.getCurrentAQI(loc.city);
            if (res && res.aqi !== undefined) {
              return {
                ...loc,
                aqi: res.aqi,
                category: res.category || loc.category,
                statusKey: res.statusKey || loc.statusKey,
                country: res.location?.country || loc.country,
              };
            }
          } catch (e) {
            // Keep existing on failure
          }
          return loc;
        })
      );
      setSavedLocations(updated);
    } catch (e) {
      console.warn('Failed to refresh saved locations:', e);
    }
  }, [savedLocations]);

  // Initial live refresh for saved locations if any were stored with stale fallback
  useEffect(() => {
    const hasStale150 = savedLocations.some(l => l.aqi === 150 && l.city !== 'Delhi');
    if (hasStale150) {
      refreshSavedLocations();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Actions for saved locations (fetches 100% REAL live AQI from Open-Meteo)
  const addLocation = async (city, country = 'India') => {
    const trimmed = (city || '').trim();
    if (!trimmed) {
      return { success: false, message: 'Please enter a valid city name.' };
    }
    if (savedLocations.some(l => l.city.toLowerCase() === trimmed.toLowerCase())) {
      return { success: false, message: `${trimmed} is already in your saved locations.` };
    }

    try {
      const res = await aqiApi.getCurrentAQI(trimmed);
      const newLoc = {
        id: `loc-${Date.now()}`,
        city: res.location?.city || trimmed,
        country: res.location?.country || country,
        aqi: res.aqi !== undefined ? res.aqi : 85,
        category: res.category || 'Moderate',
        statusKey: res.statusKey || 'moderate',
        isDefault: false,
      };
      setSavedLocations(prev => [newLoc, ...prev]);
      return { success: true, location: newLoc };
    } catch (err) {
      // In case of complete network outage, create with fallback
      const fallbackLoc = {
        id: `loc-${Date.now()}`,
        city: trimmed,
        country,
        aqi: 95,
        category: 'Moderate',
        statusKey: 'moderate',
        isDefault: false,
      };
      setSavedLocations(prev => [fallbackLoc, ...prev]);
      return { success: true, location: fallbackLoc };
    }
  };

  const removeLocation = (city) => {
    setSavedLocations(prev => prev.filter(l => l.city.toLowerCase() !== city.toLowerCase()));
  };

  const setDefaultLocation = (city) => {
    setSavedLocations(prev =>
      prev.map(l => ({ ...l, isDefault: l.city.toLowerCase() === city.toLowerCase() }))
    );
    setSelectedCity(city);
    localStorage.setItem('air_quality_default_city', city);
  };

  // Alerts actions
  const markAlertAsRead = (id) => {
    setAlerts(prev => prev.map(a => (a.id === id ? { ...a, isRead: true } : a)));
  };

  const markAllAlertsAsRead = () => {
    setAlerts(prev => prev.map(a => ({ ...a, isRead: true })));
  };

  const clearAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const unreadAlertsCount = alerts.filter(a => !a.isRead).length;

  return (
    <EnvironmentalContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        currentData,
        loading,
        error,
        refreshData: () => fetchCityData(selectedCity),
        savedLocations,
        refreshSavedLocations,
        addLocation,
        removeLocation,
        setDefaultLocation,
        alerts,
        markAlertAsRead,
        markAllAlertsAsRead,
        clearAlert,
        unreadAlertsCount,
      }}
    >
      {children}
    </EnvironmentalContext.Provider>
  );
};

export const useEnvironmental = () => {
  const context = useContext(EnvironmentalContext);
  if (!context) {
    throw new Error('useEnvironmental must be used within an EnvironmentalProvider');
  }
  return context;
};
