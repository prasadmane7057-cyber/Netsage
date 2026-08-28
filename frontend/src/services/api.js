import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('netsage_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if on login or register
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        // localStorage.removeItem('netsage_token');
      }
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getAllUsers: () => api.get('/auth/users'),
};

// Case Dataset Service
export const caseApi = {
  getCases: (params) => api.get('/cases', { params }),
  getCaseById: (id) => api.get(`/cases/${id}`),
  createCase: (data) => api.post('/cases', data),
  updateCase: (id, data) => api.put(`/cases/${id}`, data),
  deleteCase: (id) => api.delete(`/cases/${id}`),
  seedCases: () => api.post('/cases/seed'),
};

// Diagnostics & Rule Checker Service
export const diagApi = {
  runRuleChecker: (data) => api.post('/diagnostics/run-rule-checker', data),
  runAiDiagnosis: (data) => api.post('/diagnostics/run-ai', data),
  runHybridDiagnosis: (data) => api.post('/diagnostics/run-hybrid', data),
  getCaseDiagnoses: (caseId) => api.get(`/diagnostics/case/${caseId}`),
  getDiagnosisById: (id) => api.get(`/diagnostics/${id}`),
};

// Human-in-the-Loop Reviews & Audit Service
export const reviewApi = {
  submitReview: (data) => api.post('/reviews', data),
  getReviews: (params) => api.get('/reviews', { params }),
  getResponsibleAiLog: () => api.get('/reviews/responsible-ai-log'),
  getStats: () => api.get('/reviews/stats'),
};

// Exports Service URLs
export const exportApi = {
  getCasesCsvUrl: () => `${API_BASE}/exports/cases-csv`,
  getPromptsUrl: () => `${API_BASE}/exports/prompts`,
  getRuleCheckerUrl: () => `${API_BASE}/exports/rule-checker-script`,
  getAuditReportUrl: () => `${API_BASE}/exports/audit-report`,
};

export default api;