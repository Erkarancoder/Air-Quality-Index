import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiBarChart2,
  FiMap,
  FiActivity,
  FiMessageSquare,
  FiTrendingUp,
  FiBell,
  FiMapPin,
  FiSettings,
  FiChevronDown,
  FiCloud,
  FiMoon,
  FiSun,
} from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import { useEnvironmental } from '../../context/EnvironmentalContext';

export const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const { theme, toggleTheme } = useTheme();
  const { unreadAlertsCount } = useEnvironmental();

  const navigationItems = [
    { section: 'MONITORING', items: [
      { to: '/dashboard', label: 'Dashboard', icon: <FiHome size={17} /> },
      { to: '/live', label: 'Live AQI & Stations', icon: <FiActivity size={17} /> },
      { to: '/map', label: 'Air Quality Map', icon: <FiMap size={17} /> },
      { to: '/analytics', label: 'Analytics', icon: <FiBarChart2 size={17} /> },
    ]},
    { section: 'INTELLIGENCE', items: [
      { to: '/assistant', label: 'AI Assistant', icon: <FiMessageSquare size={17} /> },
      { to: '/predictions', label: 'ML Predictions', icon: <FiTrendingUp size={17} /> },
      { to: '/alerts', label: 'Alerts', icon: <FiBell size={17} />, badge: unreadAlertsCount > 0 ? String(unreadAlertsCount) : null },
      { to: '/locations', label: 'Saved Locations', icon: <FiMapPin size={17} /> },
    ]},
    { section: 'SYSTEM', items: [
      { to: '/settings', label: 'Settings', icon: <FiSettings size={17} /> },
    ]},
  ];

  return (
    <>
      <div
        className={`sidebar-mobile-backdrop ${isMobileOpen ? 'mobile-open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`app-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="sidebar-brand" onClick={onCloseMobile}>
            <div className="sidebar-brand-icon">
              <FiCloud />
            </div>
            <span>UrbanAir</span>
          </NavLink>
        </div>

        {/* Network / Region Selector (Image 4 Reference) */}
        <div className="sidebar-network-picker" title="Switch Monitoring Network">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 'var(--radius-xs)',
                backgroundColor: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 10,
                flexShrink: 0,
              }}
            >
              UA
            </span>
            <span style={{ fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap' }}>
              UrbanAir Network
            </span>
          </div>
          <FiChevronDown size={14} color="var(--color-text-muted)" />
        </div>

        {/* Nav Items */}
        <div className="sidebar-nav-container">
          {navigationItems.map((group) => (
            <div key={group.section} style={{ marginBottom: 12 }}>
              <div className="sidebar-section-title">{group.section}</div>
              <ul className="sidebar-nav-list">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `sidebar-nav-link ${isActive ? 'active' : ''}`
                      }
                      onClick={onCloseMobile}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                      {item.badge && <span className="sidebar-nav-badge">{item.badge}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Status Mini-Widget (Image 8 Reference) */}
        <div className="sidebar-status-widget">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600 }}>
              NETWORK STATUS
            </span>
            <span
              style={{
                display: 'inline-block',
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
              }}
            />
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>
            142 Stations Active
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
            Sensors syncing live
          </div>
        </div>

        {/* Footer with Theme Switcher & Profile Row */}
        <div className="sidebar-footer">
          <div className="sidebar-user-info">
            <div className="sidebar-avatar">UA</div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                Guest User
              </span>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Public Access</span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="icon-btn icon-btn-bordered"
            style={{ width: 30, height: 30 }}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <FiMoon size={14} /> : <FiSun size={14} />}
          </button>
        </div>
      </aside>
    </>
  );
};
