import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  getCurrentUser,
} from '../controllers/authController.js';
import authenticate from '../middleware/authMiddleware.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('confirmPassword')
      .notEmpty()
      .withMessage('Confirm password is required'),
    body('role')
      .isIn(['student', 'faculty'])
      .withMessage('Role must be student or faculty'),
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  login
);

router.get('/me', authenticate, getCurrentUser);

export default router;
