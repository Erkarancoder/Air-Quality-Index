import React from 'react';
import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi';

export const MetricCard = ({
  title,
  subtitle = 'Daily Avg.',
  value,
  sublabel = 'PM2.5',
  trend,         // e.g. "+32%", "-45%", "0%"
  trendDirection = 'neutral', // 'up' | 'down' | 'neutral'
  status = 'good', // 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous'
  statusIcon,     // custom emoji or icon (e.g. '😊', '😐', '😷')
  onClick,
  className = '',
}) => {
  // Map AQI status to default face icon if not explicitly provided (matching Image 4 reference)
  const defaultStatusFaces = {
    good: { icon: '😊', bg: 'var(--aqi-good-bg)', color: 'var(--aqi-good)' },
    moderate: { icon: '🙂', bg: 'var(--aqi-moderate-bg)', color: 'var(--aqi-moderate)' },
    sensitive: { icon: '😐', bg: 'var(--aqi-sensitive-bg)', color: 'var(--aqi-sensitive)' },
    unhealthy: { icon: '😷', bg: 'var(--aqi-unhealthy-bg)', color: 'var(--aqi-unhealthy)' },
    'very-unhealthy': { icon: '🤢', bg: 'var(--aqi-very-unhealthy-bg)', color: 'var(--aqi-very-unhealthy)' },
    hazardous: { icon: '☠️', bg: 'var(--aqi-hazardous-bg)', color: 'var(--aqi-hazardous)' },
  };

  const statusConfig = defaultStatusFaces[status] || defaultStatusFaces.good;

  return (
    <div
      className={`metric-card ${onClick ? 'app-card-hover' : ''} ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="metric-card-top">
        <div className="metric-card-title-group">
          <span className="metric-card-title">{title}</span>
          <span className="metric-card-subtitle">{subtitle}</span>
        </div>
        {trend && (
          <span className={`metric-trend-badge metric-trend-${trendDirection}`}>
            {trendDirection === 'up' && <FiTrendingUp size={12} />}
            {trendDirection === 'down' && <FiTrendingDown size={12} />}
            {trendDirection === 'neutral' && <FiMinus size={12} />}
            <span>{trend}</span>
          </span>
        )}
      </div>

      <div className="metric-card-bottom">
        <div className="metric-value-group">
          <span className="metric-sublabel">{sublabel}</span>
          <span className="metric-value">{value}</span>
        </div>

        <div
          className="metric-status-face"
          style={{
            backgroundColor: statusConfig.bg,
            border: `1.5px solid ${statusConfig.color}`,
          }}
          title={`AQI Status: ${status}`}
        >
          {statusIcon || statusConfig.icon}
        </div>
      </div>
    </div>
  );
};
