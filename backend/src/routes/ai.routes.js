import express from 'express';
import {
  summarize,
  generateQuiz,
  generateFlashcards,
  generateStudyPlan,
  analyzeWeakness,
} from '../controllers/ai.controller.js';

const router = express.Router();

router.post('/summarize', summarize);
router.post('/generate-quiz', generateQuiz);
router.post('/flashcards', generateFlashcards);
router.post('/study-plan', generateStudyPlan);
router.post('/analyze-weakness', analyzeWeakness);

export default router;
