// components/map/MapView.jsx - Leaflet map with tutor markers
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import StarRating from '../ui/StarRating';
import { Link } from 'react-router-dom';

// Fix default marker icon issue with webpack/vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom tutor marker icon
const tutorIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); width: 36px; height: 36px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 12px rgba(99,102,241,0.4);"></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

// User location marker
const userIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div style="background: linear-gradient(135deg, #10b981, #34d399); width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 20px rgba(16,185,129,0.5); animation: pulse 2s infinite;"></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

// Component to recenter map
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const MapView = ({ tutors = [], userLocation, center, zoom = 12, className = '' }) => {
  const mapCenter = center || (userLocation ? [userLocation.lat, userLocation.lng] : [28.6139, 77.2090]);

  return (
    <div className={`rounded-2xl overflow-hidden border border-dark-700/50 ${className}`}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        className="w-full h-full min-h-[400px]"
        style={{ background: '#0f172a' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        <RecenterMap center={mapCenter} />

        {/* User location marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup>
              <div className="text-center p-1">
                <p className="font-semibold text-sm">📍 Your Location</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Tutor markers */}
        {tutors.map((tutor) => {
          const user = tutor.userId || tutor;
          const profile = tutor.profile || tutor;
          const coords = user.location?.coordinates || tutor.location?.coordinates;
          if (!coords || (coords[0] === 0 && coords[1] === 0)) return null;

          return (
            <Marker
              key={user._id || tutor._id}
              position={[coords[1], coords[0]]}
              icon={tutorIcon}
            >
              <Popup>
                <div className="p-1 min-w-[200px]">
                  <h3 className="font-bold text-sm mb-1">{user.name || tutor.name}</h3>
                  <div className="mb-1">
                    <StarRating rating={profile.rating || 0} readonly size="sm" />
                  </div>
                  <p className="text-xs text-dark-300 mb-1">
                    {(profile.subjects || []).join(', ')}
                  </p>
                  <p className="text-xs font-semibold text-primary-400 mb-2">
                    ₹{profile.price || 0}/hr • {profile.experience || 0} yrs
                  </p>
                  {tutor.distance !== undefined && (
                    <p className="text-xs text-emerald-400 mb-2">📍 {tutor.distance} km away</p>
                  )}
                  <Link
                    to={`/tutor/${user._id || tutor._id}`}
                    className="block text-center text-xs bg-primary-600 hover:bg-primary-500 text-white px-3 py-1.5 rounded-lg transition-colors"
                  >
                    View Profile
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MapView;
