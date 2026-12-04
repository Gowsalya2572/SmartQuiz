// import axios from 'axios';
// import useAuthStore from '../store/authStore';

// const api = axios.create({
//   baseURL: "https://smart-quiz-backend.vercel.app/api",
//   // headers: { 'Content-Type': 'application/json' },
//   timeout: 60000, // 60s for AI generation calls
// });

// // Attach token from store to every request
// api.interceptors.request.use(
//   (config) => {
//     const token = useAuthStore.getState().getToken();
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Global response error handling
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       useAuthStore.getState().logout();
//       window.location.href = '/login';
//     }
//     const message =
//       error.response?.data?.message ||
//       error.message ||
//       'Something went wrong';
//     return Promise.reject(new Error(message));
//   }
// );

// export default api;


import axios from 'axios';
import useAuthStore from '../store/authStore';

const api = axios.create({
  baseURL: 'https://smart-quiz-backend.vercel.app/api',
  timeout: 60000,
});

// Attach token from store to every request
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Global response error handling
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       useAuthStore.getState().logout();
//       window.location.href = '/login';
//     }

//     const message =
//       error.response?.data?.message ||
//       error.message ||
//       'Something went wrong';

//     return Promise.reject(new Error(message));
//   }
// );

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API ERROR:', error.response?.data);
    console.error('STATUS:', error.response?.status);

    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
