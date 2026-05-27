import express from 'express';
import { generateQuestionsAI, createAIQuiz } from '../controllers/aiController.js';
import authenticate from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Protected routes - faculty only
router.post(
  '/generate',
  authenticate,
  authorize('faculty'),
  generateQuestionsAI
);

router.post(
  '/create-quiz',
  authenticate,
  authorize('faculty'),
  createAIQuiz
);

export default router;
