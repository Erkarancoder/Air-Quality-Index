const mongoose = require('mongoose');

const WeatherRecordSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, 'City name is required'],
      trim: true,
      index: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },
    temperature: {
      type: Number,
      required: [true, 'Temperature is required'],
    },
    temperatureUnit: {
      type: String,
      default: '°C',
    },
    humidity: {
      type: Number,
      required: [true, 'Relative humidity percentage is required'],
      min: 0,
      max: 100,
    },
    pressure: {
      type: Number,
      default: null,
    },
    windSpeed: {
      type: Number,
      required: [true, 'Wind speed is required'],
      min: 0,
    },
    windDirection: {
      type: String,
      required: [true, 'Wind direction cardinal is required'],
    },
    windDegrees: {
      type: Number,
      default: null,
    },
    condition: {
      type: String,
      default: 'Clear',
    },
    stagnationIndex: {
      type: String,
      enum: ['Minimal', 'Low', 'Moderate', 'High', 'Critical'],
      default: 'Moderate',
    },
    source: {
      type: String,
      default: 'Open-Meteo',
    },
    observedAt: {
      type: Date,
      required: [true, 'Meteorological observation timestamp is required'],
      index: true,
    },
    retrievedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

WeatherRecordSchema.index({ city: 1, observedAt: -1 });

module.exports = mongoose.model('WeatherRecord', WeatherRecordSchema);
