// pages/Profile.jsx - User profile management
import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import useAuth from '../hooks/useAuth';
import { updateProfile, getMe } from '../store/slices/authSlice';
import useGeolocation from '../hooks/useGeolocation';
import tutorService from '../services/tutorService';
import Avatar from '../components/ui/Avatar';
import { SUBJECTS, DAYS } from '../utils/constants';

const Profile = () => {
  const dispatch = useDispatch();
  const { user, isTutor, tutorProfile } = useAuth();
  const { location: geoLocation } = useGeolocation();

  const [formData, setFormData] = useState({
    name: '',
    interests: [],
    preferredSubjects: [],
    lat: '',
    lng: '',
  });
  const [tutorData, setTutorData] = useState({
    subjects: [],
    experience: 0,
    price: 0,
    bio: '',
    availability: [],
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        interests: user.interests || [],
        preferredSubjects: user.preferredSubjects || [],
        lat: user.location?.coordinates?.[1] || geoLocation?.lat || '',
        lng: user.location?.coordinates?.[0] || geoLocation?.lng || '',
      });
    }
    if (tutorProfile) {
      setTutorData({
        subjects: tutorProfile.subjects || [],
        experience: tutorProfile.experience || 0,
        price: tutorProfile.price || 0,
        bio: tutorProfile.bio || '',
        availability: tutorProfile.availability || [],
      });
    }
  }, [user, tutorProfile, geoLocation]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const toggleSubject = (subject, field) => {
    if (isTutor) {
      setTutorData((prev) => ({
        ...prev,
        subjects: prev.subjects.includes(subject)
          ? prev.subjects.filter((s) => s !== subject)
          : [...prev.subjects, subject],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: prev[field].includes(subject)
          ? prev[field].filter((s) => s !== subject)
          : [...prev[field], subject],
      }));
    }
  };

  const addAvailability = () => {
    setTutorData((prev) => ({
      ...prev,
      availability: [...prev.availability, { day: 'Monday', startTime: '09:00', endTime: '17:00' }],
    }));
  };

  const removeAvailability = (index) => {
    setTutorData((prev) => ({
      ...prev,
      availability: prev.availability.filter((_, i) => i !== index),
    }));
  };

  const updateAvailability = (index, field, value) => {
    setTutorData((prev) => ({
      ...prev,
      availability: prev.availability.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      // Update user profile
      const fd = new FormData();
      fd.append('name', formData.name);
      fd.append('lat', formData.lat);
      fd.append('lng', formData.lng);
      if (avatarFile) fd.append('file', avatarFile);
      if (!isTutor) {
        fd.append('interests', JSON.stringify(formData.interests));
        fd.append('preferredSubjects', JSON.stringify(formData.preferredSubjects));
      }
      await dispatch(updateProfile(fd));

      // Update tutor profile if tutor
      if (isTutor) {
        await tutorService.updateProfile({
          ...tutorData,
          lat: formData.lat,
          lng: formData.lng,
        });
      }

      dispatch(getMe());
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const useCurrentLocation = () => {
    if (geoLocation) {
      setFormData((prev) => ({
        ...prev,
        lat: geoLocation.lat,
        lng: geoLocation.lng,
      }));
    }
  };

  return (
    <div className="page-container">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <h1 className="section-title mb-6">Edit Profile</h1>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="glass-card p-6 flex items-center gap-6">
            <div className="relative">
              <Avatar src={avatarPreview || user?.avatar} name={user?.name} size="xl" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-500 transition-colors shadow-lg"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{user?.name}</h2>
              <p className="text-sm text-dark-400">{user?.email}</p>
              <span className={`badge mt-2 ${isTutor ? 'badge-accent' : 'badge-primary'}`}>{user?.role}</span>
            </div>
          </div>

          {/* Basic Info */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Basic Information</h3>
            <div>
              <label className="input-label">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                  className="input-field"
                  placeholder="28.6139"
                />
              </div>
              <div>
                <label className="input-label">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={formData.lng}
                  onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                  className="input-field"
                  placeholder="77.2090"
                />
              </div>
            </div>
            <button type="button" onClick={useCurrentLocation} className="btn-ghost text-sm text-primary-400">
              📍 Use current location
            </button>
          </div>

          {/* Subjects */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-3">
              {isTutor ? 'Subjects You Teach' : 'Subjects of Interest'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((subject) => {
                const selected = isTutor
                  ? tutorData.subjects.includes(subject)
                  : formData.preferredSubjects.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => toggleSubject(subject, 'preferredSubjects')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      selected
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700 border border-dark-600'
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tutor-specific fields */}
          {isTutor && (
            <>
              <div className="glass-card p-6 space-y-4">
                <h3 className="text-lg font-semibold text-white">Tutor Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Experience (years)</label>
                    <input
                      type="number"
                      min="0"
                      value={tutorData.experience}
                      onChange={(e) => setTutorData({ ...tutorData, experience: parseInt(e.target.value) || 0 })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="input-label">Price per Hour (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={tutorData.price}
                      onChange={(e) => setTutorData({ ...tutorData, price: parseInt(e.target.value) || 0 })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="input-label">Bio</label>
                  <textarea
                    value={tutorData.bio}
                    onChange={(e) => setTutorData({ ...tutorData, bio: e.target.value })}
                    rows={4}
                    className="input-field resize-none"
                    placeholder="Tell students about yourself, your teaching style, and qualifications..."
                    maxLength={1000}
                  />
                </div>
              </div>

              {/* Availability */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Availability</h3>
                  <button type="button" onClick={addAvailability} className="btn-ghost text-sm text-primary-400">
                    + Add Slot
                  </button>
                </div>
                <div className="space-y-3">
                  {tutorData.availability.map((slot, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-dark-800/50 rounded-xl">
                      <select
                        value={slot.day}
                        onChange={(e) => updateAvailability(idx, 'day', e.target.value)}
                        className="select-field !w-36"
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) => updateAvailability(idx, 'startTime', e.target.value)}
                        className="input-field !w-32"
                      />
                      <span className="text-dark-400">to</span>
                      <input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) => updateAvailability(idx, 'endTime', e.target.value)}
                        className="input-field !w-32"
                      />
                      <button
                        type="button"
                        onClick={() => removeAvailability(idx)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  {tutorData.availability.length === 0 && (
                    <p className="text-center text-dark-400 text-sm py-4">No availability slots added</p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Message and Save */}
          {message && (
            <div className={`p-3 rounded-xl text-sm ${
              message.includes('success')
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}>
              {message}
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
