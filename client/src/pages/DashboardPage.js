import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useEnvironmental } from '../context/EnvironmentalContext';
import {
  MetricCard,
  Card,
  StatusBadge,
  Button,
  LoadingState,
  ErrorState,
} from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import {
  FiWind,
  FiDroplet,
  FiCompass,
  FiThermometer,
  FiArrowRight,
  FiShield,
  FiCheckCircle,
} from 'react-icons/fi';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { currentData, loading, error, refreshData, selectedCity, setSelectedCity } = useEnvironmental();
  

  if (loading && !currentData) {
    return <LoadingState message="Fetching live environmental readings..." />;
  }

  if (error && !currentData) {
    return <ErrorState title="Telemetry Error" description={error} onRetry={refreshData} />;
  }

  const d = currentData || {};
  const pollutants = d.pollutants || {};
  const weather = d.weather || {};
  const healthAdvice = d.healthAdvice || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }]} />

      {/* Development Fixture Alert Banner */}
      {d.meta?.isFixture && (
        <div
          style={{
            padding: '10px 16px',
            backgroundColor: 'var(--color-bg-subtle)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                padding: '2px 6px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                fontWeight: 700,
                fontSize: '10px',
              }}
            >
              DEV PREVIEW
            </span>
            <span style={{ color: 'var(--color-text-secondary)' }}>
              Source: {d.meta?.source || 'Verified Monitoring Gateway'} (Live API proxy active in Phase 5)
            </span>
          </div>
          <span className="font-mono" style={{ color: 'var(--color-text-muted)' }}>
            Updated: {new Date(d.meta?.measuredAt || Date.now()).toLocaleTimeString()}
          </span>
        </div>
      )}

      {/* Top Banner: Selected City AQI Hero Card */}
      <div
        className="app-card"
        style={{
          padding: 24,
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="text-title-1">{d.city || selectedCity}</h2>
            <StatusBadge status={d.statusKey || 'good'} label={d.category} />
          </div>
          <p className="text-body" style={{ margin: 0 }}>
            Station: <strong>{d.stationName || 'Regional Telemetry Station'}</strong> • Dominant Pollutant:{' '}
            <strong style={{ color: 'var(--color-primary)' }}>{d.dominantPollutant || 'PM2.5'}</strong>
          </p>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 4 }}>
            <span style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1, color: 'var(--color-text-primary)' }}>
              {d.aqi || 284}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-muted)' }}>US-EPA AQI</span>
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                {d.category === 'Good' ? 'Safe to breathe' : 'Advisory in effect'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Health Advice Box */}
        <div
          style={{
            padding: 16,
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-bg-subtle)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-primary)', fontWeight: 600, fontSize: 13 }}>
            <FiShield color="var(--color-primary)" />
            <span>Health Guidance</span>
          </div>
          <p className="text-body" style={{ fontSize: 13, margin: 0 }}>
            {healthAdvice.general || 'Air quality is within normal parameters. Outdoor activities can proceed normally.'}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--color-text-muted)' }}>
            <FiCheckCircle size={14} color="var(--color-success)" />
            <span>Mask: {healthAdvice.mask || 'None required'}</span>
          </div>
        </div>
      </div>

      {/* 4 Multi-City Metric Cards (Exact Image 4 Reference Style) */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h3 className="text-title-2">Benchmark Monitoring Stations</h3>
          <span className="text-caption">Comparing major hubs</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <MetricCard
            title="Delhi (Anand Vihar)"
            subtitle="Daily Avg."
            value="284.0"
            sublabel="PM2.5 (µg/m³)"
            trend="+18%"
            trendDirection="up"
            status="very-unhealthy"
            statusIcon="🤢"
            onClick={() => setSelectedCity('Delhi')}
          />
          <MetricCard
            title="Mumbai (BKC)"
            subtitle="Daily Avg."
            value="142.0"
            sublabel="PM2.5 (µg/m³)"
            trend="-8%"
            trendDirection="down"
            status="sensitive"
            statusIcon="😐"
            onClick={() => setSelectedCity('Mumbai')}
          />
          <MetricCard
            title="Nairobi (Central)"
            subtitle="Daily Avg."
            value="38.0"
            sublabel="PM2.5 (µg/m³)"
            trend="-32%"
            trendDirection="down"
            status="good"
            statusIcon="😊"
            onClick={() => setSelectedCity('Nairobi')}
          />
          <MetricCard
            title="Kampala (City)"
            subtitle="Daily Avg."
            value="152.4"
            sublabel="PM2.5 (µg/m³)"
            trend="+12%"
            trendDirection="up"
            status="unhealthy"
            statusIcon="😷"
          />
        </div>
      </div>

      {/* 2-Column Section: Pollutant Breakdown & Weather Context */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {/* Granular Pollutants Card */}
        <Card
          title="Criteria Pollutants"
          subtitle="Real measurements with physical units and sub-indexes"
          action={
            <Button variant="ghost" size="sm" iconRight={<FiArrowRight />} onClick={() => navigate('/live')}>
              Full Details
            </Button>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
            {Object.entries(pollutants).map(([key, item]) => {
              const isUnmonitored = item.value === null;
              return (
                <div
                  key={key}
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)' }}>
                    {item.name}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontSize: 18, fontWeight: 700, color: isUnmonitored ? 'var(--color-text-muted)' : 'var(--color-text-primary)' }}>
                      {isUnmonitored ? '--' : item.value}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                      {isUnmonitored ? 'Unmonitored' : item.unit}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: isUnmonitored ? 'var(--color-text-muted)' : 'var(--color-primary)' }}>
                    {isUnmonitored ? 'No sensor' : `Sub-Index: ${item.subIndex}`}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Weather Conditions Card */}
        <Card
          title="Meteorological Context"
          subtitle="Atmospheric factors affecting particulate dispersion"
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="icon-btn icon-btn-bordered" style={{ color: '#F59E0B' }}>
                <FiThermometer size={18} />
              </div>
              <div>
                <span className="text-caption">Ambient Temp</span>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{weather.temperature || 21.4}°C</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="icon-btn icon-btn-bordered" style={{ color: '#0EA5E9' }}>
                <FiDroplet size={18} />
              </div>
              <div>
                <span className="text-caption">Relative Humidity</span>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{weather.humidity || 72}%</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="icon-btn icon-btn-bordered" style={{ color: 'var(--color-primary)' }}>
                <FiWind size={18} />
              </div>
              <div>
                <span className="text-caption">Wind Speed</span>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{weather.windSpeed || 4.8} km/h</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="icon-btn icon-btn-bordered" style={{ color: '#8B5CF6' }}>
                <FiCompass size={18} />
              </div>
              <div>
                <span className="text-caption">Wind Vector</span>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{weather.windDirection || 'NW'}</div>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-bg-subtle)',
              fontSize: 12,
              color: 'var(--color-text-secondary)',
            }}
          >
            <strong>Atmospheric Condition:</strong> {weather.condition || 'Dense Haze'} • Low surface wind velocity indicates high particulate stagnation risk.
          </div>
        </Card>
      </div>

      {/* Quick Navigation Cards: AI Assistant & ML Forecast */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <Card
          title="AI Environmental Assistant"
          subtitle="Ask questions grounded in live atmospheric conditions"
          action={
            <Button variant="primary" size="sm" iconRight={<FiArrowRight />} onClick={() => navigate('/assistant')}>
              Ask Assistant
            </Button>
          }
        >
          <p className="text-body" style={{ margin: 0 }}>
            Curious whether it's safe for an outdoor run or why PM2.5 spiked? Our conversational AI analyzes active regional telemetry in real time.
          </p>
        </Card>

        <Card
          title="ML AQI Forecasts"
          subtitle="48-hour forward projections powered by LSTM microservice"
          action={
            <Button variant="outline" size="sm" iconRight={<FiArrowRight />} onClick={() => navigate('/predictions')}>
              View Projections
            </Button>
          }
        >
          <p className="text-body" style={{ margin: 0 }}>
            Anticipate diurnal pollution shifts. The dedicated machine learning inference engine predicts air quality trends with confidence bounds.
          </p>
        </Card>
      </div>
    </div>
  );
};
