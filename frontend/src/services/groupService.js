// services/groupService.js - Group API calls
import api from './api';

const groupService = {
  getGroups: () => api.get('/groups'),
  discoverGroups: () => api.get('/groups/discover'),
  getById: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post('/groups', data),
  join: (id) => api.post(`/groups/${id}/join`),
  leave: (id) => api.post(`/groups/${id}/leave`),
  update: (id, data) => api.put(`/groups/${id}`, data),
  delete: (id) => api.delete(`/groups/${id}`),
};

export default groupService;
