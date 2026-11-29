import React from 'react';

export const Tabs = ({
  tabs = [], // [{ id: 'overview', label: 'Overview', badge?: 3 }]
  activeTab,
  onTabChange,
  className = '',
}) => {
  return (
    <div className={`tabs-container ${className}`} role="tablist">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            className={`tab-btn ${isActive ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
            {tab.badge !== undefined && (
              <span
                style={{
                  marginLeft: 6,
                  padding: '1px 6px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '11px',
                  background: isActive ? 'var(--color-primary-subtle)' : 'var(--color-bg-subtle)',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                }}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
