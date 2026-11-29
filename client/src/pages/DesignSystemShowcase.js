import React, { useState } from 'react';
import {
  Button,
  Input,
  Select,
  Card,
  MetricCard,
  StatusBadge,
  Modal,
  Tabs,
  Table,
  EmptyState,
  ErrorState,
  LoadingState,
  Pagination,
} from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import {
  FiSliders,
  FiDownload,
  FiPlus,
} from 'react-icons/fi';

export const DesignSystemShowcase = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [inputValue, setInputValue] = useState('');
  const [selectValue, setSelectValue] = useState('delhi');

  // Sample pollutant table data
  const tableColumns = [
    { key: 'pollutant', title: 'Pollutant' },
    { key: 'concentration', title: 'Concentration' },
    { key: 'subIndex', title: 'Sub-Index' },
    {
      key: 'status',
      title: 'Health Status',
      render: (val) => <StatusBadge status={val.type} label={val.label} />,
    },
    { key: 'standard', title: '24h Standard' },
  ];

  const tableData = [
    {
      id: 1,
      pollutant: 'PM2.5 (Fine Particulates)',
      concentration: '152.4 µg/m³',
      subIndex: '202',
      status: { type: 'unhealthy', label: 'Unhealthy' },
      standard: '15.0 µg/m³ (WHO)',
    },
    {
      id: 2,
      pollutant: 'PM10 (Coarse Particulates)',
      concentration: '248.1 µg/m³',
      subIndex: '148',
      status: { type: 'sensitive', label: 'Unhealthy for Sensitive' },
      standard: '45.0 µg/m³ (WHO)',
    },
    {
      id: 3,
      pollutant: 'NO2 (Nitrogen Dioxide)',
      concentration: '44.3 µg/m³',
      subIndex: '58',
      status: { type: 'moderate', label: 'Moderate' },
      standard: '25.0 µg/m³ (WHO)',
    },
    {
      id: 4,
      pollutant: 'O3 (Ozone)',
      concentration: '11.7 µg/m³',
      subIndex: '24',
      status: { type: 'good', label: 'Good' },
      standard: '100.0 µg/m³ (WHO)',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <Breadcrumbs items={[{ label: 'Design System & Shell', to: '/dashboard' }]} />

      {/* Hero / Header Section with Image 4 Style Secondary Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h2 className="text-title-1">UI/UX Design System Foundation</h2>
          <p className="text-body" style={{ marginTop: 4 }}>
            Faithfully translated from reference <strong>Image 4 (AirQo)</strong> and{' '}
            <strong>Image 8 (SiteSpeakAI)</strong>. Professional, token-bound, accessible.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" size="md" iconLeft={<FiDownload />}>
            Export Tokens
          </Button>
          <Button
            variant="primary"
            size="md"
            iconLeft={<FiPlus />}
            onClick={() => setIsModalOpen(true)}
          >
            Preview Modal
          </Button>
        </div>
      </div>

      {/* Secondary Navigation Tabs (matching Image 4) */}
      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'tokens', label: 'Design Tokens & Palette' },
          { id: 'components', label: 'Component Library' },
          { id: 'states', label: 'Interaction & Fallback States' },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* =========================================================================
          TAB 1: OVERVIEW (Image 4 Metric Cards + Reference Grid)
          ========================================================================= */}
      {(activeTab === 'overview' || activeTab === 'components') && (
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 className="text-title-2">Representative Metric Cards (Image 4 Reference)</h3>
            <span className="text-caption">4-column responsive grid with AQI facial status badges</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 16,
            }}
          >
            {/* Card 1: Kampala (from Image 4) */}
            <MetricCard
              title="Kampala"
              subtitle="Daily Avg."
              value="152.41"
              sublabel="PM2.5 (µg/m³)"
              trend="+32%"
              trendDirection="up"
              status="unhealthy"
              statusIcon="😷"
            />

            {/* Card 2: Fort Portal (from Image 4) */}
            <MetricCard
              title="Fort Portal"
              subtitle="Daily Avg."
              value="44.31"
              sublabel="PM2.5 (µg/m³)"
              trend="0%"
              trendDirection="neutral"
              status="moderate"
              statusIcon="😐"
            />

            {/* Card 3: Nairobi (from Image 4) */}
            <MetricCard
              title="Nairobi"
              subtitle="Daily Avg."
              value="11.73"
              sublabel="PM2.5 (µg/m³)"
              trend="-45%"
              trendDirection="down"
              status="good"
              statusIcon="😊"
            />

            {/* Card 4: Kisumu (from Image 4) */}
            <MetricCard
              title="Kisumu"
              subtitle="Daily Avg."
              value="22.85"
              sublabel="PM2.5 (µg/m³)"
              trend="+63%"
              trendDirection="up"
              status="moderate"
              statusIcon="🙂"
            />
          </div>
        </section>
      )}

      {/* =========================================================================
          TAB 2: DESIGN TOKENS & AQI PALETTE
          ========================================================================= */}
      {(activeTab === 'tokens' || activeTab === 'overview') && (
        <section>
          <h3 className="text-title-2" style={{ marginBottom: 16 }}>
            Semantic AQI Category Tokens (EPA Standard)
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
            }}
          >
            {[
              { status: 'good', label: 'Good (0 - 50)', hex: '#10B981' },
              { status: 'moderate', label: 'Moderate (51 - 100)', hex: '#F59E0B' },
              { status: 'sensitive', label: 'Sensitive (101 - 150)', hex: '#F97316' },
              { status: 'unhealthy', label: 'Unhealthy (151 - 200)', hex: '#EF4444' },
              { status: 'very-unhealthy', label: 'Very Unhealthy (201 - 300)', hex: '#8B5CF6' },
              { status: 'hazardous', label: 'Hazardous (301+)', hex: '#881337' },
            ].map((item) => (
              <div
                key={item.status}
                style={{
                  padding: 14,
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    height: 8,
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: item.hex,
                  }}
                />
                <StatusBadge status={item.status} label={item.label} />
                <span className="font-mono" style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {item.hex}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =========================================================================
          TAB 3: COMPONENT SHOWCASE
          ========================================================================= */}
      {(activeTab === 'components' || activeTab === 'overview') && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <h3 className="text-title-2">Atomic Component Showcase</h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 20,
            }}
          >
            {/* Buttons Card */}
            <Card title="Buttons & Actions" subtitle="Variants, sizes and loading indicators">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <Button variant="primary" size="sm">Small</Button>
                  <Button variant="primary" size="md">Medium</Button>
                  <Button variant="primary" size="lg">Large</Button>
                  <Button variant="primary" loading>Loading</Button>
                  <Button variant="secondary" disabled>Disabled</Button>
                </div>
              </div>
            </Card>

            {/* Form Controls Card */}
            <Card title="Inputs & Selects" subtitle="Token-bound focus rings & validation">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Input
                  label="Search Station"
                  placeholder="e.g. Anand Vihar, Delhi"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  helperText="Search by station identifier or neighborhood"
                />

                <Select
                  label="Active Region"
                  value={selectValue}
                  onChange={(e) => setSelectValue(e.target.value)}
                  options={[
                    { value: 'delhi', label: 'Delhi NCR (India)' },
                    { value: 'mumbai', label: 'Mumbai (India)' },
                    { value: 'nairobi', label: 'Nairobi (Kenya)' },
                    { value: 'kampala', label: 'Kampala (Uganda)' },
                  ]}
                />
              </div>
            </Card>
          </div>

          {/* Data Table Card */}
          <Card
            title="Pollutant Breakdown Table"
            subtitle="Dense, readable data presentation conforming to design tokens"
            action={
              <Button variant="outline" size="sm" iconLeft={<FiSliders />}>
                Filter
              </Button>
            }
          >
            <Table columns={tableColumns} data={tableData} />
            <Pagination
              currentPage={currentPage}
              totalPages={3}
              onPageChange={setCurrentPage}
            />
          </Card>
        </section>
      )}

      {/* =========================================================================
          TAB 4: STATES (Empty, Error, Loading)
          ========================================================================= */}
      {(activeTab === 'states' || activeTab === 'overview') && (
        <section>
          <h3 className="text-title-2" style={{ marginBottom: 16 }}>
            State Handling (Empty, Error & Skeleton)
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 20,
            }}
          >
            <Card title="Loading Skeleton">
              <LoadingState message="Fetching live telemetry from CPCB network..." />
            </Card>

            <Card title="Empty State">
              <EmptyState
                title="No saved stations"
                description="You haven't bookmarked any monitoring stations yet. Add favorite stations to view quick summaries here."
                actionLabel="Explore Stations"
                onAction={() => alert('Explore stations clicked')}
              />
            </Card>

            <Card title="Error Fallback">
              <ErrorState
                title="Upstream Timeout"
                description="The remote environmental sensor gateway did not respond within 4.0 seconds."
                onRetry={() => alert('Retrying connection...')}
              />
            </Card>
          </div>
        </section>
      )}

      {/* Interactive Modal Example */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Sample Application Modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
              Confirm Action
            </Button>
          </>
        }
      >
        <p className="text-body">
          This accessible modal dialog features keyboard <code>Escape</code> listening, backdrop
          click dismissal, and WCAG AA contrast compliance. It adheres strictly to the design
          tokens defined in Phase 1.
        </p>
      </Modal>
    </div>
  );
};
