import express from 'express';
import {
  submitQuizAttempt,
  getStudentResults,
  getResultById,
  getStudentStats,
} from '../controllers/resultController.js';
import authenticate from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Protected routes
router.post('/submit', authenticate, authorize('student'), submitQuizAttempt);
router.get('/my-results', authenticate, authorize('student'), getStudentResults);
router.get('/stats', authenticate, authorize('student'), getStudentStats);
router.get('/:id', authenticate, getResultById);

export default router;
