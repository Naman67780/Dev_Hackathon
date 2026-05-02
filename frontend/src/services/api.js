import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const summarize = async (data) => {
  const response = await api.post('/summarize', data);
  return response.data;
};

export const generateQuiz = async (data) => {
  const response = await api.post('/generate-quiz', data);
  return response.data;
};

export const generateFlashcards = async (data) => {
  const response = await api.post('/flashcards', data);
  return response.data;
};

export const generateStudyPlan = async (data) => {
  const response = await api.post('/study-plan', data);
  return response.data;
};

export const analyzeWeakness = async (data) => {
  const response = await api.post('/analyze-weakness', data);
  return response.data;
};

export default api;
