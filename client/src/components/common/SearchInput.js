import React from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

export const SearchInput = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search cities, stations...',
  className = '',
  shortcut = '⌘K',
  ...props
}) => {
  return (
    <div className={`input-container ${className}`} style={{ minWidth: 220 }}>
      <span className="input-icon" style={{ marginRight: 8 }}>
        <FiSearch />
      </span>
      <input
        type="text"
        className="input-field"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        {...props}
      />
      {value && onClear ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'var(--color-text-muted)' }}
        >
          <FiX size={14} />
        </button>
      ) : shortcut ? (
        <kbd
          style={{
            fontSize: '10px',
            fontFamily: 'var(--font-family-mono)',
            padding: '2px 5px',
            borderRadius: '4px',
            background: 'var(--color-bg-subtle)',
            color: 'var(--color-text-muted)',
            border: '1px solid var(--color-border)',
          }}
        >
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
};
