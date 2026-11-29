import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { FiHome } from 'react-icons/fi';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        textAlign: 'center',
        gap: 16,
      }}
    >
      <div style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--color-primary)' }}>
        404
      </div>
      <h2 className="text-title-1">Route Not Found</h2>
      <p className="text-body" style={{ maxWidth: 420 }}>
        The environmental monitoring screen you are looking for does not exist or has been relocated.
      </p>
      <Button
        variant="primary"
        iconLeft={<FiHome />}
        onClick={() => navigate('/dashboard')}
        style={{ marginTop: 8 }}
      >
        Return to Dashboard
      </Button>
    </div>
  );
};
