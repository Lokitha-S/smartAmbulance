import React, { useState } from 'react';
import './IncomingPatients.css';

const IncomingPatients = ({ patients }) => {
  const [selectedPatient, setSelectedPatient] = useState(null);

  const getPriorityColor = (priority) => {
    switch ((priority || '').toLowerCase()) {
      case 'critical': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'medium': return '#10b981';
      default: return '#6b7280';
    }
  };

  const handlePatientClick = (patient) => {
    setSelectedPatient(selectedPatient?.id === patient.id ? null : patient);
  };

  const handleAction = (action, patient, e) => {
    e.stopPropagation();
    alert(`${action} for ${patient.name} (${patient.id})`);
    // Here you would typically make an API call
  };

  return (
    <div className="incoming-list">
      {patients.map((p, idx) => (
        <div 
          key={`${p.id}-${idx}`} 
          className={`incoming-item ${selectedPatient?.id === p.id ? 'selected' : ''}`}
          onClick={() => handlePatientClick(p)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handlePatientClick(p)}
        >
          <div className="incoming-header">
            <span className="incoming-id">{p.id}</span>
            <span className="priority" style={{ backgroundColor: getPriorityColor(p.priority), color: 'white' }}>
              {p.priority}
            </span>
          </div>
          <div className="incoming-body">
            <div className="patient-name">{p.name}</div>
            <div className="patient-condition">{p.condition}</div>
            {p.address && <div className="patient-address">📍 {p.address}</div>}
          </div>
          <div className="incoming-meta">
            <span>ETA: {p.eta} min</span>
          </div>
          
          {selectedPatient?.id === p.id && (
            <div className="incoming-actions">
              <button 
                className="action-btn accept-btn"
                onClick={(e) => handleAction('Accept', p, e)}
              >
                ✓ Accept
              </button>
              <button 
                className="action-btn prepare-btn"
                onClick={(e) => handleAction('Prepare Bed', p, e)}
              >
                🏥 Prepare
              </button>
              <button 
                className="action-btn call-btn"
                onClick={(e) => handleAction('Call Driver', p, e)}
              >
                📞 Call
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default IncomingPatients;





