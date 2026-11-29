const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    city: {
      type: String,
      required: [true, 'Target city for alert is required'],
      trim: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical'],
      required: [true, 'Alert severity level is required'],
    },
    title: {
      type: String,
      required: [true, 'Alert title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Alert advisory body is required'],
    },
    aqiValue: {
      type: Number,
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

AlertSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
AlertSchema.index({ city: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', AlertSchema);
