import mongoose from 'mongoose';

const scheduledTestSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Please provide scheduled date'],
    },
    duration: {
      type: Number, // in minutes
      default: 60,
    },
    assignedStudents: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        status: {
          type: String,
          enum: ['pending', 'completed', 'missed'],
          default: 'pending',
        },
        attempt: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Result',
          default: null,
        },
      },
    ],
    description: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    totalStudents: {
      type: Number,
      default: 0,
    },
    completedCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('ScheduledTest', scheduledTestSchema);
