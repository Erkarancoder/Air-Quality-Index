import React from 'react';
import { Skeleton } from './Skeleton';

export const LoadingState = ({ message = 'Fetching environmental data...' }) => {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 300 }}>
        <Skeleton height="20px" width="70%" />
        <Skeleton height="14px" width="100%" />
        <Skeleton height="14px" width="85%" />
      </div>
      <span className="text-caption" style={{ marginTop: 12 }}>
        {message}
      </span>
    </div>
  );
};
