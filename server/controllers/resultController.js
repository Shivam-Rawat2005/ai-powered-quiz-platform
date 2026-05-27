import Result from '../models/Result.js';
import Quiz from '../models/Quiz.js';

export const submitQuizAttempt = async (req, res) => {
  try {
    const { quizId, answers, timeTaken } = req.body;

    if (!quizId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Quiz ID and answers are required',
      });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found',
      });
    }

    // Calculate score
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let unattempted = 0;

    const processedAnswers = answers.map((answer) => {
      const question = quiz.questions.find(
        (q) => q._id.toString() === answer.questionId
      );

      if (!question) {
        return null;
      }

      let isCorrect = false;
      if (answer.selectedAnswer) {
        isCorrect = answer.selectedAnswer === question.correctAnswer;
        if (isCorrect) correctAnswers++;
        else wrongAnswers++;
      } else {
        unattempted++;
      }

      return {
        questionId: question._id,
        selectedAnswer: answer.selectedAnswer || null,
        correctAnswer: question.correctAnswer,
        isCorrect,
        question: question.question,
        options: question.options,
      };
    });

    const score = (correctAnswers / quiz.questions.length) * 100;
    const status = score >= quiz.passingScore ? 'pass' : 'fail';

    // Calculate topic-wise performance
    const topicWisePerformance = [];
    const topics = {};

    quiz.questions.forEach((question, index) => {
      const answer = answers[index];
      if (!topics[question.topic]) {
        topics[question.topic] = { correct: 0, total: 0 };
      }
      topics[question.topic].total++;

      if (answer?.selectedAnswer === question.correctAnswer) {
        topics[question.topic].correct++;
      }
    });

    Object.keys(topics).forEach((topic) => {
      topicWisePerformance.push({
        topic,
        correct: topics[topic].correct,
        total: topics[topic].total,
        percentage: (topics[topic].correct / topics[topic].total) * 100,
      });
    });

    const result = new Result({
      student: req.user.id,
      quiz: quizId,
      answers: processedAnswers.filter((a) => a !== null),
      totalQuestions: quiz.questions.length,
      correctAnswers,
      wrongAnswers,
      unattempted,
      score,
      timeTaken: timeTaken || 0,
      status,
      topicWisePerformance,
    });

    await result.save();

    // Increment quiz attempts
    quiz.attempts += 1;
    await quiz.save();

    res.status(201).json({
      success: true,
      message: 'Quiz attempt submitted successfully',
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to submit quiz attempt',
      error: error.message,
    });
  }
};

export const getStudentResults = async (req, res) => {
  try {
    const results = await Result.find({ student: req.user.id })
      .populate('quiz', 'title topic difficulty')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch results',
      error: error.message,
    });
  }
};

export const getResultById = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id).populate(
      'quiz',
      'title description topic'
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found',
      });
    }

    // Check authorization
    if (result.student.toString() !== req.user.id && req.user.role !== 'faculty') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this result',
      });
    }

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch result',
      error: error.message,
    });
  }
};

export const getStudentStats = async (req, res) => {
  try {
    const results = await Result.find({ student: req.user.id });

    if (results.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          totalAttempts: 0,
          averageScore: 0,
          passCount: 0,
          failCount: 0,
          totalTimeSpent: 0,
        },
      });
    }

    const totalAttempts = results.length;
    const averageScore =
      results.reduce((sum, r) => sum + r.score, 0) / totalAttempts;
    const passCount = results.filter((r) => r.status === 'pass').length;
    const failCount = results.filter((r) => r.status === 'fail').length;
    const totalTimeSpent = results.reduce((sum, r) => sum + r.timeTaken, 0);

    res.status(200).json({
      success: true,
      stats: {
        totalAttempts,
        averageScore: parseFloat(averageScore.toFixed(2)),
        passCount,
        failCount,
        totalTimeSpent,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
      error: error.message,
    });
  }
};
