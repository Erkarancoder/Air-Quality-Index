const mongoose = require('mongoose');

const PollutantReadingSchema = new mongoose.Schema(
  {
    value: { type: Number, default: null }, // Null represents unmonitored; NEVER coerce to 0.0
    unit: { type: String, default: 'µg/m³' },
    subIndex: { type: Number, default: null },
    status: { type: String, default: null },
  },
  { _id: false }
);

const AQIRecordSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, 'City name is required'],
      trim: true,
      index: true,
    },
    country: {
      type: String,
      default: 'India',
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude] GeoJSON standard
        required: true,
      },
    },
    stationId: {
      type: String,
      default: null,
      index: true,
    },
    stationName: {
      type: String,
      default: null,
    },
    aqi: {
      type: Number,
      required: [true, 'AQI value is required'],
      min: [0, 'AQI cannot be negative'],
    },
    category: {
      type: String,
      enum: [
        'Good',
        'Moderate',
        'Unhealthy for Sensitive Groups',
        'Unhealthy',
        'Very Unhealthy',
        'Hazardous',
      ],
      required: [true, 'AQI category classification is required'],
    },
    dominantPollutant: {
      type: String,
      required: [true, 'Dominant pollutant identifier is required'],
    },
    pollutants: {
      pm25: { type: PollutantReadingSchema, default: () => ({ value: null, unit: 'µg/m³' }) },
      pm10: { type: PollutantReadingSchema, default: () => ({ value: null, unit: 'µg/m³' }) },
      no2:  { type: PollutantReadingSchema, default: () => ({ value: null, unit: 'µg/m³' }) },
      so2:  { type: PollutantReadingSchema, default: () => ({ value: null, unit: 'µg/m³' }) },
      co:   { type: PollutantReadingSchema, default: () => ({ value: null, unit: 'mg/m³' }) },
      o3:   { type: PollutantReadingSchema, default: () => ({ value: null, unit: 'µg/m³' }) },
    },
    source: {
      type: String,
      required: [true, 'Data source provider must be cited'],
    },
    measuredAt: {
      type: Date,
      required: [true, 'Observation timestamp is required'],
      index: true,
    },
    retrievedAt: {
      type: Date,
      default: Date.now,
    },
    isStale: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Compound index for timeseries analytics
AQIRecordSchema.index({ city: 1, measuredAt: -1 });
AQIRecordSchema.index({ stationId: 1, measuredAt: -1 });

// Geospatial index for radius queries
AQIRecordSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('AQIRecord', AQIRecordSchema);
