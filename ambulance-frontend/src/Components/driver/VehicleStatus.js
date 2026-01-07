import React, { useState } from 'react';
import './VehicleStatus.css';

const VehicleStatus = () => {
  const [status, setStatus] = useState({
    engine: { value: 'Running', status: 'good' },
    fuel: { value: 75, status: 'good' },
    gps: { value: 'Active', status: 'good' },
    siren: { value: 'Functional', status: 'good' },
    medical: { value: 'Ready', status: 'good' }
  });

  const handleCheckStatus = (item) => {
    // Simulate status check
    alert(`Checking ${item} status...`);
    // In real app, this would make an API call
  };

  const handleToggleSiren = () => {
    const newValue = status.siren.value === 'Functional' ? 'Activated' : 'Functional';
    setStatus(prev => ({
      ...prev,
      siren: { ...prev.siren, value: newValue }
    }));
    alert(`Siren ${newValue === 'Activated' ? 'activated' : 'deactivated'}`);
  };

  return (
    <div className="vehicle-status">
      <div className="status-item interactive">
        <div className="status-info">
          <span className="status-label">🔧 Engine:</span>
          <span className={`status-value ${status.engine.status}`}>{status.engine.value}</span>
        </div>
        <button 
          className="status-action-btn"
          onClick={() => handleCheckStatus('Engine')}
          title="Check Engine Status"
        >
          ✓ Check
        </button>
      </div>

      <div className="status-item interactive">
        <div className="status-info">
          <span className="status-label">⛽ Fuel:</span>
          <span className={`status-value ${status.fuel.status}`}>{status.fuel.value}%</span>
        </div>
        <button 
          className="status-action-btn"
          onClick={() => handleCheckStatus('Fuel')}
          title="Check Fuel Level"
        >
          ✓ Check
        </button>
      </div>

      <div className="status-item interactive">
        <div className="status-info">
          <span className="status-label">📍 GPS:</span>
          <span className={`status-value ${status.gps.status}`}>{status.gps.value}</span>
        </div>
        <button 
          className="status-action-btn"
          onClick={() => handleCheckStatus('GPS')}
          title="Check GPS Status"
        >
          ✓ Check
        </button>
      </div>

      <div className="status-item interactive">
        <div className="status-info">
          <span className="status-label">🚨 Siren:</span>
          <span className={`status-value ${status.siren.status}`}>{status.siren.value}</span>
        </div>
        <button 
          className={`status-action-btn ${status.siren.value === 'Activated' ? 'active' : ''}`}
          onClick={handleToggleSiren}
          title="Toggle Siren"
        >
          {status.siren.value === 'Activated' ? '⏸ Stop' : '▶ Activate'}
        </button>
      </div>

      <div className="status-item interactive">
        <div className="status-info">
          <span className="status-label">🏥 Medical Equipment:</span>
          <span className={`status-value ${status.medical.status}`}>{status.medical.value}</span>
        </div>
        <button 
          className="status-action-btn"
          onClick={() => handleCheckStatus('Medical Equipment')}
          title="Check Medical Equipment"
        >
          ✓ Check
        </button>
      </div>

      <div className="vehicle-actions">
        <button 
          className="vehicle-action-btn primary"
          onClick={() => alert('Running full system diagnostic...')}
        >
          🔍 Full Diagnostic
        </button>
        <button 
          className="vehicle-action-btn secondary"
          onClick={() => alert('Requesting maintenance...')}
        >
          🔧 Request Maintenance
        </button>
      </div>
    </div>
  );
};

export default VehicleStatus;
