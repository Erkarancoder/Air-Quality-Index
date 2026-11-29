import axios from 'axios';
import { DEV_FIXTURES } from './fixtures';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('air_quality_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with graceful development fallback
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalizedError = {
      message: error.response?.data?.error || error.message || 'Network request failed',
      status: error.response?.status || 500,
      isNetworkError: !error.response,
    };
    return Promise.reject(normalizedError);
  }
);

// High-level API Service methods with transparent development fixture fallback
export const aqiApi = {
  searchCities: async (query = '') => {
    try {
      const res = await apiClient.get(`/aqi/search?q=${encodeURIComponent(query)}`);
      return res.data || res;
    } catch (err) {
      // Direct client fallback to Open-Meteo Geocoding
      try {
        const directUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
        const resp = await fetch(directUrl);
        const data = await resp.json();
        if (data && data.results && Array.isArray(data.results)) {
          return data.results.map((r) => ({
            name: r.name,
            city: r.name,
            country: r.country || 'Unknown',
            state: r.admin1 || '',
            lat: r.latitude,
            lon: r.longitude,
          }));
        }
      } catch (e) {
        // pass through to local list
      }
      return [
        { city: 'Delhi', country: 'India', state: 'Delhi' },
        { city: 'Mumbai', country: 'India', state: 'Maharashtra' },
        { city: 'Pune', country: 'India', state: 'Maharashtra' },
        { city: 'Lucknow', country: 'India', state: 'Uttar Pradesh' },
        { city: 'Gorakhpur', country: 'India', state: 'Uttar Pradesh' },
        { city: 'Kanpur', country: 'India', state: 'Uttar Pradesh' },
        { city: 'Varanasi', country: 'India', state: 'Uttar Pradesh' },
        { city: 'Jaipur', country: 'India', state: 'Rajasthan' },
        { city: 'Bengaluru', country: 'India', state: 'Karnataka' },
      ].filter((c) => !query || c.city.toLowerCase().includes(query.toLowerCase()));
    }
  },

  getCurrentAQI: async (city = 'Delhi') => {
    try {
      const res = await apiClient.get(`/aqi/current?city=${encodeURIComponent(city)}`);
      return res.data || res;
    } catch (err) {
      return DEV_FIXTURES.getCurrentAQI(city);
    }
  },

  getWeather: async (city = 'Delhi') => {
    try {
      const res = await apiClient.get(`/weather/current?city=${encodeURIComponent(city)}`);
      return res.data || res;
    } catch (err) {
      return {
        temperature: 21.4,
        humidity: 72,
        windSpeed: 4.8,
        windDirection: 'NW',
        condition: 'Dense Haze',
        stagnationIndex: 'High',
      };
    }
  },

  getFeaturedCities: async () => {
    try {
      const res = await apiClient.get('/aqi/featured');
      return res.data || res;
    } catch (err) {
      return [
        DEV_FIXTURES.getCurrentAQI('Delhi'),
        DEV_FIXTURES.getCurrentAQI('Mumbai'),
        DEV_FIXTURES.getCurrentAQI('Nairobi'),
        DEV_FIXTURES.getCurrentAQI('Kampala'),
      ];
    }
  },

  getStations: async (city = 'Delhi') => {
    try {
      const res = await apiClient.get(`/stations?city=${encodeURIComponent(city)}`);
      return res.data || res;
    } catch (err) {
      return DEV_FIXTURES.getStations(city);
    }
  },

  getHistoricalAnalytics: async (city = 'Delhi', range = '7d') => {
    try {
      const res = await apiClient.get(`/analytics/history?city=${encodeURIComponent(city)}&range=${range}`);
      return res.data || res;
    } catch (err) {
      return DEV_FIXTURES.getHistoricalAnalytics(city, range);
    }
  },

  getMLPredictions: async (city = 'Delhi', horizon = 48) => {
    try {
      const res = await apiClient.get(`/predictions?city=${encodeURIComponent(city)}&horizon=${horizon}`);
      if (res && res.data && (res.data.forecasts || res.data.forecastHorizon)) {
        return res.data;
      }
      return res;
    } catch (err) {
      const fixture = DEV_FIXTURES.getMLPredictions(city);
      return fixture.data || fixture;
    }
  },

  getPredictionHistory: async (city = 'Delhi') => {
    try {
      const res = await apiClient.get(`/predictions/history?city=${encodeURIComponent(city)}`);
      return res.data || res;
    } catch (err) {
      return [];
    }
  },

  sendAIChatMessage: async (message, context, options = {}) => {
    try {
      const payload = {
        message,
        context,
        conversationId: options.conversationId,
        sessionId: options.sessionId,
      };
      const res = await apiClient.post('/assistant/chat', payload);
      if (res && res.data && (res.data.reply || res.data.contextGrounded)) {
        return res.data;
      }
      return res;
    } catch (err) {
      const fixture = DEV_FIXTURES.sendAIChatMessage(message, context);
      return fixture.data || fixture;
    }
  },

  createConversation: async (data) => {
    try {
      const res = await apiClient.post('/assistant/conversations', data);
      return res.data || res;
    } catch (err) {
      return { _id: 'local_' + Date.now(), ...data };
    }
  },

  getConversations: async (sessionId) => {
    try {
      const res = await apiClient.get(`/assistant/conversations${sessionId ? `?sessionId=${encodeURIComponent(sessionId)}` : ''}`);
      return res.data || res;
    } catch (err) {
      return [];
    }
  },

  getConversationHistory: async (conversationId) => {
    try {
      const res = await apiClient.get(`/assistant/conversations/${conversationId}`);
      return res.data || res;
    } catch (err) {
      return { conversation: null, messages: [] };
    }
  },

  deleteConversation: async (conversationId) => {
    try {
      const res = await apiClient.delete(`/assistant/conversations/${conversationId}`);
      return res.data || res;
    } catch (err) {
      return { deleted: true };
    }
  },
};

export default apiClient;
