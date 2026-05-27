import axios from 'axios';

const API_BASE_URL = '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getCurrentUser: () => apiClient.get('/auth/me'),
};

// Quiz API
export const quizAPI = {
  getAllQuizzes: () => apiClient.get('/quizzes'),
  getQuizById: (id) => apiClient.get(`/quizzes/${id}`),
  getMyQuizzes: () => apiClient.get('/quizzes/user/my-quizzes'),
  createQuiz: (data) => apiClient.post('/quizzes', data),
  updateQuiz: (id, data) => apiClient.put(`/quizzes/${id}`, data),
  deleteQuiz: (id) => apiClient.delete(`/quizzes/${id}`),
  publishQuiz: (id) => apiClient.patch(`/quizzes/${id}/publish`),
};

// Results API
export const resultsAPI = {
  submitAttempt: (data) => apiClient.post('/results/submit', data),
  getMyResults: () => apiClient.get('/results/my-results'),
  getResultById: (id) => apiClient.get(`/results/${id}`),
  getStats: () => apiClient.get('/results/stats'),
};

// AI API
export const aiAPI = {
  generateQuestions: (data) => apiClient.post('/ai/generate', data),
  createAIQuiz: (data) => apiClient.post('/ai/create-quiz', data),
};

export default apiClient;
