import React from 'react';

export const Tooltip = ({ children, content, position = 'top' }) => {
  return (
    <span className="tooltip-container">
      {children}
      {content && <span className="tooltip-box">{content}</span>}
    </span>
  );
};
