import express from 'express';
import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  getMyQuizzes,
  publishQuiz,
} from '../controllers/quizController.js';
import authenticate from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllQuizzes);
router.get('/:id', getQuizById);

// Protected routes
router.post('/', authenticate, authorize('faculty'), createQuiz);
router.get('/user/my-quizzes', authenticate, getMyQuizzes);
router.put('/:id', authenticate, authorize('faculty'), updateQuiz);
router.delete('/:id', authenticate, authorize('faculty'), deleteQuiz);
router.patch('/:id/publish', authenticate, authorize('faculty'), publishQuiz);

export default router;
