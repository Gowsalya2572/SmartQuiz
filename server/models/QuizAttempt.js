const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    user: {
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
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
        selectedOption: { type: String, default: null }, // null = unanswered
      },
    ],
    score:          { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true },
    correct:        { type: Number, required: true, default: 0 },
    incorrect:      { type: Number, required: true, default: 0 },
    unanswered:     { type: Number, required: true, default: 0 },
    percentage:     { type: Number, required: true, min: 0, max: 100 },
    timeTaken:      { type: Number, default: null }, // seconds
    completedAt:    { type: Date,   default: Date.now },
  },
  { timestamps: true }
);

quizAttemptSchema.index({ user: 1, completedAt: -1 });
quizAttemptSchema.index({ quiz: 1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
