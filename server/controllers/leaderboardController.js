import mongoose from 'mongoose';
import Result from '../models/Result.js';
import User from '../models/User.js';

// =============================================
// STEP 1: PER-QUIZ LEADERBOARD
// =============================================
export const getQuizLeaderboard = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { sort = 'desc', username = '' } = req.query; // default: highest to lowest

    // Validate sort parameter
    const sortOrder = sort === 'asc' ? 1 : -1; // -1 for descending, 1 for ascending

    // Build aggregation pipeline to allow filtering by username
    const pipeline = [
      { $match: { quiz: typeof quizId === 'string' ? new mongoose.Types.ObjectId(quizId) : quizId } },
      {
        $lookup: {
          from: 'users',
          localField: 'student',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $addFields: {
          studentName: { $concat: ['$student.firstName', ' ', '$student.lastName'] },
        },
      },
    ];

    if (username && username.trim()) {
      pipeline.push({
        $match: { studentName: { $regex: username.trim(), $options: 'i' } },
      });
    }

    pipeline.push({ $sort: { score: sortOrder } });

    pipeline.push({
      $project: {
        _id: 0,
        studentName: 1,
        score: 1,
        correctAnswers: 1,
        totalQuestions: 1,
        timeTaken: 1,
      },
    });

    const leaderboard = await Result.aggregate(pipeline);

    const formattedLeaderboard = leaderboard;

    res.status(200).json({
      success: true,
      count: formattedLeaderboard.length,
      leaderboard: formattedLeaderboard,
    });
  } catch (error) {
    console.error('Leaderboard Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz leaderboard',
      error: error.message,
    });
  }
};

// =============================================
// STEP 2: OVERALL LEADERBOARD
// =============================================
export const getOverallLeaderboard = async (req, res) => {
  try {
    const { sort = 'desc', username = '' } = req.query; // default: highest to lowest

    // Validate sort parameter
    const sortOrder = sort === 'asc' ? 1 : -1;

    // Use MongoDB aggregation to calculate total scores per student
    const leaderboard = await Result.aggregate([
      // Group by student and sum their scores
      {
        $group: {
          _id: '$student', // Group by student ID
          totalScore: { $sum: '$score' }, // Sum all scores
          attemptCount: { $sum: 1 }, // Count attempts
          averageScore: { $avg: '$score' }, // Calculate average
        },
      },
      // Sort by total score
      {
        $sort: { totalScore: sortOrder },
      },
      // Lookup student details
      {
        $lookup: {
          from: 'users', // User collection name
          localField: '_id',
          foreignField: '_id',
          as: 'studentDetails',
        },
      },
      // Unwind the student details array
      {
        $unwind: '$studentDetails',
      },
      // Optional username filter (case-insensitive partial match)
      ...(username && username.trim()
        ? [
            {
              $match: {
                $or: [
                  { 'studentDetails.firstName': { $regex: username.trim(), $options: 'i' } },
                  { 'studentDetails.lastName': { $regex: username.trim(), $options: 'i' } },
                  {
                    $expr: {
                      $regexMatch: {
                        input: { $concat: ['$studentDetails.firstName', ' ', '$studentDetails.lastName'] },
                        regex: username.trim(),
                        options: 'i',
                      },
                    },
                  },
                ],
              },
            },
          ]
        : []),
      // Project only the fields we need
      {
        $project: {
          _id: 0,
          studentName: {
            $concat: [
              '$studentDetails.firstName',
              ' ',
              '$studentDetails.lastName',
            ],
          },
          totalScore: 1,
          attemptCount: 1,
          averageScore: { $round: ['$averageScore', 2] }, // Round to 2 decimals
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      leaderboard: leaderboard,
    });
  } catch (error) {
    console.error('Overall Leaderboard Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch overall leaderboard',
      error: error.message,
    });
  }
};
