import api from './api';

// ─── Auth ────────────────────────────────────────────────────────
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  getProfile: ()   => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ─── Extraction ──────────────────────────────────────────────────
// export const extractionService = {
//   uploadFile: (formData) =>
//     api.post('/extract/file', formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//       timeout: 120000,
//     }),
//   extractUrl: (url) => api.post('/extract/url', { url }),
// };


// ─── Extraction ──────────────────────────────────────────────────
export const extractionService = {
  uploadFile: (formData) =>
    api.post('/extract/file', formData, {
      // headers: {
      //   'Content-Type': undefined,
      // },
      timeout: 120000,
    }),

  extractUrl: (url) => api.post('/extract/url', { url }),
};


// ─── Quiz ────────────────────────────────────────────────────────
export const quizService = {
  generateQuiz: (data)    => api.post('/quiz/generate', data, { timeout: 120000 }),
  createQuiz:   (data)    => api.post('/quiz', data),
  getQuizzes:   ()        => api.get('/quiz'),
  getQuizById:  (id)      => api.get(`/quiz/${id}`),
  submitQuiz:   (id, answers) => api.post(`/quiz/${id}/submit`, { answers }),
  getAttemptResult: (attemptId) => api.get(`/quiz/attempt/${attemptId}`),
  getHistory:   ()        => api.get('/quiz/history'),
  getDashboard: ()        => api.get('/quiz/dashboard'),
  deleteQuiz:   (id)      => api.delete(`/quiz/${id}`),
};
