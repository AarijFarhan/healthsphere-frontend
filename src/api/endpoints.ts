import api from './client';

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (email: string, password: string, role: string) =>
    api.post('/auth/register', { email, password, role }),
  me: () => api.get('/auth/me'),
};

export const patientsApi = {
  get: (id: string) => api.get(`/patients/${id}`),
  update: (id: string, data: any) => api.patch(`/patients/${id}`, data),
  timeline: (id: string) => api.get(`/patients/${id}/timeline`),
  labResults: (id: string, params?: any) =>
    api.get(`/patients/${id}/lab-results`, { params }),
  insights: (id: string) => api.get(`/patients/${id}/insights`),
  generateInsights: (id: string) =>
    api.post(`/patients/${id}/insights/generate`),
  consents: (id: string) => api.get(`/patients/${id}/consents`),
  updateConsent: (patientId: string, facilityId: string, granted: boolean) =>
    api.patch(`/patients/${patientId}/consents`, { facilityId, granted }),
};

export const appointmentsApi = {
  list: () => api.get('/appointments'),
  create: (data: any) => api.post('/appointments', data),
  update: (id: string, data: any) => api.patch(`/appointments/${id}`, data),
};

export const documentsApi = {
  upload: (patientId: string, formData: FormData) =>
    api.post(`/patients/${patientId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  get: (id: string) => api.get(`/documents/${id}`),
};

export const cliniciansApi = {
  getPatients: (id: string, params?: any) =>
    api.get(`/clinicians/${id}/patients`, { params }),
  addNote: (patientId: string, noteText: string) =>
    api.post(`/patients/${patientId}/notes`, { noteText }),
  getNotes: (patientId: string) => api.get(`/patients/${patientId}/notes`),
};

export const adminApi = {
  metrics: () => api.get('/admin/metrics'),
};
