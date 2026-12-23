import api from './api';

export const authService = {
  login: async (credentials) => api.post('/auth/login', credentials),
  refresh: async () => api.post('/auth/refresh'),
  logout: async () => api.post('/auth/logout'),
  getMe: async () => api.get('/auth/me'),
  changePassword: async (data) => api.post('/auth/change-password', data),
  forgotPassword: async (email) => api.post('/auth/forgot-password', { email }),
  sendOtp: async (email) => api.post('/auth/send-otp', { email }),
  checkOtp: async (email, otp) => api.post('/auth/check-otp', { email, otp }),
  verifyOtpAndReset: async (data) => api.post('/auth/verify-otp-reset', data),
};
