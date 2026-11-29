const { successResponse } = require('../utils/responseHelper');
const HTTP_STATUS = require('../constants/httpStatus');

/**
 * Controller managing User Locations, Alerts, and Preferences
 */
class UserFeaturesController {
  constructor() {
    this.savedLocations = [
      { id: 'loc-1', city: 'Delhi', country: 'India', aqi: 284, category: 'Very Unhealthy', isDefault: true },
      { id: 'loc-2', city: 'Mumbai', country: 'India', aqi: 142, category: 'Unhealthy for Sensitive', isDefault: false },
      { id: 'loc-3', city: 'Nairobi', country: 'Kenya', aqi: 38, category: 'Good', isDefault: false },
    ];

    this.alerts = [
      { id: 'alt-1', city: 'Delhi', severity: 'critical', title: 'Severe Particulate Spike (PM2.5 > 200)', message: 'High particulate density observed.', timestamp: new Date().toISOString(), isRead: false },
      { id: 'alt-2', city: 'Delhi', severity: 'warning', title: 'Midday Ozone Advisory', message: 'Ground photolysis active.', timestamp: new Date().toISOString(), isRead: false },
    ];

    this.preferences = {
      theme: 'system',
      temperatureUnit: 'C',
      windUnit: 'kmh',
      defaultCity: 'Delhi',
      inAppAlerts: true,
      aqiAlertThreshold: 150,
    };
  }

  // Locations
  getLocations = (req, res) => {
    return successResponse(res, this.savedLocations);
  };

  addLocation = (req, res) => {
    const { city, country = 'India' } = req.body;
    if (this.savedLocations.some(l => l.city.toLowerCase() === city.toLowerCase())) {
      const err = new Error('City is already bookmarked in your saved locations');
      err.statusCode = HTTP_STATUS.CONFLICT;
      err.code = 'DUPLICATE_LOCATION';
      throw err;
    }
    const newLoc = {
      id: `loc-${Date.now()}`,
      city,
      country,
      aqi: 140,
      category: 'Moderate',
      isDefault: false,
    };
    this.savedLocations.push(newLoc);
    return successResponse(res, newLoc, {}, HTTP_STATUS.CREATED);
  };

  removeLocation = (req, res) => {
    const { city } = req.params;
    this.savedLocations = this.savedLocations.filter(l => l.city.toLowerCase() !== city.toLowerCase());
    return successResponse(res, { removed: city, count: this.savedLocations.length });
  };

  // Alerts
  getAlerts = (req, res) => {
    return successResponse(res, this.alerts);
  };

  markAlertRead = (req, res) => {
    const { id } = req.params;
    this.alerts = this.alerts.map(a => (a.id === id ? { ...a, isRead: true } : a));
    return successResponse(res, { markedId: id, success: true });
  };

  // Preferences
  getPreferences = (req, res) => {
    return successResponse(res, this.preferences);
  };

  updatePreferences = (req, res) => {
    this.preferences = {
      ...this.preferences,
      ...req.body,
    };
    return successResponse(res, this.preferences);
  };
}

module.exports = new UserFeaturesController();
