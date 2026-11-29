import React, { useState, useEffect } from 'react';
import { aqiApi } from '../services/api';
import { useEnvironmental } from '../context/EnvironmentalContext';
import { Card, MetricCard, Button, Tabs, Table, LoadingState } from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FiDownload } from 'react-icons/fi';

export const AnalyticsPage = () => {
  const { selectedCity } = useEnvironmental();
  const [range, setRange] = useState('7d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await aqiApi.getHistoricalAnalytics(selectedCity, range);
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [selectedCity, range]);

  if (loading && !data) {
    return <LoadingState message="Processing historical timeseries calculations..." />;
  }

  const timeline = data?.timeline || [];
  const summary = data?.summary || {};

  const handleExportCSV = () => {
    const headers = ['Date', 'AQI', 'PM2.5 (µg/m³)', 'PM10 (µg/m³)', 'NO2 (µg/m³)'];
    const rows = timeline.map(t => [t.date, t.aqi, t.pm25, t.pm10, t.no2]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AQI_Analytics_${selectedCity}_${range}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    { key: 'date', title: 'Observation Date' },
    { key: 'aqi', title: 'Daily AQI Avg' },
    { key: 'pm25', title: 'PM2.5 (µg/m³)' },
    { key: 'pm10', title: 'PM10 (µg/m³)' },
    { key: 'no2', title: 'NO2 (µg/m³)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Analytics & Trends', to: '/analytics' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="text-title-1">Historical Analytics & Comparative Trends</h2>
          <p className="text-body" style={{ marginTop: 2 }}>
            Multi-day environmental progression for <strong>{selectedCity}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Tabs
            tabs={[
              { id: '24h', label: '24 Hours' },
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: '30 Days' },
            ]}
            activeTab={range}
            onTabChange={setRange}
          />
          <Button variant="secondary" size="sm" iconLeft={<FiDownload />} onClick={handleExportCSV}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <MetricCard
          title="Period Average"
          subtitle={range.toUpperCase()}
          value={summary.avgAqi || 228}
          sublabel="Mean AQI Score"
          status="very-unhealthy"
        />
        <MetricCard
          title="Peak Recorded Spike"
          subtitle="Max Reading"
          value={summary.peakAqi || 312}
          sublabel="Hazardous Threshold"
          status="hazardous"
        />
        <MetricCard
          title="Lowest Observed"
          subtitle="Cleanest Interval"
          value={summary.minAqi || 165}
          sublabel="Optimal Period"
          status="unhealthy"
        />
        <MetricCard
          title="Trend Shift"
          subtitle="Compared to Prev Period"
          value={summary.trendPercentage || '+14%'}
          sublabel="Particulate Trajectory"
          status="sensitive"
        />
      </div>

      {/* Primary Chart Area: Air Quality Over Time (Exact Image 4 reference design) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 20 }}>
        {/* Line Chart Card */}
        <Card title="Air Quality Over Time (Line Trend)" subtitle="Continuous particulate concentrations">
          <div style={{ width: '100%', height: 260, position: 'relative' }}>
            <svg
              width="100%"
              height="220"
              viewBox="0 0 500 200"
              preserveAspectRatio="none"
              role="img"
              aria-label={`Historical AQI line trend for ${selectedCity} over ${range}`}
            >
              {/* Horizontal grid lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="var(--color-border-subtle)" strokeWidth="1" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="var(--color-border-subtle)" strokeWidth="1" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="var(--color-border-subtle)" strokeWidth="1" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-border-subtle)" strokeWidth="1" />

              {/* Y Axis labels */}
              <text x="15" y="25" fontSize="10" fill="var(--color-text-muted)">300</text>
              <text x="15" y="75" fontSize="10" fill="var(--color-text-muted)">200</text>
              <text x="15" y="125" fontSize="10" fill="var(--color-text-muted)">100</text>
              <text x="25" y="175" fontSize="10" fill="var(--color-text-muted)">0</text>

              {/* Plot Line */}
              <polyline
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
                points={timeline.map((t, idx) => {
                  const x = 50 + idx * 70;
                  const y = 170 - (t.aqi / 350) * 150;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Data Points */}
              {timeline.map((t, idx) => {
                const x = 50 + idx * 70;
                const y = 170 - (t.aqi / 350) * 150;
                return (
                  <circle
                    key={t.date}
                    cx={x}
                    cy={y}
                    r="5"
                    fill="#FFFFFF"
                    stroke="var(--color-primary)"
                    strokeWidth="2.5"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredPoint(t)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                );
              })}
            </svg>

            {/* Tooltip on hover (matching Image 4) */}
            {hoveredPoint && (
              <div
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 200,
                  backgroundColor: 'var(--color-bg-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-dropdown)',
                  padding: '8px 12px',
                  fontSize: 12,
                }}
              >
                <strong>{hoveredPoint.date}</strong>: AQI {hoveredPoint.aqi} (PM2.5: {hoveredPoint.pm25} µg/m³)
              </div>
            )}

            {/* X Axis Date labels */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 40px', fontSize: 11, color: 'var(--color-text-muted)' }}>
              {timeline.map(t => <span key={t.date}>{t.date}</span>)}
            </div>
          </div>
        </Card>

        {/* Grouped Bar Chart Card (Exact Image 4 reference design) */}
        <Card title="Comparative Pollutant Breakdown (Bar Distribution)" subtitle="Daily relative particulate volume">
          <div style={{ width: '100%', height: 260 }}>
            <svg
              width="100%"
              height="220"
              viewBox="0 0 500 200"
              preserveAspectRatio="none"
              role="img"
              aria-label={`Comparative PM2.5 and PM10 particulate breakdown for ${selectedCity}`}
            >
              <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-border)" strokeWidth="1" />

              {timeline.map((t, idx) => {
                const groupX = 50 + idx * 65;
                const h1 = (t.pm25 / 350) * 140;
                const h2 = (t.pm10 / 450) * 140;
                return (
                  <g key={t.date}>
                    <rect x={groupX} y={170 - h1} width="14" height={h1} fill="var(--color-primary)" rx="2" />
                    <rect x={groupX + 16} y={170 - h2} width="14" height={h2} fill="#0EA5E9" rx="2" />
                  </g>
                );
              })}
            </svg>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 40px', fontSize: 11, color: 'var(--color-text-muted)' }}>
              {timeline.map(t => <span key={t.date}>{t.date}</span>)}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8, fontSize: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, backgroundColor: 'var(--color-primary)', borderRadius: 2 }} />
                <span>PM2.5</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, backgroundColor: '#0EA5E9', borderRadius: 2 }} />
                <span>PM10</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Historical Data Table */}
      <Card title="Tabular Historical Log">
        <Table columns={columns} data={timeline} />
      </Card>
    </div>
  );
};
