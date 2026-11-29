import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, StatusBadge } from '../components/common';
import {
  FiArrowRight,
  FiActivity,
  FiMap,
  FiBarChart2,
  FiMessageSquare,
  FiTrendingUp,
  FiShield,
  FiCloud,
  } from 'react-icons/fi';

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 64, padding: '20px 0 60px' }}>
      {/* Hero Section */}
      <section
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 24,
          maxWidth: 820,
          margin: '0 auto',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 'var(--radius-full)', background: 'var(--color-primary-subtle)', border: '1px solid var(--color-primary-border)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-primary)' }}>
            Live Urban Environmental Telemetry Platform
          </span>
        </div>

        <h1 className="text-display" style={{ fontSize: '2.75rem', lineHeight: 1.15 }}>
          Actionable Air Quality Intelligence for Modern Cities
        </h1>

        <p className="text-body" style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
          Understand ambient pollution risks with real-time sensor metrics, hyper-local spatial mapping, comparative historical analytics, context-grounded AI guidance, and 48-hour machine learning forecasts.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button
            variant="primary"
            size="lg"
            iconRight={<FiArrowRight />}
            onClick={() => navigate('/dashboard')}
          >
            Explore Live Dashboard
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/map')}
          >
            View Sensor Map
          </Button>
        </div>

        {/* Live Benchmark Pill Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginTop: 16,
          }}
        >
          <span className="text-caption">Live Telemetry:</span>
          <StatusBadge status="very-unhealthy" label="Delhi AQI 284" />
          <StatusBadge status="sensitive" label="Mumbai AQI 142" />
          <StatusBadge status="good" label="Nairobi AQI 38" />
          <StatusBadge status="unhealthy" label="Kampala AQI 152" />
        </div>
      </section>

      {/* Feature Capabilities Grid */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
          <h2 className="text-title-1">Comprehensive Atmospheric Intelligence</h2>
          <p className="text-body" style={{ marginTop: 6 }}>
            Every interaction designed to bridge obscure physical sensor data into actionable human decisions.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {[
            {
              icon: <FiActivity color="var(--color-primary)" size={24} />,
              title: 'Live Pollutant Telemetry',
              desc: 'Continuous tracking of PM2.5, PM10, NO2, SO2, CO, and O3 with standardized EPA and WHO thresholds.',
            },
            {
              icon: <FiMap color="#0EA5E9" size={24} />,
              title: 'Interactive Station Map',
              desc: 'Explore ground-level monitoring stations, spatial plume boundaries, and geographic hotspots.',
            },
            {
              icon: <FiBarChart2 color="#8B5CF6" size={24} />,
              title: 'Multi-Interval Analytics',
              desc: 'Daily, weekly, and monthly trends with multi-city comparisons and structured CSV data exports.',
            },
            {
              icon: <FiMessageSquare color="#10B981" size={24} />,
              title: 'Conversational AI Advisor',
              desc: 'Natural language environmental assistant grounded in real-time local atmospheric context.',
            },
            {
              icon: <FiTrendingUp color="#F59E0B" size={24} />,
              title: 'ML Future Projections',
              desc: '48-hour predictive trajectory curves with 90% confidence bands from a dedicated ML microservice.',
            },
            {
              icon: <FiShield color="#EF4444" size={24} />,
              title: 'Health Threshold Alerts',
              desc: 'Configurable proactive notifications warning when particulate density crosses hazardous boundaries.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="app-card app-card-hover"
              style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{f.title}</h3>
              <p className="text-body" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section
        style={{
          padding: 36,
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 500, margin: '0 auto' }}>
          <h2 className="text-title-2">How UrbanAir Operates</h2>
          <p className="text-body" style={{ marginTop: 4 }}>
            Zero fabricated data. Enterprise pipeline from sensor to screen.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
          {[
            { step: '01', title: 'Sensory Ingestion', desc: 'Direct API consumption of open regulatory stations (CPCB, EPA, AirQo) and meteorological models.' },
            { step: '02', title: 'Data Normalization', desc: 'Unit conversion, US-EPA sub-indexing, missing field preservation, and 15-minute server-side caching.' },
            { step: '03', title: 'Intelligence Delivery', desc: 'Spatial visual mapping, interactive time-series, context-aware LLM advice, and decoupled ML predictions.' },
          ].map((s) => (
            <div key={s.step} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="font-mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-primary)' }}>
                {s.step}
              </span>
              <h4 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{s.title}</h4>
              <p className="text-body" style={{ fontSize: 13, margin: 0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: 32,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          fontSize: 13,
          color: 'var(--color-text-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="sidebar-brand-icon" style={{ width: 24, height: 24, fontSize: 14 }}>
            <FiCloud />
          </div>
          <strong>Urban Air Quality Assistant</strong>
          <span>• Built on MERN Stack</span>
        </div>

        <div>
          Data Sources: Open-Meteo • CPCB • AirQo Network • WHO Guidelines
        </div>
      </footer>
    </div>
  );
};
