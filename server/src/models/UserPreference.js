const mongoose = require('mongoose');

const UserPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system',
    },
    units: {
      temperature: { type: String, enum: ['C', 'F'], default: 'C' },
      windSpeed: { type: String, enum: ['km/h', 'm/s'], default: 'km/h' },
      pollutant: { type: String, enum: ['µg/m³', 'ppm'], default: 'µg/m³' },
    },
    notifications: {
      emailAlerts: { type: Boolean, default: false },
      inAppAlerts: { type: Boolean, default: true },
      aqiThreshold: { type: Number, default: 150, min: 0, max: 500 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserPreference', UserPreferenceSchema);
