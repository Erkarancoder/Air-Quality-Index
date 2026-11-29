const mongoose = require('mongoose');

const ForecastIntervalSchema = new mongoose.Schema(
  {
    targetTime: {
      type: String,
      required: true, // e.g. "In 3 Hours"
    },
    targetTimestamp: {
      type: Date,
      default: null,
    },
    predictedAqi: {
      type: Number,
      required: [true, 'Predicted AQI is required'],
      min: [0, 'Predicted AQI cannot be negative'],
    },
    predictedCategory: {
      type: String,
      required: [true, 'Predicted category is required'],
    },
    statusKey: {
      type: String,
      default: 'moderate',
    },
    lowerBound: {
      type: Number,
      default: null,
    },
    upperBound: {
      type: Number,
      default: null,
    },
    actualAqi: {
      type: Number,
      default: null, // Backfilled by validation cron once actual sensor data arrives
    },
  },
  { _id: false }
);

const PredictionRecordSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, 'Target forecast city is required'],
      trim: true,
      index: true,
    },
    modelVersion: {
      type: String,
      required: [true, 'ML inference model version must be recorded'],
      trim: true,
    },
    generatedAt: {
      type: Date,
      required: [true, 'Inference execution timestamp is required'],
      index: true,
    },
    forecastHorizon: {
      type: String,
      default: '48 Hours',
    },
    confidenceScore: {
      type: Number,
      default: null,
      min: 0,
      max: 1,
    },
    serviceMetadata: {
      isLiveService: { type: Boolean, default: false },
      inferenceEndpoint: { type: String, default: null },
      latencyMs: { type: Number, default: null },
    },
    forecasts: {
      type: [ForecastIntervalSchema],
      validate: [val => val.length > 0, 'At least one forecast interval must be supplied'],
    },
  },
  { timestamps: true }
);

PredictionRecordSchema.index({ city: 1, generatedAt: -1 });

module.exports = mongoose.model('PredictionRecord', PredictionRecordSchema);
