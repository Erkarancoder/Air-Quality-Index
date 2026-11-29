import React from 'react';
import { FiInbox } from 'react-icons/fi';
import { Button } from './Button';

export const EmptyState = ({
  icon = <FiInbox />,
  title = 'No data available',
  description = 'There are no active records for the selected criteria.',
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div className={`state-box ${className}`}>
      <div className="state-icon">{icon}</div>
      <h4 className="state-title">{title}</h4>
      {description && <p className="state-desc">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} style={{ marginTop: 8 }}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
