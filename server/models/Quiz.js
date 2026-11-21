const mongoose = require('mongoose');

const SUBJECTS    = ['JavaScript','React','Node.js','MongoDB','MySQL','Python','HTML','CSS','Custom'];
const LANGUAGES   = ['English','Tamil','Both'];
const DIFFICULTIES = ['Easy','Medium','Hard'];
const SOURCE_TYPES = ['pdf','docx','txt','url'];

const quizSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: 150,
    },
    subject:       { type: String, enum: SUBJECTS,     required: true },
    language:      { type: String, enum: LANGUAGES,    default: 'English' },
    difficulty:    { type: String, enum: DIFFICULTIES, required: true },
    questionCount: { type: Number, required: true, min: 5, max: 60 },
    sourceType:    { type: String, enum: SOURCE_TYPES, required: true },
    sourceInfo:    {
      originalName: String,
      url:          String,
    },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    attemptCount:  { type: Number, default: 0 },
  },
  { timestamps: true }
);

quizSchema.index({ user: 1, createdAt: -1 });
quizSchema.index({ user: 1, subject: 1  });

module.exports = mongoose.model('Quiz', quizSchema);
