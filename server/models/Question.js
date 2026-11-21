const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    question:      { type: String, required: true, trim: true },
    options:       { type: [String], required: true, validate: (v) => v.length === 4 },
    correctAnswer: { type: String, required: true },
    explanation:   { type: String, required: true },
    order:         { type: Number, required: true },
  },
  { timestamps: false }
);

module.exports = mongoose.model('Question', questionSchema);
