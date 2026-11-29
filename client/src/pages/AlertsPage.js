import React, { useState } from 'react';
import { useEnvironmental } from '../context/EnvironmentalContext';
import { Card, Button, Modal, EmptyState } from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiTrash2,
  FiAlertTriangle,
  FiSliders,
} from 'react-icons/fi';

export const AlertsPage = () => {
  const { alerts, markAlertAsRead, markAllAlertsAsRead, clearAlert, unreadAlertsCount } = useEnvironmental();
  const [filter, setFilter] = useState('all');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [threshold, setThreshold] = useState(150);

  const filteredAlerts = alerts.filter((a) => {
    if (filter === 'unread') return !a.isRead;
    if (filter === 'critical') return a.severity === 'critical';
    if (filter === 'warning') return a.severity === 'warning';
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Alerts', to: '/alerts' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="text-title-1">Alerts & Notifications</h2>
          <p className="text-body" style={{ marginTop: 2 }}>
            Real-time environmental threshold notifications ({unreadAlertsCount} unread).
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<FiSliders />}
            onClick={() => setShowConfigModal(true)}
          >
            Threshold Settings
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconLeft={<FiCheckCircle />}
            onClick={markAllAlertsAsRead}
            disabled={unreadAlertsCount === 0}
          >
            Mark All Read
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'unread', label: `Unread (${unreadAlertsCount})` },
          { id: 'critical', label: 'Critical' },
          { id: 'warning', label: 'Warnings' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--color-border)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === f.id ? 'var(--color-primary)' : 'var(--color-bg-surface)',
              color: filter === f.id ? '#FFFFFF' : 'var(--color-text-secondary)',
              transition: 'all var(--transition-fast)',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filteredAlerts.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FiBell />}
              title="No alerts to display"
              description="Air quality in your monitored regions is within configured threshold parameters."
            />
          </Card>
        ) : (
          filteredAlerts.map((alert) => {
            const severityColor =
              alert.severity === 'critical'
                ? 'var(--color-danger)'
                : alert.severity === 'warning'
                ? 'var(--color-warning)'
                : 'var(--color-info)';

            return (
              <div
                key={alert.id}
                className="app-card"
                style={{
                  padding: 16,
                  borderLeft: `4px solid ${severityColor}`,
                  backgroundColor: alert.isRead ? 'var(--color-bg-surface)' : 'var(--color-bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: `${severityColor}15`,
                      color: severityColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    <FiAlertTriangle />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-text-primary)' }}>
                        {alert.title}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          padding: '1px 6px',
                          borderRadius: 4,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          backgroundColor: `${severityColor}20`,
                          color: severityColor,
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-body" style={{ margin: 0, fontSize: 13 }}>
                      {alert.message}
                    </p>
                    <span className="text-caption">
                      Location: <strong>{alert.city}</strong> • Triggered {alert.timestamp}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {!alert.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markAlertAsRead(alert.id)}
                      title="Mark as read"
                    >
                      <FiCheck />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearAlert(alert.id)}
                    title="Dismiss alert"
                  >
                    <FiTrash2 />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Threshold Configuration Modal */}
      <Modal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        title="Custom AQI Alert Threshold"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowConfigModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                alert(`Alert trigger threshold saved at AQI > ${threshold}`);
                setShowConfigModal(false);
              }}
            >
              Save Preferences
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p className="text-body">
            Set the minimum Air Quality Index (AQI) boundary that triggers in-app and audio health alerts.
          </p>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="text-caption">Trigger Level</span>
              <span className="font-mono" style={{ fontWeight: 700 }}>AQI &gt; {threshold}</span>
            </div>
            <input
              type="range"
              min="50"
              max="300"
              step="10"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              style={{ width: '100%', cursor: 'pointer' }}
            />
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-bg-subtle)',
              fontSize: 12,
              color: 'var(--color-text-secondary)',
            }}
          >
            Recommended threshold for sensitive groups: <strong>AQI 100</strong>. Recommended for general public: <strong>AQI 150</strong>.
          </div>
        </div>
      </Modal>
    </div>
  );
};
