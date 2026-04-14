// services/tutorService.js - Tutor API calls
import api from './api';

const tutorService = {
  getNearby: (params) => api.get('/tutors/nearby', { params }),
  getAll: (params) => api.get('/tutors', { params }),
  getById: (id) => api.get(`/tutors/${id}`),
  updateProfile: (data) => api.post('/tutors/profile', data),
  getRecommended: () => api.get('/tutors/recommended/list'),
};

export default tutorService;
