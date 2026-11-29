import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, StatusBadge } from '../common';
import { FiMapPin, FiSearch, FiCheck, FiArrowRight } from 'react-icons/fi';
import { aqiApi } from '../../services/api';
import { useNavigate } from 'react-router-dom';

export const LocationSelectorModal = ({
  isOpen,
  onClose,
  selectedCity,
  onSelectCity,
  savedLocations = [],
}) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const popularCities = [
    { city: 'Delhi', state: 'Delhi', country: 'India' },
    { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    { city: 'Pune', state: 'Maharashtra', country: 'India' },
    { city: 'Lucknow', state: 'Uttar Pradesh', country: 'India' },
    { city: 'Gorakhpur', state: 'Uttar Pradesh', country: 'India' },
    { city: 'Kanpur', state: 'Uttar Pradesh', country: 'India' },
    { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    { city: 'Kolkata', state: 'West Bengal', country: 'India' },
    { city: 'Jaipur', state: 'Rajasthan', country: 'India' },
  ];

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await aqiApi.searchCities(searchQuery.trim());
        setSuggestions(results || []);
      } catch (err) {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelect = (cityName) => {
    onSelectCity(cityName);
    onClose();
    navigate('/dashboard');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiMapPin color="var(--color-primary)" size={18} />
          <span>Select Active Monitoring Location</span>
        </div>
      }
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Search Input */}
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            className="input-field"
            placeholder="Search city across India or worldwide (e.g. Pune, Lucknow)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
            style={{
              width: '100%',
              padding: '10px 14px 10px 36px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-surface)',
              fontSize: 14,
            }}
          />
          <FiSearch
            size={16}
            color="var(--color-text-muted)"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          {loading && (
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

        {/* Dynamic Search Results */}
        {searchQuery.trim() && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)' }}>
              Search Results
            </span>
            {suggestions.length === 0 && !loading ? (
              <div style={{ fontSize: 13, color: 'var(--color-text-muted)', padding: '12px 0' }}>
                No matching cities found. Try checking your spelling.
              </div>
            ) : (
              <div style={{ maxHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {suggestions.map((item, idx) => (
                  <div
                    key={`${item.city}-${idx}`}
                    onClick={() => handleSelect(item.city || item.name)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor:
                        selectedCity.toLowerCase() === (item.city || item.name).toLowerCase()
                          ? 'var(--color-primary-subtle)'
                          : 'var(--color-bg-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FiMapPin size={14} color="var(--color-primary)" />
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{item.city || item.name}</span>
                      <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {[item.state, item.country].filter(Boolean).join(', ')}
                      </span>
                    </div>
                    {selectedCity.toLowerCase() === (item.city || item.name).toLowerCase() ? (
                      <span style={{ fontSize: 11, color: 'var(--color-primary)', fontWeight: 600 }}>Active</span>
                    ) : (
                      <FiArrowRight size={13} color="var(--color-text-muted)" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Saved Locations Quick Pick */}
        {savedLocations.length > 0 && !searchQuery.trim() && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)' }}>
              Saved Locations
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
              {savedLocations.map((loc) => {
                const isActive = selectedCity.toLowerCase() === loc.city.toLowerCase();
                return (
                  <button
                    key={loc.id || loc.city}
                    type="button"
                    onClick={() => handleSelect(loc.city)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: isActive ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                      backgroundColor: isActive ? 'var(--color-primary-subtle)' : 'var(--color-bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {loc.city}
                      </span>
                      {isActive && <FiCheck size={14} color="var(--color-primary)" />}
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                      AQI {loc.aqi} • {loc.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Popular Cities Grid */}
        {!searchQuery.trim() && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)' }}>
              Popular Indian Cities
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {popularCities.map((item) => {
                const isActive = selectedCity.toLowerCase() === item.city.toLowerCase();
                return (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => handleSelect(item.city)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 'var(--radius-full)',
                      border: isActive ? '1px solid var(--color-primary)' : '1px solid var(--color-border-subtle)',
                      backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-bg-subtle)',
                      color: isActive ? '#fff' : 'var(--color-text-main)',
                      fontSize: 12,
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <FiMapPin size={11} /> {item.city}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
