import React, { useState } from 'react';
import './TripInfo.css';

const TripInfo = ({ trip }) => {
  const [showDetails, setShowDetails] = useState(false);

  if (!trip) {
    return (
      <div className="trip-info">
        <div className="no-trip-message">
          <p>📭 No active trip assigned</p>
          <p className="hint">Waiting for dispatch...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="trip-info">
      <div className="trip-header">
        <div className="trip-patient">
          <span className="patient-icon">👤</span>
          <div>
            <div className="patient-name">{trip.patientName}</div>
            <div className="trip-priority">
              <span className={`priority-badge ${trip.priority?.toLowerCase()}`}>
                {trip.priority}
              </span>
            </div>
          </div>
        </div>
        <button 
          className="toggle-details-btn"
          onClick={() => setShowDetails(!showDetails)}
          aria-label="Toggle details"
        >
          {showDetails ? '▲' : '▼'}
        </button>
      </div>

      <div className="trip-main-info">
        <div className="trip-detail highlight">
          <span className="detail-icon">🏥</span>
          <div>
            <div className="detail-label">Destination</div>
            <div className="detail-value">{trip.hospitalName}</div>
            {trip.hospitalAddress && (
              <div className="detail-subvalue">{trip.hospitalAddress}</div>
            )}
          </div>
        </div>
        
        <div className="trip-stats">
          <div className="stat-item">
            <span className="stat-icon">⏱️</span>
            <div>
              <div className="stat-value">{trip.eta}</div>
              <div className="stat-label">min ETA</div>
            </div>
          </div>
          {trip.distance && (
            <div className="stat-item">
              <span className="stat-icon">📏</span>
              <div>
                <div className="stat-value">{trip.distance}</div>
                <div className="stat-label">distance</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="trip-details-expanded">
          <div className="trip-detail">
            <span className="detail-icon">📍</span>
            <div>
              <div className="detail-label">Pickup Location</div>
              <div className="detail-value">{trip.pickupAddress}</div>
            </div>
          </div>
          <div className="trip-detail">
            <span className="detail-icon">🚑</span>
            <div>
              <div className="detail-label">Status</div>
              <div className="detail-value">{trip.status}</div>
            </div>
          </div>
        </div>
      )}

      <div className="trip-actions">
        <button className="action-button primary" onClick={() => alert('Calling patient...')}>
          📞 Call Patient
        </button>
        <button className="action-button secondary" onClick={() => alert('Updating status...')}>
          ✏️ Update Status
        </button>
      </div>
    </div>
  );
};

export default TripInfo;
