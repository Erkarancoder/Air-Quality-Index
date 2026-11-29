import React from 'react';
import { FiChevronDown } from 'react-icons/fi';

export const Select = ({
  label,
  options = [], // [{ value: '1', label: 'Option 1' }]
  value,
  onChange,
  error,
  helperText,
  className = '',
  ...props
}) => {
  return (
    <div className={`input-wrapper ${className}`}>
      {label && <label className="input-label">{label}</label>}
      <div
        className={`input-container ${error ? 'input-error' : ''}`}
        style={{ paddingRight: 8, position: 'relative' }}
      >
        <select
          value={value}
          onChange={onChange}
          className="input-field"
          style={{ appearance: 'none', cursor: 'pointer', paddingRight: 24 }}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span
          style={{
            position: 'absolute',
            right: 10,
            pointerEvents: 'none',
            color: 'var(--color-text-muted)',
            display: 'flex',
          }}
        >
          <FiChevronDown size={14} />
        </span>
      </div>
      {(error || helperText) && (
        <span className={`input-helper ${error ? 'input-helper-error' : ''}`}>
          {error || helperText}
        </span>
      )}
    </div>
  );
};
