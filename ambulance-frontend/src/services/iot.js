import api from './api';

/**
 * IoT Service - Handles communication with IoT device endpoints
 */

// Get latest vital signs from all active devices
export const getLatestVitals = async () => {
  try {
    const response = await api.get('/iot/latest/');
    return response.data;
  } catch (error) {
    // Handle 403 (authentication required) gracefully
    if (error.response?.status === 403 || error.response?.status === 401) {
      console.warn('Authentication required for IoT data. Please login.');
      return { data: [], status: 'unauthorized' };
    }
    console.error('Error fetching latest vitals:', error);
    return { data: [], status: 'error' };
  }
};

// Get vital signs for a specific device
export const getDeviceVitals = async (deviceId) => {
  try {
    const response = await api.get(`/iot/device/${deviceId}/`);
    return response.data;
  } catch (error) {
    console.error('Error fetching device vitals:', error);
    throw error;
  }
};

// Get all IoT devices
export const getIoTDevices = async () => {
  try {
    const response = await api.get('/iot/devices/');
    return response.data;
  } catch (error) {
    console.error('Error fetching IoT devices:', error);
    throw error;
  }
};

// Get all patient vitals with optional filters
export const getPatientVitals = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.device_id) params.append('device_id', filters.device_id);
    if (filters.patient_id) params.append('patient_id', filters.patient_id);
    if (filters.emergencies) params.append('emergencies', 'true');
    
    const response = await api.get(`/iot/vitals/?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching patient vitals:', error);
    throw error;
  }
};

// Get emergency vitals only
export const getEmergencyVitals = async () => {
  return getPatientVitals({ emergencies: true });
};

