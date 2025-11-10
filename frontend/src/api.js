import axios from 'axios';

// Use environment variable for API URL
// In production, this will be set to your Render backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Authentication APIs
export const signup = async (username, email, password) => {
  const response = await api.post('/api/auth/signup', { username, email, password });
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post('/api/auth/login', { email, password });
  return response.data;
};

export const verifyToken = async () => {
  const response = await api.get('/api/auth/verify');
  return response.data;
};

// User Progress APIs
export const getUserProgress = async () => {
  const response = await api.get('/api/user/progress');
  return response.data;
};

export const visitQuestion = async (question) => {
  const response = await api.post('/api/user/visit-question', { question });
  return response.data;
};

export const completeQuestion = async (questionId) => {
  const response = await api.post('/api/user/complete-question', { question_id: questionId });
  return response.data;
};

// Question APIs
export const fetchQuestion = async (platform, questionId) => {
  const response = await api.post('/api/questions/fetch', { platform, question_id: questionId });
  return response.data;
};

export const getRandomQuestion = async () => {
  const response = await api.post('/api/questions/fetch', { random: true });
  return response.data;
};

export const submitIntuition = async (question, intuition) => {
  const response = await api.post('/api/learning/submit-intuition', { question, intuition });
  return response.data;
};

export const exploreConcept = async (concept, context = {}) => {
  const response = await api.post('/api/learning/explore-concept', { concept, context });
  return response.data;
};

export const getPracticeQuestions = async (concept, difficulty = 'easy') => {
  const response = await api.post('/api/learning/practice-questions', { concept, difficulty });
  return response.data;
};

export const explainCode = async (code, lineRange, questionContext = {}) => {
  const response = await api.post('/api/learning/explain-code', { 
    code, 
    line_range: lineRange,
    question_context: questionContext 
  });
  return response.data;
};

export default api;
