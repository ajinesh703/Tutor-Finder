// services/reviewService.js - Review API calls
import api from './api';

const reviewService = {
  create: (data) => api.post('/reviews', data),
  getTutorReviews: (tutorId, params) =>
    api.get(`/reviews/tutor/${tutorId}`, { params }),
};

export default reviewService;
