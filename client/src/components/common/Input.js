import React from 'react';

export const Input = ({
  label,
  helperText,
  error,
  iconLeft,
  iconRight,
  id,
  className = '',
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`input-wrapper ${className}`}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>
      )}
      <div className={`input-container ${error ? 'input-error' : ''}`}>
        {iconLeft && <span className="input-icon" style={{ marginRight: 8 }}>{iconLeft}</span>}
        <input id={inputId} className="input-field" {...props} />
        {iconRight && <span className="input-icon" style={{ marginLeft: 8 }}>{iconRight}</span>}
      </div>
      {(error || helperText) && (
        <span className={`input-helper ${error ? 'input-helper-error' : ''}`}>
          {error || helperText}
        </span>
      )}
    </div>
  );
};
