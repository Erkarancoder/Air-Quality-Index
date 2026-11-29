import React from 'react';

export const IconButton = ({
  icon,
  ariaLabel,
  title,
  bordered = false,
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <button
      type="button"
      aria-label={ariaLabel || title}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`icon-btn ${bordered ? 'icon-btn-bordered' : ''} ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
};
