const express = require('express');
const userFeaturesController = require('../controllers/userFeaturesController');
const { addLocationValidation } = require('../validators/locationValidators');
const validateRequest = require('../middleware/validateRequest');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Locations
router.get('/locations', optionalAuth, userFeaturesController.getLocations);
router.post('/locations', optionalAuth, addLocationValidation, validateRequest, userFeaturesController.addLocation);
router.delete('/locations/:city', optionalAuth, userFeaturesController.removeLocation);

// Alerts
router.get('/alerts', optionalAuth, userFeaturesController.getAlerts);
router.patch('/alerts/:id/read', optionalAuth, userFeaturesController.markAlertRead);

// Preferences
router.get('/preferences', optionalAuth, userFeaturesController.getPreferences);
router.put('/preferences', optionalAuth, userFeaturesController.updatePreferences);

module.exports = router;
