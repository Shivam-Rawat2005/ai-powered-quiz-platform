import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    answers: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        selectedAnswer: String,
        correctAnswer: String,
        isCorrect: Boolean,
        question: String,
        options: [String],
      },
    ],
    totalQuestions: {
      type: Number,
      required: true,
    },
    correctAnswers: {
      type: Number,
      required: true,
    },
    wrongAnswers: {
      type: Number,
      required: true,
    },
    unattempted: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number, // percentage
      required: true,
    },
    timeTaken: {
      type: Number, // in seconds
      default: 0,
    },
    status: {
      type: String,
      enum: ['pass', 'fail', 'pending'],
      default: 'pending',
    },
    feedback: {
      type: String,
      default: '',
    },
    topicWisePerformance: [
      {
        topic: String,
        correct: Number,
        total: Number,
        percentage: Number,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Result', resultSchema);
