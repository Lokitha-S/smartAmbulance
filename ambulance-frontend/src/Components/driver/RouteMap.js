import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './RouteMap.css';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component to update map view when route changes
function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

const RouteMap = ({ trip }) => {
  const [route, setRoute] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const mapRef = useRef(null);

  // Default to Bangalore center if no trip
  const defaultCenter = [12.9716, 77.5946]; // Bangalore center
  const defaultZoom = 12;

  useEffect(() => {
    if (trip && trip.currentCoords && trip.destinationCoords) {
      // Simulate route from pickup to hospital
      const routePoints = [
        trip.currentCoords,
        [12.9600, 77.5800],
        [12.9450, 77.5500],
        trip.destinationCoords
      ];
      setRoute(routePoints);
      setCurrentLocation(trip.currentCoords);

      // Simulate moving ambulance (updates every 3 seconds)
      const moveInterval = setInterval(() => {
        setCurrentLocation(prev => {
          if (!prev) return trip.currentCoords;
          // Move slightly towards destination
          const [destLat, destLng] = trip.destinationCoords;
          const newLat = prev[0] + (destLat - prev[0]) * 0.05;
          const newLng = prev[1] + (destLng - prev[1]) * 0.05;
          return [newLat, newLng];
        });
      }, 3000);

      return () => clearInterval(moveInterval);
    } else {
      // Get user's current location if available
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setCurrentLocation([position.coords.latitude, position.coords.longitude]);
          },
          () => {
            setCurrentLocation(defaultCenter);
          }
        );
      } else {
        setCurrentLocation(defaultCenter);
      }
    }
  }, [trip]);

  // Custom icons
  const ambulanceIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

  const hospitalIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

  const pickupIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

  const center = currentLocation || defaultCenter;
  const zoom = trip ? 13 : defaultZoom;

  return (
    <div className="route-map-container">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', borderRadius: '8px' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapUpdater center={center} zoom={zoom} />

        {/* Route polyline */}
        {route.length > 0 && (
          <Polyline
            positions={route}
            color="#ef4444"
            weight={4}
            opacity={0.7}
            dashArray="10, 5"
          />
        )}

        {/* Pickup location marker */}
        {trip && trip.currentCoords && (
          <Marker position={trip.currentCoords} icon={pickupIcon}>
            <Popup>
              <strong>📍 Pickup Location</strong><br />
              {trip.pickupAddress || 'Current Location'}
            </Popup>
          </Marker>
        )}

        {/* Current ambulance location (moving) */}
        {currentLocation && (
          <Marker position={currentLocation} icon={ambulanceIcon}>
            <Popup>
              <strong>🚑 Ambulance</strong><br />
              {trip ? `En route to ${trip.hospitalName}` : 'Current Location'}
              {trip && trip.eta && <><br />ETA: {trip.eta} minutes</>}
            </Popup>
          </Marker>
        )}

        {/* Hospital destination marker */}
        {trip && trip.destinationCoords && (
          <Marker position={trip.destinationCoords} icon={hospitalIcon}>
            <Popup>
              <strong>🏥 Destination</strong><br />
              {trip.hospitalName}<br />
              {trip.hospitalAddress || 'Rajarajeshwari Medical Hospital, Bangalore'}
            </Popup>
          </Marker>
        )}

        {/* Default marker if no trip */}
        {!trip && currentLocation && (
          <Marker position={currentLocation}>
            <Popup>
              <strong>📍 Current Location</strong><br />
              Waiting for trip assignment
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {trip && (
        <div className="route-info-overlay">
          <div className="route-info-item">
            <span className="route-label">From:</span>
            <span className="route-value">{trip.pickupAddress}</span>
          </div>
          <div className="route-info-item">
            <span className="route-label">To:</span>
            <span className="route-value">{trip.hospitalName}</span>
          </div>
          <div className="route-info-item">
            <span className="route-label">Distance:</span>
            <span className="route-value">{trip.distance || 'Calculating...'}</span>
          </div>
          <div className="route-info-item">
            <span className="route-label">ETA:</span>
            <span className="route-value highlight">{trip.eta} min</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteMap;
