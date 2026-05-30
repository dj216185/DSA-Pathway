import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL !== undefined 
  ? import.meta.env.VITE_API_URL 
  : (import.meta.env.MODE === 'production' ? '' : 'http://localhost:5000');


const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add error logging for network issues
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Network error:', error);
    return Promise.reject(error);
  }
);

// --- Auth ---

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

// --- Questions ---

export const fetchQuestion = async (platform, questionId) => {
  const response = await api.post('/api/questions/fetch', {
    platform,
    question_id: questionId,
  });
  return response.data;
};

export const getRandomQuestion = async () => {
  const response = await api.post('/api/questions/fetch', { random: true });
  return response.data;
};

// --- User Progress ---

export const getUserProgress = async () => {
  const response = await api.get('/api/user/progress');
  return response.data;
};

export const visitQuestion = async (question) => {
  const response = await api.post('/api/user/visit-question', { question });
  return response.data;
};

export const completeQuestion = async (questionId) => {
  const response = await api.post('/api/user/complete-question', {
    question_id: questionId,
  });
  return response.data;
};

export const updateQuestionScore = async (questionId, score) => {
  const response = await api.post('/api/user/update-score', {
    question_id: questionId,
    score,
  });
  return response.data;
};

// --- Resume & Recent ---

export const getLastQuestion = async () => {
  const response = await api.get('/api/user/last-question');
  return response.data;
};

export const getRecentQuestions = async (limit = 5) => {
  const response = await api.get(`/api/user/recent-questions?limit=${limit}`);
  return response.data;
};

export const getTopics = async (limit = 6) => {
  const response = await api.get(`/api/topics?limit=${limit}`);
  return response.data;
};

export const saveSelfAssessment = async (questionId, assessment) => {
  const response = await api.post('/api/user/self-assessment', {
    question_id: questionId,
    assessment,
  });
  return response.data;
};

export const getDueReviews = async () => {
  const response = await api.get('/api/user/due-reviews');
  return response.data;
};

export const completeReview = async (questionId, difficulty) => {
  const response = await api.post('/api/user/complete-review', {
    question_id: questionId,
    difficulty,
  });
  return response.data;
};

// --- Learning Sessions ---

export const submitIntuition = async (question, intuition, code = '') => {
  const response = await api.post('/api/learning/submit-intuition', {
    question,
    intuition,
    code,
  });
  return response.data;
};

export const runCode = async (code, language = 'python', input = '') => {
  const response = await api.post('/api/run-code', {
    code,
    language,
    input
  });
  return response.data;
};

export const exploreConcept = async (concept, context) => {
  const response = await api.post('/api/learning/explore-concept', {
    concept,
    context,
  });
  return response.data;
};

export const getPracticeQuestions = async (concept, difficulty) => {
  const response = await api.post('/api/learning/practice-questions', {
    concept,
    difficulty,
  });
  return response.data;
};

export const explainCode = async (code, lineRange, questionContext) => {
  const response = await api.post('/api/learning/explain-code', {
    code,
    line_range: lineRange,
    question_context: questionContext,
  });
  return response.data;
};

export const generateSystemDesign = async (topic, force = false) => {
  const response = await api.post('/api/learning/generate-system-design', {
    topic,
    force,
  });
  return response.data;
};

// --- Community Marketplace ---

export const listCommunityDesigns = async (sort = 'recent') => {
  const response = await api.get(`/api/community/designs?sort=${sort}`);
  return response.data;
};

export const getCommunityDesign = async (designId) => {
  const response = await api.get(`/api/community/designs/${designId}`);
  return response.data;
};

export const publishCommunityDesign = async (design) => {
  const response = await api.post('/api/community/publish', { design });
  return response.data;
};

export const likeCommunityDesign = async (designId) => {
  const response = await api.post(`/api/community/designs/${designId}/like`);
  return response.data;
};

// --- Session Caching ---

export const saveLearningSession = async (questionId, question, session) => {
  const response = await api.post('/api/user/save-session', {
    question_id: questionId,
    question,
    session,
  });
  return response.data;
};

export const getCachedSession = async (questionId) => {
  const response = await api.get(`/api/user/cached-session/${questionId}`);
  return response.data;
};
