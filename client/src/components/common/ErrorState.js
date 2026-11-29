import React from 'react';
import { FiAlertCircle } from 'react-icons/fi';
import { Button } from './Button';

export const ErrorState = ({
  title = 'Unable to load data',
  description = 'An error occurred while communicating with the environmental service. Please verify your connection or try again.',
  onRetry,
  className = '',
}) => {
  return (
    <div className={`state-box ${className}`}>
      <div className="state-icon" style={{ color: 'var(--color-danger)' }}>
        <FiAlertCircle />
      </div>
      <h4 className="state-title">{title}</h4>
      {description && <p className="state-desc">{description}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} style={{ marginTop: 8 }}>
          Retry Request
        </Button>
      )}
    </div>
  );
};
