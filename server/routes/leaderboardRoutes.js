import express from 'express';
import {
  getQuizLeaderboard,
  getOverallLeaderboard,
} from '../controllers/leaderboardController.js';

const router = express.Router();

// Per-quiz leaderboard
// GET /api/leaderboard/quiz/:quizId?sort=desc
router.get('/quiz/:quizId', getQuizLeaderboard);

// Overall leaderboard
// GET /api/leaderboard/overall?sort=desc
router.get('/overall', getOverallLeaderboard);

export default router;
