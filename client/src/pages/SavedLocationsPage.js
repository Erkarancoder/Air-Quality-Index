import React, { useState, useEffect, useRef } from 'react';
import { useEnvironmental } from '../context/EnvironmentalContext';
import { Card, Button, Modal, StatusBadge, EmptyState } from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FiPlus, FiMapPin, FiTrash2, FiArrowRight, FiRefreshCw, FiSearch, FiCheck } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { aqiApi } from '../services/api';

export const SavedLocationsPage = () => {
  const navigate = useNavigate();
  const {
    savedLocations,
    addLocation,
    removeLocation,
    setDefaultLocation,
    setSelectedCity,
    refreshSavedLocations,
  } = useEnvironmental();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCity, setNewCity] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Autocomplete suggestion states
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Fetch search suggestions as user types (debounced)
  useEffect(() => {
    if (!newCity.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const results = await aqiApi.searchCities(newCity.trim());
        setSuggestions(results || []);
        setShowDropdown(true);
      } catch (err) {
        setSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [newCity]);

  // Click outside listener for suggestions dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (item) => {
    setNewCity(item.city || item.name);
    setShowDropdown(false);
    setErrorMsg('');
  };

  const handleAddSubmit = async (e) => {
    if (e) e.preventDefault();
    const cityToAdd = newCity.trim();
    if (!cityToAdd) {
      setErrorMsg('Please enter or select a city name.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const res = await addLocation(cityToAdd);
      if (!res.success) {
        setErrorMsg(res.message);
      } else {
        setNewCity('');
        setSuggestions([]);
        setShowDropdown(false);
        setShowAddModal(false);
      }
    } catch (err) {
      setErrorMsg('Failed to fetch real-time air quality data. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await refreshSavedLocations();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSwitchCity = (city) => {
    setSelectedCity(city);
    navigate('/dashboard');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Saved Locations', to: '/locations' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="text-title-1">Saved Monitoring Locations</h2>
          <p className="text-body" style={{ marginTop: 2 }}>
            Manage bookmarked cities with verified real-time atmospheric telemetry and select your primary default location.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<FiRefreshCw className={isRefreshing ? 'spin-icon' : ''} />}
            onClick={handleRefreshAll}
            disabled={isRefreshing}
            title="Refresh real-time AQI across all saved locations"
          >
            {isRefreshing ? 'Refreshing AQI...' : 'Refresh Live Data'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            iconLeft={<FiPlus />}
            onClick={() => {
              setNewCity('');
              setErrorMsg('');
              setSuggestions([]);
              setShowAddModal(true);
            }}
          >
            Add Location
          </Button>
        </div>
      </div>

      {/* Location Cards Grid */}
      {savedLocations.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FiMapPin />}
            title="No Saved Locations"
            description="Bookmark your home, workplace, or hometown to monitor live atmospheric conditions at a glance."
            actionLabel="Add Your First Location"
            onAction={() => setShowAddModal(true)}
          />
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {savedLocations.map((loc) => (
            <div
              key={loc.id}
              className="app-card app-card-hover"
              style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-primary-subtle)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <FiMapPin size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{loc.city}</h3>
                    <span className="text-caption" style={{ color: 'var(--color-text-muted)' }}>
                      {loc.country || 'India'}
                    </span>
                  </div>
                </div>

                {loc.isDefault ? (
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'var(--aqi-good-bg)',
                      color: 'var(--aqi-good-text)',
                      fontSize: 11,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <FiCheck size={11} /> Default
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDefaultLocation(loc.city)}
                    className="btn btn-ghost btn-sm"
                    title="Set as primary default"
                    style={{ padding: '2px 8px', fontSize: 11 }}
                  >
                    Set Default
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <div>
                  <span className="text-caption">Latest Observed AQI</span>
                  <div className="font-mono" style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.1 }}>
                    {loc.aqi}
                  </div>
                </div>
                <StatusBadge status={loc.statusKey} label={loc.category} />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  borderTop: '1px solid var(--color-border-subtle)',
                }}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  iconRight={<FiArrowRight />}
                  onClick={() => handleSwitchCity(loc.city)}
                >
                  View in Dashboard
                </Button>

                {!loc.isDefault && (
                  <button
                    type="button"
                    onClick={() => removeLocation(loc.city)}
                    className="icon-btn"
                    title="Remove location bookmark"
                    aria-label="Remove location"
                  >
                    <FiTrash2 size={16} color="var(--color-danger)" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Location Modal with Google Maps-like Autocomplete Suggestions */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          if (!isSubmitting) {
            setShowAddModal(false);
            setErrorMsg('');
            setSuggestions([]);
          }
        }}
        title="Add Monitoring Location"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={isSubmitting}
              onClick={() => {
                setShowAddModal(false);
                setErrorMsg('');
                setSuggestions([]);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting || !newCity.trim()}
              onClick={handleAddSubmit}
            >
              {isSubmitting ? 'Fetching Real-Time AQI...' : 'Add Location'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-main)', marginBottom: 6, display: 'block' }}>
              Search City Name
            </label>
            <div style={{ position: 'relative' }}>
              <input
                ref={inputRef}
                type="text"
                className="input-field"
                placeholder="Type city (e.g. Pune, Lucknow, Gorakhpur, Mumbai)..."
                value={newCity}
                onChange={(e) => {
                  setNewCity(e.target.value);
                  setErrorMsg('');
                }}
                onFocus={() => {
                  if (suggestions.length > 0) setShowDropdown(true);
                }}
                autoFocus
                disabled={isSubmitting}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 36px',
                  borderRadius: 'var(--radius-md)',
                  border: errorMsg ? '1px solid var(--color-danger)' : '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-main)',
                  fontSize: 14,
                }}
              />
              <FiSearch
                size={16}
                color="var(--color-text-muted)"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              {loadingSuggestions && (
                <div
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: 11,
                    color: 'var(--color-primary)',
                  }}
                >
                  Searching...
                </div>
              )}
            </div>

            {/* Suggestions Dropdown (Google Maps style) */}
            {showDropdown && suggestions.length > 0 && (
              <div
                ref={dropdownRef}
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 4,
                  backgroundColor: 'var(--color-bg-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 100,
                  maxHeight: 220,
                  overflowY: 'auto',
                }}
              >
                {suggestions.map((item, idx) => (
                  <div
                    key={`${item.city}-${idx}`}
                    onClick={() => handleSelectSuggestion(item)}
                    style={{
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      borderBottom: idx < suggestions.length - 1 ? '1px solid var(--color-border-subtle)' : 'none',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary-subtle)',
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <FiMapPin size={14} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-main)' }}>
                        {item.city || item.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {[item.state, item.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)', backgroundColor: 'var(--color-bg-subtle)', padding: '2px 6px', borderRadius: 4 }}>
                      Select
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorMsg && (
            <div style={{ color: 'var(--color-danger)', fontSize: 13, marginTop: -4 }}>
              {errorMsg}
            </div>
          )}

          {isSubmitting && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-primary)', fontSize: 13 }}>
              <FiRefreshCw className="spin-icon" size={14} />
              <span>Querying Open-Meteo satellite & station grid for live telemetry...</span>
            </div>
          )}

          <div style={{ backgroundColor: 'var(--color-bg-subtle)', padding: 12, borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--color-text-muted)' }}>
            💡 <strong>Zero Fake Data</strong>: Every added location is verified and immediately retrieves current PM2.5, PM10, and AQI from live atmospheric telemetry.
          </div>
        </form>
      </Modal>
    </div>
  );
};
