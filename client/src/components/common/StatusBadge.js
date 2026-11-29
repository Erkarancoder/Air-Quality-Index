import React from 'react';

export const StatusBadge = ({
  status = 'good', // 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous'
  label,
  showDot = true,
  className = '',
}) => {
  const statusLabels = {
    good: 'Good (0-50)',
    moderate: 'Moderate (51-100)',
    sensitive: 'Unhealthy for Sensitive (101-150)',
    unhealthy: 'Unhealthy (151-200)',
    'very-unhealthy': 'Very Unhealthy (201-300)',
    hazardous: 'Hazardous (301+)',
  };

  const statusIcons = {
    good: '😊',
    moderate: '😐',
    sensitive: '😷',
    unhealthy: '⚠️',
    'very-unhealthy': '🛑',
    hazardous: '☣️',
  };

  const displayLabel = label || statusLabels[status] || status;
  const icon = statusIcons[status] || '●';

  return (
    <span
      className={`status-badge status-${status} ${className}`}
      role="status"
      aria-label={`Air Quality Status: ${displayLabel}`}
    >
      <span aria-hidden="true" style={{ marginRight: 4 }}>{icon}</span>
      <span>{displayLabel}</span>
    </span>
  );
};
