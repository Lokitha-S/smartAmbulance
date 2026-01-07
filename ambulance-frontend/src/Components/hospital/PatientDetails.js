import React, { useState, useEffect } from 'react';
import { getLatestVitals, getDeviceVitals } from '../../services/iot';
import './PatientDetails.css';

const PatientDetails = ({ patientId, deviceId }) => {
  const [vitals, setVitals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    const fetchVitals = async () => {
      try {
        setLoading(true);
        let data;
        
        if (deviceId) {
          const response = await getDeviceVitals(deviceId);
          data = response.data && response.data.length > 0 ? response.data[0] : null;
        } else {
          const response = await getLatestVitals();
          data = response.data && response.data.length > 0 ? response.data[0] : null;
        }
        
        setVitals(data);
        setLastUpdate(new Date());
        setError(null);
      } catch (err) {
        console.error('Error fetching vitals:', err);
        setError('Failed to load patient vitals');
      } finally {
        setLoading(false);
      }
    };

    fetchVitals();
    
    // Refresh every 5 seconds
    const interval = setInterval(fetchVitals, 5000);
    return () => clearInterval(interval);
  }, [deviceId, patientId]);

  const getVitalStatus = (type, value) => {
    if (!value) return 'unknown';
    
    switch (type) {
      case 'heartRate':
        if (value < 60 || value > 120) return 'critical';
        if (value < 70 || value > 100) return 'warning';
        return 'normal';
      case 'spo2':
        if (value < 95) return 'critical';
        if (value < 97) return 'warning';
        return 'normal';
      case 'temperature':
        if (value < 35 || value > 39) return 'critical';
        if (value < 36 || value > 38) return 'warning';
        return 'normal';
      default:
        return 'normal';
    }
  };

  if (loading && !vitals) {
    return (
      <div className="patient-details loading">
        <p>Loading patient vitals...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-details error">
        <p>{error}</p>
      </div>
    );
  }

  if (!vitals) {
    return (
      <div className="patient-details no-data">
        <p>No vital signs data available</p>
        <p className="hint">Make sure the IoT device is connected and sending data</p>
      </div>
    );
  }

  const heartRateStatus = getVitalStatus('heartRate', vitals.heart_rate);
  const spo2Status = getVitalStatus('spo2', vitals.spo2);
  const tempStatus = getVitalStatus('temperature', vitals.temperature);

  return (
    <div className="patient-details">
      <div className="patient-details-header">
        <h3>Real-time Patient Vitals</h3>
        {vitals.device_name && (
          <span className="device-badge">Device: {vitals.device_name}</span>
        )}
        {vitals.is_emergency && (
          <span className="emergency-badge">⚠️ EMERGENCY</span>
        )}
      </div>

      <div className="vitals-grid">
        <div className={`vital-card ${heartRateStatus}`}>
          <div className="vital-icon">💓</div>
          <div className="vital-info">
            <div className="vital-label">Heart Rate</div>
            <div className="vital-value">{vitals.heart_rate || '--'} BPM</div>
          </div>
        </div>

        <div className={`vital-card ${spo2Status}`}>
          <div className="vital-icon">🫁</div>
          <div className="vital-info">
            <div className="vital-label">SpO₂</div>
            <div className="vital-value">{vitals.spo2 || '--'}%</div>
          </div>
        </div>

        <div className={`vital-card ${tempStatus}`}>
          <div className="vital-icon">🌡️</div>
          <div className="vital-info">
            <div className="vital-label">Temperature</div>
            <div className="vital-value">{vitals.temperature ? `${vitals.temperature.toFixed(1)}°C` : '--'}</div>
          </div>
        </div>
      </div>

      {lastUpdate && (
        <div className="vitals-timestamp">
          Last updated: {lastUpdate.toLocaleTimeString()}
        </div>
      )}

      {vitals.is_emergency && (
        <div className="emergency-alert">
          <strong>⚠️ Critical Alert:</strong> Patient vitals indicate an emergency condition. Immediate attention required!
        </div>
      )}
    </div>
  );
};

export default PatientDetails;

