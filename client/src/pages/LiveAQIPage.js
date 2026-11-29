import React from 'react';
import { useEnvironmental } from '../context/EnvironmentalContext';
import {
  Card,
  StatusBadge,
  Table,
  Button,
  LoadingState,
} from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { FiRefreshCw } from 'react-icons/fi';

export const LiveAQIPage = () => {
  const { currentData, loading, refreshData, selectedCity } = useEnvironmental();

  if (loading && !currentData) {
    return <LoadingState message="Connecting to monitoring stations..." />;
  }

  const d = currentData || {};
  const pollutants = d.pollutants || {};

  const scaleTiers = [
    { range: '0 - 50', label: 'Good', status: 'good', desc: 'Air quality is considered satisfactory, and air pollution poses little or no risk.' },
    { range: '51 - 100', label: 'Moderate', status: 'moderate', desc: 'Air quality is acceptable; however, some pollutants may cause moderate health concern for unusually sensitive individuals.' },
    { range: '101 - 150', label: 'Unhealthy for Sensitive', status: 'sensitive', desc: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.' },
    { range: '151 - 200', label: 'Unhealthy', status: 'unhealthy', desc: 'Everyone may begin to experience health effects; sensitive groups may experience more serious health effects.' },
    { range: '201 - 300', label: 'Very Unhealthy', status: 'very-unhealthy', desc: 'Health alert: The risk of health effects is increased for everyone.' },
    { range: '301+', label: 'Hazardous', status: 'hazardous', desc: 'Health warning of emergency conditions: The entire population is more likely to be affected.' },
  ];

  const tableColumns = [
    { key: 'name', title: 'Pollutant' },
    { key: 'concentration', title: 'Observed Reading' },
    { key: 'subIndex', title: 'Calculated Sub-Index' },
    {
      key: 'status',
      title: 'Health Category',
      render: (val) => <StatusBadge status={val.status} label={val.label} />,
    },
    { key: 'standard', title: 'WHO Recommended 24h Cap' },
  ];

  const standardsMap = {
    pm25: '15.0 µg/m³',
    pm10: '45.0 µg/m³',
    no2:  '25.0 µg/m³',
    so2:  '40.0 µg/m³',
    co:   '4.0 mg/m³',
    o3:   '100.0 µg/m³',
  };

  const tableRows = Object.entries(pollutants).map(([key, item]) => {
    const isUnmonitored = item.value === null;
    return {
      id: key,
      name: item.name,
      concentration: isUnmonitored ? '-- (Not Monitored)' : `${item.value} ${item.unit}`,
      subIndex: isUnmonitored ? '--' : item.subIndex,
      status: {
        status: isUnmonitored ? 'good' : (item.status || 'moderate'),
        label: isUnmonitored ? 'Sensor Offline / None' : (item.status ? item.status.toUpperCase() : 'NORMAL'),
      },
      standard: standardsMap[key] || '--',
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Live AQI & Scale', to: '/live' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="text-title-1">Live Air Quality & Pollutant Scale</h2>
          <p className="text-body" style={{ marginTop: 2 }}>
            Real-time pollutant breakdown for <strong>{d.city || selectedCity}</strong> based on EPA standards.
          </p>
        </div>

        <Button variant="secondary" size="sm" iconLeft={<FiRefreshCw />} onClick={refreshData}>
          Refresh Telemetry
        </Button>
      </div>

      {/* Station Metadata Details Card */}
      <Card title="Monitoring Station Telemetry" subtitle="Physical sensor metadata & reporting agency">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div>
            <span className="text-caption">Station Name</span>
            <div style={{ fontWeight: 600 }}>{d.stationName || 'Anand Vihar'}</div>
          </div>
          <div>
            <span className="text-caption">Station Identifier</span>
            <div className="font-mono" style={{ fontWeight: 600 }}>{d.stationId || 'IN-DEL-001'}</div>
          </div>
          <div>
            <span className="text-caption">Reporting Agency</span>
            <div style={{ fontWeight: 600 }}>{d.meta?.source || 'CPCB / DPCC'}</div>
          </div>
          <div>
            <span className="text-caption">Observation Time</span>
            <div style={{ fontWeight: 600 }}>
              {new Date(d.meta?.measuredAt || Date.now()).toLocaleString()}
            </div>
          </div>
        </div>
      </Card>

      {/* Granular Pollutant Breakdown Table */}
      <Card title="Individual Pollutant Concentration vs. Safety Guidelines">
        <Table columns={tableColumns} data={tableRows} />
      </Card>

      {/* Standard AQI Classification Reference */}
      <Card title="US-EPA Standard Air Quality Scale" subtitle="Standard health hazard thresholds">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scaleTiers.map((tier) => (
            <div
              key={tier.range}
              style={{
                display: 'grid',
                gridTemplateColumns: '120px 200px 1fr',
                alignItems: 'center',
                gap: 16,
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-bg-subtle)',
                border: '1px solid var(--color-border-subtle)',
              }}
            >
              <span className="font-mono" style={{ fontWeight: 700, fontSize: 13 }}>{tier.range}</span>
              <StatusBadge status={tier.status} label={tier.label} />
              <span className="text-body" style={{ fontSize: 12 }}>{tier.desc}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
