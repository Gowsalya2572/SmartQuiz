const Quiz         = require('../models/Quiz');
const Question     = require('../models/Question');
const QuizAttempt  = require('../models/QuizAttempt');
const { generateQuestions } = require('../services/aiService');

// ─── POST /api/quiz/generate ──────────────────────────────────
// Runs AI generation and returns questions (not saved yet)
exports.generateQuiz = async (req, res, next) => {
  try {
    const { content, subject, language, difficulty, questionCount, title } = req.body;

    if (!content || !subject || !difficulty || !questionCount) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const count = parseInt(questionCount);
    if (![5,10,15,20,30,40,50,60].includes(count)) {
      return res.status(400).json({ success: false, message: 'Invalid question count' });
    }

    const questions = await generateQuestions(content, {
      subject, language: language || 'English', difficulty, questionCount: count,
    });

    if (questions.length < Math.min(5, count)) {
      return res.status(422).json({
        success: false,
        message: `Only ${questions.length} valid questions could be generated from the content. Try providing more detailed source material.`,
      });
    }

    res.json({ success: true, questions, generatedCount: questions.length });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/quiz ───────────────────────────────────────────
// Save a generated quiz + questions to DB
exports.createQuiz = async (req, res, next) => {
  try {
    const {
      title, subject, language, difficulty, questionCount,
      sourceType, sourceInfo, questions,
    } = req.body;

    if (!questions?.length) {
      return res.status(400).json({ success: false, message: 'Questions are required' });
    }

    const quiz = await Quiz.create({
      user: req.user._id,
      title: title || `${subject} Quiz – ${new Date().toLocaleDateString()}`,
      subject, language, difficulty,
      questionCount: questions.length,
      sourceType, sourceInfo,
    });

    const questionDocs = await Question.insertMany(
      questions.map((q, i) => ({
        quiz:          quiz._id,
        question:      q.question,
        options:       q.options,
        correctAnswer: q.correctAnswer,
        explanation:   q.explanation,
        order:         i,
      }))
    );

    quiz.questions = questionDocs.map((q) => q._id);
    await quiz.save();

    res.status(201).json({ success: true, quiz: { _id: quiz._id, title: quiz.title } });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/quiz ────────────────────────────────────────────
exports.getQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ user: req.user._id })
      .sort('-createdAt')
      .select('-questions')
      .lean();
    res.json({ success: true, quizzes });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/quiz/:id ────────────────────────────────────────
// Returns quiz questions WITHOUT correctAnswer (for attempt)
exports.getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).lean();
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const questions = await Question.find({ quiz: quiz._id })
      .sort('order')
      .select('-correctAnswer -explanation') // ← never expose before submission
      .lean();

    res.json({ success: true, quiz, questions });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/quiz/:id/submit ────────────────────────────────
exports.submitQuiz = async (req, res, next) => {
  try {
    const { answers, timeTaken } = req.body; // answers: [{ questionId, selectedOption }]

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    const questions = await Question.find({ quiz: quiz._id }).sort('order').lean();

    let correct = 0, incorrect = 0, unanswered = 0;
    const answerMap = {};
    for (const a of (answers || [])) {
      answerMap[a.questionId] = a.selectedOption;
    }

    const reviewData = questions.map((q) => {
      const selected = answerMap[q._id.toString()] || null;
      let status;
      if (!selected) {
        unanswered++;
        status = 'unanswered';
      } else if (selected === q.correctAnswer) {
        correct++;
        status = 'correct';
      } else {
        incorrect++;
        status = 'wrong';
      }
      return {
        questionId:    q._id,
        question:      q.question,
        options:       q.options,
        correctAnswer: q.correctAnswer,
        explanation:   q.explanation,
        selectedOption: selected,
        status,
      };
    });

    const percentage = parseFloat(((correct / questions.length) * 100).toFixed(1));

    const attempt = await QuizAttempt.create({
      user:          req.user._id,
      quiz:          quiz._id,
      answers:       questions.map((q) => ({
        questionId:     q._id,
        selectedOption: answerMap[q._id.toString()] || null,
      })),
      score:          correct,
      totalQuestions: questions.length,
      correct,
      incorrect,
      unanswered,
      percentage,
      timeTaken: timeTaken || null,
    });

    quiz.attemptCount = (quiz.attemptCount || 0) + 1;
    await quiz.save();

    res.json({
      success: true,
      attempt: {
        _id:            attempt._id,
        score:          correct,
        totalQuestions: questions.length,
        correct,
        incorrect,
        unanswered,
        percentage,
        timeTaken,
      },
      quiz: { _id: quiz._id, title: quiz.title, subject: quiz.subject, difficulty: quiz.difficulty },
      reviewData,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/quiz/attempt/:attemptId ─────────────────────────
exports.getAttemptResult = async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.attemptId)
      .populate('quiz', 'title subject difficulty')
      .lean();

    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found' });
    if (attempt.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    // Rebuild review data
    const questions = await Question.find({ quiz: attempt.quiz._id }).sort('order').lean();
    const answerMap = {};
    for (const a of attempt.answers) {
      answerMap[a.questionId.toString()] = a.selectedOption;
    }

    const reviewData = questions.map((q) => {
      const selected = answerMap[q._id.toString()] || null;
      const status = !selected ? 'unanswered' : selected === q.correctAnswer ? 'correct' : 'wrong';
      return {
        questionId: q._id, question: q.question, options: q.options,
        correctAnswer: q.correctAnswer, explanation: q.explanation,
        selectedOption: selected, status,
      };
    });

    res.json({ success: true, attempt, reviewData });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/quiz/history ────────────────────────────────────
exports.getHistory = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user._id })
      .sort('-completedAt')
      .populate('quiz', 'title subject difficulty questionCount')
      .select('-answers')
      .lean();
    res.json({ success: true, attempts });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/quiz/dashboard ──────────────────────────────────
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [totalQuizzes, attempts, recentAttempts] = await Promise.all([
      Quiz.countDocuments({ user: userId }),
      QuizAttempt.find({ user: userId }).populate('quiz', 'title subject difficulty').lean(),
      QuizAttempt.find({ user: userId })
        .sort('-completedAt')
        .limit(5)
        .populate('quiz', 'title subject difficulty')
        .select('-answers')
        .lean(),
    ]);

    const totalAttempted = attempts.length;
    const avgScore = totalAttempted
      ? parseFloat((attempts.reduce((s, a) => s + a.percentage, 0) / totalAttempted).toFixed(1))
      : 0;

    // Subject-wise stats
    const subjectMap = {};
    for (const a of attempts) {
      const sub = a.quiz?.subject || 'Other';
      if (!subjectMap[sub]) subjectMap[sub] = { total: 0, scoreSum: 0, attempts: 0 };
      subjectMap[sub].attempts++;
      subjectMap[sub].scoreSum += a.percentage;
    }
    const subjectStats = Object.entries(subjectMap).map(([subject, v]) => ({
      subject,
      attempts:   v.attempts,
      avgScore:   parseFloat((v.scoreSum / v.attempts).toFixed(1)),
    }));

    res.json({
      success: true,
      stats: { totalQuizzes, totalAttempted, avgScore },
      subjectStats,
      recentAttempts,
    });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/quiz/:id ─────────────────────────────────────
exports.deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    await Question.deleteMany({ quiz: quiz._id });
    await QuizAttempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();

    res.json({ success: true, message: 'Quiz deleted' });
  } catch (err) {
    next(err);
  }
};
