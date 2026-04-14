// pages/FindTutors.jsx - Find tutors with map and list view
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNearbyTutors, fetchAllTutors, setFilters } from '../store/slices/tutorSlice';
import useGeolocation from '../hooks/useGeolocation';
import TutorCard from '../components/tutor/TutorCard';
import MapView from '../components/map/MapView';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { SORT_OPTIONS, RADIUS_OPTIONS, SUBJECTS } from '../utils/constants';

const FindTutors = () => {
  const dispatch = useDispatch();
  const { tutors, isLoading, filters } = useSelector((state) => state.tutors);
  const { location: userLocation, loading: locationLoading } = useGeolocation();
  const [viewMode, setViewMode] = useState('split'); // map, list, split
  const [searchSubject, setSearchSubject] = useState('');

  useEffect(() => {
    if (userLocation) {
      dispatch(fetchNearbyTutors({
        lat: userLocation.lat,
        lng: userLocation.lng,
        radius: filters.radius,
        sort: filters.sort,
        subject: searchSubject,
      }));
    } else if (!locationLoading) {
      dispatch(fetchAllTutors({ subject: searchSubject }));
    }
  }, [dispatch, userLocation, locationLoading, filters.radius, filters.sort, searchSubject]);

  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="section-title">Find Tutors</h1>
            <p className="section-subtitle">
              {tutors.length} tutors found {userLocation ? 'nearby' : ''}
            </p>
          </div>

          {/* View toggle */}
          <div className="flex items-center bg-dark-800 rounded-xl p-1 border border-dark-700">
            {['list', 'split', 'map'].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === mode
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                {mode === 'list' ? '📋' : mode === 'map' ? '🗺️' : '📋🗺️'}
                <span className="ml-1.5 hidden sm:inline capitalize">{mode}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            {/* Subject */}
            <div className="flex-1 min-w-[200px]">
              <label className="input-label">Subject</label>
              <select
                value={searchSubject}
                onChange={(e) => setSearchSubject(e.target.value)}
                className="select-field"
              >
                <option value="">All Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Radius */}
            <div className="w-40">
              <label className="input-label">Radius</label>
              <select
                value={filters.radius}
                onChange={(e) => dispatch(setFilters({ radius: Number(e.target.value) }))}
                className="select-field"
              >
                {RADIUS_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="w-48">
              <label className="input-label">Sort By</label>
              <select
                value={filters.sort}
                onChange={(e) => dispatch(setFilters({ sort: e.target.value }))}
                className="select-field"
              >
                {SORT_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading || locationLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size="lg" text="Finding tutors near you..." />
          </div>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'split' ? 'lg:grid-cols-2' : ''
          }`}>
            {/* List View */}
            {viewMode !== 'map' && (
              <div className={`space-y-4 ${viewMode === 'list' ? 'max-w-3xl mx-auto w-full' : ''}`}>
                {tutors.length === 0 ? (
                  <div className="glass-card p-12 text-center">
                    <p className="text-4xl mb-3">🔍</p>
                    <p className="text-white font-semibold mb-2">No tutors found</p>
                    <p className="text-dark-400 text-sm">Try increasing the search radius or changing filters</p>
                  </div>
                ) : (
                  tutors.map((tutor) => (
                    <TutorCard
                      key={tutor._id}
                      tutor={tutor}
                      showDistance={!!userLocation}
                    />
                  ))
                )}
              </div>
            )}

            {/* Map View */}
            {viewMode !== 'list' && (
              <div className={`${viewMode === 'map' ? 'h-[calc(100vh-250px)]' : 'h-[600px]'} sticky top-24`}>
                <MapView
                  tutors={tutors}
                  userLocation={userLocation}
                  className="h-full"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FindTutors;
