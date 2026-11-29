import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useEnvironmental } from '../context/EnvironmentalContext';
import { Card, Button, Select } from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FiSave, FiMoon, FiSun, FiCheck } from 'react-icons/fi';

export const SettingsPage = () => {
  const { theme, setTheme } = useTheme();
  const { selectedCity, setDefaultLocation } = useEnvironmental();

  const [tempUnit, setTempUnit] = useState('C');
  const [windUnit, setWindUnit] = useState('kmh');
  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Settings', to: '/settings' }]} />

      <div>
        <h2 className="text-title-1">Application Preferences & Settings</h2>
        <p className="text-body" style={{ marginTop: 2 }}>
          Customize interface appearance, physical measurement units, and monitoring defaults.
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Appearance & Theme Card */}
        <Card title="Interface Theme" subtitle="Choose light or dark visual mode">
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { id: 'light', label: 'Light Mode', icon: <FiSun size={18} /> },
              { id: 'dark', label: 'Dark Mode', icon: <FiMoon size={18} /> },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${theme === t.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  backgroundColor: theme === t.id ? 'var(--color-primary-subtle)' : 'var(--color-bg-surface)',
                  color: theme === t.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                  transition: 'all var(--transition-fast)',
                }}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Physical Measurement Units */}
        <Card title="Measurement Units" subtitle="Configure unit preferences for meteorological and atmospheric metrics">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <Select
              label="Temperature Scale"
              value={tempUnit}
              onChange={(e) => setTempUnit(e.target.value)}
              options={[
                { value: 'C', label: 'Celsius (°C)' },
                { value: 'F', label: 'Fahrenheit (°F)' },
              ]}
            />

            <Select
              label="Wind Speed Metric"
              value={windUnit}
              onChange={(e) => setWindUnit(e.target.value)}
              options={[
                { value: 'kmh', label: 'Kilometers per Hour (km/h)' },
                { value: 'ms', label: 'Meters per Second (m/s)' },
              ]}
            />
          </div>
        </Card>

        {/* Default Monitoring Hub */}
        <Card title="Default Location" subtitle="The primary city loaded upon opening the platform">
          <Select
            label="Default City"
            value={selectedCity}
            onChange={(e) => setDefaultLocation(e.target.value)}
            options={[
              { value: 'Delhi', label: 'Delhi (India)' },
              { value: 'Mumbai', label: 'Mumbai (India)' },
              { value: 'Nairobi', label: 'Nairobi (Kenya)' },
              { value: 'Kampala', label: 'Kampala (Uganda)' },
            ]}
          />
        </Card>

        {/* Notification Preferences */}
        <Card title="Notification Preferences" subtitle="Configure in-app health threshold alerts">
          <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={inAppAlerts}
              onChange={(e) => setInAppAlerts(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--color-primary)' }}
            />
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Enable In-App Telemetry Alerts</div>
              <span className="text-caption">
                Display immediate warnings when particulate matter spikes above hazardous boundaries.
              </span>
            </div>
          </label>
        </Card>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="submit" variant="primary" iconLeft={<FiSave />}>
            Save All Preferences
          </Button>

          {savedSuccess && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-success)', fontSize: 13, fontWeight: 600 }}>
              <FiCheck /> Preferences saved successfully!
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
