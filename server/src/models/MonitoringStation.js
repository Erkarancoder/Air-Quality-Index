const mongoose = require('mongoose');

const MonitoringStationSchema = new mongoose.Schema(
  {
    stationId: {
      type: String,
      required: [true, 'Unique station identifier is required'],
      unique: true,
      index: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Station display name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Station city is required'],
      trim: true,
      index: true,
    },
    agency: {
      type: String,
      required: [true, 'Operating environmental agency must be specified'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    active: {
      type: Boolean,
      default: true,
    },
    lastAqi: {
      type: Number,
      default: null,
    },
    lastCategory: {
      type: String,
      default: null,
    },
    lastMeasuredAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

MonitoringStationSchema.index({ location: '2dsphere' });
MonitoringStationSchema.index({ city: 1, active: 1 });

module.exports = mongoose.model('MonitoringStation', MonitoringStationSchema);
