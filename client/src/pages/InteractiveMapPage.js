import React, { useState, useEffect } from 'react';
import { aqiApi } from '../services/api';
import { useEnvironmental } from '../context/EnvironmentalContext';
import { Card, StatusBadge, Button, SearchInput } from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FiNavigation } from 'react-icons/fi';

export const InteractiveMapPage = () => {
  const { selectedCity } = useEnvironmental();
  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState(null);
  const [, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    const fetchStations = async () => {
      setLoading(true);
      try {
        const res = await aqiApi.getStations(selectedCity);
        setStations(res.data || []);
        if (res.data?.length > 0) {
          setSelectedStation(res.data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, [selectedCity]);

  const filteredStations = stations.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchVal.toLowerCase()) ||
                          s.agency.toLowerCase().includes(searchVal.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || s.statusKey === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleLocateMe = () => {
    setLocating(true);
    setTimeout(() => {
      setLocating(false);
      alert('Location resolved: Centering on Delhi National Capital Region (28.6139° N, 77.2090° E).');
    }, 800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Air Quality Map', to: '/map' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="text-title-1">Interactive Environmental Map</h2>
          <p className="text-body" style={{ marginTop: 2 }}>
            Spatial distribution of ground-level air monitoring telemetry for <strong>{selectedCity}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<FiNavigation />}
            onClick={handleLocateMe}
            loading={locating}
          >
            Locate Me
          </Button>
        </div>
      </div>

      {/* Map Layout: Filters + Interactive Canvas Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: 20, alignItems: 'start' }}>
        {/* Left Column: Station List & Filtering */}
        <Card title="Monitoring Stations" subtitle={`${filteredStations.length} reporting sensors in region`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <SearchInput
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              onClear={() => setSearchVal('')}
              placeholder="Search station name..."
            />

            {/* Filter Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'good', label: 'Good' },
                { id: 'sensitive', label: 'Sensitive' },
                { id: 'unhealthy', label: 'Unhealthy' },
                { id: 'very-unhealthy', label: 'Very Unhealthy' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setCategoryFilter(f.id)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--color-border)',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: categoryFilter === f.id ? 'var(--color-primary)' : 'var(--color-bg-surface)',
                    color: categoryFilter === f.id ? '#FFFFFF' : 'var(--color-text-secondary)',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Station List */}
            <div style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredStations.map((station) => {
                const isSelected = selectedStation?.id === station.id;
                return (
                  <div
                    key={station.id}
                    onClick={() => setSelectedStation(station)}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: isSelected ? 'var(--color-primary-subtle)' : 'var(--color-bg-surface)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        {station.name}
                      </span>
                      <span className="text-caption">Agency: {station.agency} • Updated {station.lastUpdate || 'Live'}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      <span className="font-mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                        {station.aqi}
                      </span>
                      <StatusBadge status={station.statusKey} label={station.statusKey.toUpperCase()} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Right Column: Spatial Map Viewer with Interactive Station Markers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            className="app-card"
            style={{
              height: 480,
              position: 'relative',
              backgroundColor: 'var(--color-bg-subtle)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* SVG Visual Simulated Spatial Map Container */}
            <svg
              width="100%"
              height="100%"
              style={{ background: 'var(--color-bg-surface)' }}
              role="region"
              aria-label={`Spatial air quality monitoring station map for ${selectedCity}`}
            >
              {/* Grid Lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--color-border-subtle)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Station Markers */}
              {filteredStations.map((station, idx) => {
                const x = 120 + (idx % 3) * 160 + (idx * 25);
                const y = 90 + Math.floor(idx / 3) * 130 + (idx * 15);
                const isSelected = selectedStation?.id === station.id;

                const colorMap = {
                  good: '#10B981',
                  moderate: '#F59E0B',
                  sensitive: '#F97316',
                  unhealthy: '#EF4444',
                  'very-unhealthy': '#8B5CF6',
                };
                const color = colorMap[station.statusKey] || '#1E5AF6';

                return (
                  <g
                    key={station.id}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => setSelectedStation(station)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStation(station);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select station ${station.name}: AQI ${station.aqi}, status ${station.statusKey}`}
                    style={{ cursor: 'pointer', outline: 'none' }}
                  >
                    {isSelected && (
                      <circle r="22" fill={color} opacity="0.2" className="animate-pulse" />
                    )}
                    <circle r="12" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
                    <text
                      y="26"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="var(--color-text-primary)"
                    >
                      {station.name.split(',')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Selected Station Floating Inspector Card */}
            {selectedStation && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 20,
                  left: 20,
                  right: 20,
                  maxWidth: 420,
                  background: 'var(--color-bg-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-dropdown)',
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{selectedStation.name}</h4>
                    <span className="text-caption">Agency: {selectedStation.agency}</span>
                  </div>
                  <StatusBadge status={selectedStation.statusKey} label={`AQI ${selectedStation.aqi}`} />
                </div>

                <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                  <div>
                    <span className="text-caption">Dominant</span>
                    <div style={{ fontWeight: 600 }}>{selectedStation.dominant}</div>
                  </div>
                  <div>
                    <span className="text-caption">Latitude</span>
                    <div className="font-mono">{selectedStation.coordinates.lat}° N</div>
                  </div>
                  <div>
                    <span className="text-caption">Longitude</span>
                    <div className="font-mono">{selectedStation.coordinates?.lon ?? selectedStation.coordinates?.lng ?? '77.21'}° E</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
