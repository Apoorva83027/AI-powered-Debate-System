import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Attach JWT token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('debate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally — clear storage and redirect to login
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const isAuthEndpoint =
        err.config?.url?.includes('/api/auth/login') ||
        err.config?.url?.includes('/api/auth/signup');
      if (!isAuthEndpoint) {
        localStorage.removeItem('debate_token');
        localStorage.removeItem('debate_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) =>
    API.post('/auth/signup', data),
  login: (data) =>
    API.post('/auth/login', data),
  me: () =>
    API.get('/auth/me'),
};

// ── Debates ──────────────────────────────────────────────────────────
export const debatesAPI = {
  create: (data) => API.post('/debates/', data),
  list:   ()     => API.get('/debates/'),
  get:    (id)   => API.get(`/debates/${id}`),
  end:    (id)   => API.patch(`/debates/${id}/end`),
};

// ── Messages ─────────────────────────────────────────────────────────
export const messagesAPI = {
  send: (debateId, content) =>
    API.post(`/messages/${debateId}/send`, { content }),
  aiOpen: (debateId) =>
    API.post(`/messages/${debateId}/ai-open`),
  transcribe: (audioBlob) => {
    const form = new FormData();
    form.append('audio', audioBlob, 'recording.webm');
    return API.post('/messages/transcribe', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

};

// ── Evaluation ───────────────────────────────────────────────────────
export const evaluationAPI = {
  run: (debateId) => API.post(`/evaluate/${debateId}`),
  get: (debateId) => API.get(`/evaluate/${debateId}`),
};

export default API;
