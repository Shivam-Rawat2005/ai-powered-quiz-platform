import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Please provide question text'],
    },
    options: {
      type: [String],
      required: [true, 'Please provide options'],
      validate: {
        validator: function (arr) {
          return arr.length === 4;
        },
        message: 'Must have exactly 4 options',
      },
    },
    correctAnswer: {
      type: String,
      required: [true, 'Please provide correct answer'],
    },
    explanation: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    topic: {
      type: String,
      default: 'General',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide quiz title'],
    },
    description: {
      type: String,
      default: '',
    },
    topic: {
      type: String,
      default: 'General',
    },
    questions: [questionSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    timeLimit: {
      type: Number, // in minutes
      default: 30,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'mixed'],
      default: 'medium',
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isScheduled: {
      type: Boolean,
      default: false,
    },
    scheduledFor: {
      type: Date,
      default: null,
    },
    assignedStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    passingScore: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
    generatedByAI: {
      type: Boolean,
      default: false,
    },
    tags: [String],
    attempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Quiz', quizSchema);
