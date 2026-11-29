import React from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

export const Breadcrumbs = ({ items = [] }) => {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: 16 }}>
      <ol style={{ display: 'flex', alignItems: 'center', gap: 6, listStyle: 'none' }}>
        <li>
          <Link
            to="/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              color: 'var(--color-text-muted)',
              fontSize: 13,
            }}
          >
            <FiHome size={14} />
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <React.Fragment key={item.label}>
              <li style={{ color: 'var(--color-border-strong)', display: 'flex' }}>
                <FiChevronRight size={12} />
              </li>
              <li>
                {isLast ? (
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    style={{
                      fontSize: 13,
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
