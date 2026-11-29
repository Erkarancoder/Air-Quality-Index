import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FiMenu,
  FiBell,
  FiCalendar,
  FiRefreshCw,
  FiSliders,
  FiMapPin,
  FiMic,
  FiSearch,
  FiX,
} from 'react-icons/fi';
import { BsStars } from 'react-icons/bs';
import { IconButton } from '../common/IconButton';
import { useEnvironmental } from '../../context/EnvironmentalContext';
import { GeminiVoiceModal } from './GeminiVoiceModal';
import { LocationSelectorModal } from './LocationSelectorModal';
import { aqiApi } from '../../services/api';

export const Header = ({ onOpenMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    selectedCity,
    setSelectedCity,
    currentData,
    savedLocations,
    unreadAlertsCount,
    refreshData,
  } = useEnvironmental();

  const [searchVal, setSearchVal] = useState('');
  const [dateRange] = useState('Last 7 days');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showGeminiModal, setShowGeminiModal] = useState(false);

  // Search Autocomplete state
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef(null);

  // Friendly title mapping based on route
  const pageTitles = {
    '/': 'Urban Air Quality',
    '/dashboard': 'Dashboard Overview',
    '/live': 'Live Air Quality & Stations',
    '/map': 'Interactive Air Quality Map',
    '/analytics': 'Analytics & Historical Trends',
    '/assistant': 'AI Environmental Assistant',
    '/predictions': 'ML AQI Predictions',
    '/alerts': 'Alerts & Health Notifications',
    '/locations': 'Saved Monitoring Locations',
    '/settings': 'Application Preferences',
    '/design-system': 'UI/UX Design Tokens & System',
  };

  const currentTitle = pageTitles[location.pathname] || 'Urban Air Quality';

  // Debounced search suggestions for header input
  useEffect(() => {
    if (!searchVal.trim()) {
      setSearchSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const results = await aqiApi.searchCities(searchVal.trim());
        setSearchSuggestions(results || []);
        setShowDropdown(true);
      } catch (err) {
        setSearchSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchVal]);

  // Click outside listener for search suggestions
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = (city) => {
    setSelectedCity(city);
    setSearchVal('');
    setShowDropdown(false);
    navigate('/dashboard');
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchVal.trim()) {
      handleSelectCity(searchVal.trim());
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <IconButton
            icon={<FiMenu size={20} />}
            ariaLabel="Open navigation menu"
            onClick={onOpenMobile}
            className="mobile-only-btn"
            style={{ display: 'none' }}
          />
          <h1 className="header-title" style={{ margin: 0 }}>{currentTitle}</h1>

          {/* Active Monitoring Location Selector Badge */}
          <button
            type="button"
            className="header-location-pill"
            onClick={() => setShowLocationModal(true)}
            title="Active Location: Click to switch city"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary-subtle)',
              border: '1px solid rgba(30, 90, 246, 0.25)',
              color: 'var(--color-primary)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
              transition: 'all 0.15s ease',
            }}
          >
            <FiMapPin size={15} color="var(--color-primary)" />
            <span>
              {selectedCity}
              {currentData?.location?.country ? `, ${currentData.location.country}` : ', India'}
            </span>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: '#10B981',
                boxShadow: '0 0 6px #10B981',
                display: 'inline-block',
              }}
              title="Real-Time Telemetry Live"
            />
          </button>
        </div>

        <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Quick Search with Autocomplete Dropdown */}
          <div ref={searchContainerRef} style={{ position: 'relative', minWidth: 240 }}>
            <div className="input-container" style={{ width: '100%' }}>
              <span className="input-icon" style={{ marginRight: 8 }}>
                <FiSearch />
              </span>
              <input
                type="text"
                className="input-field"
                placeholder="Search city (e.g. Pune, Lucknow)..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => {
                  if (searchSuggestions.length > 0) setShowDropdown(true);
                }}
              />
              {searchVal ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchVal('');
                    setShowDropdown(false);
                  }}
                  aria-label="Clear search"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'var(--color-text-muted)' }}
                >
                  <FiX size={14} />
                </button>
              ) : (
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
                  ↵
                </kbd>
              )}
            </div>

            {/* Google Maps-style Autocomplete Dropdown */}
            {showDropdown && searchSuggestions.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 6,
                  backgroundColor: 'var(--color-bg-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 200,
                  maxHeight: 250,
                  overflowY: 'auto',
                }}
              >
                {searchSuggestions.map((item, idx) => (
                  <div
                    key={`${item.city}-${idx}`}
                    onClick={() => handleSelectCity(item.city || item.name)}
                    style={{
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      borderBottom: idx < searchSuggestions.length - 1 ? '1px solid var(--color-border-subtle)' : 'none',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary-subtle)',
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <FiMapPin size={13} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-main)' }}>
                        {item.city || item.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                        {[item.state, item.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gemini AI Voice & Assistant Header Button */}
          <button
            type="button"
            onClick={() => setShowGeminiModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #4285F4 0%, #9B51E0 100%)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 12,
              boxShadow: '0 2px 8px rgba(66, 133, 244, 0.35)',
              transition: 'transform 0.15s ease',
            }}
            title="Open Gemini AI Voice Assistant"
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <BsStars size={14} />
            <span>Gemini AI</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                marginLeft: 2,
              }}
            >
              <FiMic size={11} />
            </span>
          </button>

          {/* Date Range Selector Pill */}
          <div
            className="header-date-pill"
            title="Click to refresh telemetry"
            onClick={refreshData}
            style={{ cursor: 'pointer' }}
          >
            <FiCalendar size={14} color="var(--color-primary)" />
            <span>{dateRange}</span>
            <FiRefreshCw size={12} color="var(--color-text-muted)" />
          </div>

          {/* Preferences Action */}
          <IconButton
            icon={<FiSliders size={16} />}
            title="Preferences & Settings"
            ariaLabel="Preferences & settings"
            onClick={() => navigate('/settings')}
            bordered
          />

          {/* Notification Bell */}
          <div style={{ position: 'relative' }}>
            <IconButton
              icon={<FiBell size={17} />}
              title="View Active Alerts"
              ariaLabel="View active alerts"
              onClick={() => navigate('/alerts')}
              bordered
            />
            {unreadAlertsCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-danger)',
                  border: '2px solid var(--color-bg-surface)',
                }}
              />
            )}
          </div>
        </div>
      </header>

      {/* Location Selector Modal */}
      <LocationSelectorModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        selectedCity={selectedCity}
        onSelectCity={(city) => {
          setSelectedCity(city);
          navigate('/dashboard');
        }}
        savedLocations={savedLocations}
      />

      {/* Gemini Voice & Smart Assistant Modal */}
      <GeminiVoiceModal
        isOpen={showGeminiModal}
        onClose={() => setShowGeminiModal(false)}
        defaultCity={selectedCity}
        onSelectCity={(city) => {
          setSelectedCity(city);
          navigate('/dashboard');
        }}
      />
    </>
  );
};
