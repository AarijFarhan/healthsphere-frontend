import api from './client';

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: {
    email: string;
    password: string;
    role: string;
    fullName?: string;
    dob?: string;
    gender?: string;
    specialty?: string;
    facilityName?: string;
  }) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
};

export const patientsApi = {
  list: (params?: any) => api.get('/patients', { params }),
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
  pendingCount: () => api.get('/appointments/pending-count'),
  create: (data: any) => api.post('/appointments', data),
  update: (id: string, data: any) => api.patch(`/appointments/${id}`, data),
};

export const documentsApi = {
  upload: (patientId: string, formData: FormData) =>
    api.post(`/patients/${patientId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  list: (patientId: string) => api.get(`/patients/${patientId}/documents`),
  get: (id: string) => api.get(`/documents/${id}`),
  runOcr: (id: string) => api.post(`/documents/${id}/ocr`),
  remove: (id: string) => api.delete(`/documents/${id}`),
};

export const cliniciansApi = {
  list: () => api.get('/clinicians'),
  getPatients: (id: string, params?: any) =>
    api.get(`/clinicians/${id}/patients`, { params }),
  addNote: (patientId: string, noteText: string) =>
    api.post(`/patients/${patientId}/notes`, { noteText }),
  getNotes: (patientId: string) => api.get(`/patients/${patientId}/notes`),
  analytics: (id: string) => api.get(`/clinicians/${id}/analytics`),
  analyticsKpis: (id: string) => api.get(`/clinicians/${id}/analytics/kpis`),
};

export const medicationsApi = {
  list: (patientId: string) => api.get(`/patients/${patientId}/medications`),
  reminders: (patientId: string) =>
    api.get(`/patients/${patientId}/medication-reminders`, { params: { limit: 100 } }),
  createReminder: (patientId: string, data: any) =>
    api.post(`/patients/${patientId}/medication-reminders`, data),
  updateReminder: (id: string, data: any) =>
    api.patch(`/medication-reminders/${id}`, data),
  deleteReminder: (id: string) => api.delete(`/medication-reminders/${id}`),
  checkInteractions: (medications: string[]) =>
    api.post('/medications/check-interactions', { medications }),
};

export const symptomsApi = {
  list: (patientId: string) =>
    api.get(`/patients/${patientId}/symptoms`, { params: { limit: 100 } }),
  create: (patientId: string, data: any) =>
    api.post(`/patients/${patientId}/symptoms`, data),
  analysis: (patientId: string) =>
    api.get(`/patients/${patientId}/symptoms/analysis`),
};

export const reportsApi = {
  list: (patientId: string) =>
    api.get(`/patients/${patientId}/reports`, { params: { limit: 100 } }),
  get: (id: string) => api.get(`/reports/${id}`),
  create: (patientId: string, type: string) =>
    api.post(`/patients/${patientId}/reports`, null, { params: { type } }),
};

export const notificationsApi = {
  list: () => api.get('/notifications', { params: { limit: 100 } }),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const facilitiesApi = {
  list: () => api.get('/facilities', { params: { limit: 100 } }),
};

export const aiApi = {
  chat: (data: { message: string; sessionId?: string }) =>
    // AI replies can take longer than the default timeout
    api.post('/ai/chat', data, { timeout: 45000 }),
  sessions: () => api.get('/ai/sessions', { params: { limit: 100 } }),
  messages: (sessionId: string) =>
    api.get(`/ai/sessions/${sessionId}/messages`, { params: { limit: 100 } }),
};

export const adminApi = {
  metrics: () => api.get('/admin/metrics'),
  resource: (resource: string, params?: any) =>
    api.get(`/admin/resources/${resource}`, { params }),
};
