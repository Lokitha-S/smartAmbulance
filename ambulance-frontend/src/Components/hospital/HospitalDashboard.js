import React, { useEffect, useState } from 'react';
import BedCapacity from './BedCapacity';
import IncomingPatients from './IncomingPatients';
import PatientDetails from './PatientDetails';
import { getLatestVitals } from '../../services/iot';

const HospitalDashboard = () => {
  const [capacity, setCapacity] = useState({
    icu: { occupied: 6, total: 10, percentage: 60 },
    general: { occupied: 22, total: 40, percentage: 55 },
    emergency: { occupied: 3, total: 8, percentage: 38 },
  });
  // Indian names and local Bangalore addresses
  const indianNames = [
    'Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Kavita Reddy', 'Suresh Iyer',
    'Anjali Nair', 'Ravi Menon', 'Deepa Krishnan', 'Vikram Singh', 'Meera Joshi',
    'Arjun Desai', 'Sunita Rao', 'Kiran Malhotra', 'Lakshmi Venkatesh', 'Rohit Agarwal'
  ];
  
  const bangaloreAreas = [
    'MG Road', 'Indiranagar', 'Koramangala', 'Whitefield', 'Marathahalli',
    'HSR Layout', 'BTM Layout', 'Jayanagar', 'Basavanagudi', 'Malleshwaram',
    'Rajajinagar', 'Vijayanagar', 'Yeshwanthpur', 'Hebbal', 'Yelahanka'
  ];
  
  const conditions = ['Cardiac Arrest', 'Road Accident', 'Respiratory Distress', 'Trauma', 'Stroke', 'Seizure', 'Burns', 'Fracture'];

  const generateRandomPatient = () => {
    const name = indianNames[Math.floor(Math.random() * indianNames.length)];
    const area = bangaloreAreas[Math.floor(Math.random() * bangaloreAreas.length)];
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    const priorities = ['Low', 'Medium', 'High', 'Critical'];
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    
    return {
      id: `AMB-${Math.floor(Math.random() * 900 + 100)}`,
      name: name,
      condition: condition,
      eta: Math.floor(Math.random() * 25 + 5),
      priority: priority,
      address: `${area}, Bangalore`
    };
  };

  const [incoming, setIncoming] = useState([
    generateRandomPatient(),
    generateRandomPatient(),
  ]);
  const [latestVitals, setLatestVitals] = useState(null);

  useEffect(() => {
    // Fetch IoT device vitals
    const fetchVitals = async () => {
      try {
        const response = await getLatestVitals();
        if (response.data && response.data.length > 0) {
          setLatestVitals(response.data[0]);
        }
      } catch (error) {
        console.error('Error fetching vitals:', error);
      }
    };

    fetchVitals();
    const vitalsInterval = setInterval(fetchVitals, 5000);

    const interval = setInterval(() => {
      setCapacity(prev => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        const nextIcu = Math.max(0, Math.min(prev.icu.total, prev.icu.occupied + delta));
        const nextGeneral = Math.max(0, Math.min(prev.general.total, prev.general.occupied + (Math.random() > 0.5 ? 1 : 0)));
        const nextEmergency = Math.max(0, Math.min(prev.emergency.total, prev.emergency.occupied + (Math.random() > 0.7 ? 1 : -1)));
        return {
          icu: { occupied: nextIcu, total: prev.icu.total, percentage: Math.round((nextIcu / prev.icu.total) * 100) },
          general: { occupied: nextGeneral, total: prev.general.total, percentage: Math.round((nextGeneral / prev.general.total) * 100) },
          emergency: { occupied: nextEmergency, total: prev.emergency.total, percentage: Math.round((nextEmergency / prev.emergency.total) * 100) },
        };
      });

      setIncoming(prev => {
        const updated = prev.map(p => ({ ...p, eta: Math.max(0, p.eta - 1) }));
        // Occasionally add a new incoming ambulance with Indian name
        if (Math.random() > 0.8) {
          updated.push(generateRandomPatient());
        }
        return updated.slice(-6);
      });
    }, 30000);

    return () => {
      clearInterval(interval);
      clearInterval(vitalsInterval);
    };
  }, []);

  return (
    <div className="hospital-dashboard">
      <div className="dashboard-grid">
        <div className="card">
          <h3>Bed Capacity</h3>
          <BedCapacity capacity={capacity} />
        </div>
        <div className="card">
          <h3>Incoming Ambulances</h3>
          <IncomingPatients patients={incoming} />
        </div>
        {latestVitals && (
          <div className="card full-width">
            <PatientDetails deviceId={latestVitals.device_id} />
          </div>
        )}
      </div>
    </div>
  );
};

export default HospitalDashboard;


