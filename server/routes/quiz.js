const express  = require('express');
const router   = express.Router();
const { protect } = require('../middleware/auth');
const {
  generateQuiz, createQuiz, getQuizzes, getQuizById,
  submitQuiz, getAttemptResult, getHistory, getDashboard, deleteQuiz,
} = require('../controllers/quizController');

// All quiz routes require authentication
router.use(protect);

router.post('/generate',          generateQuiz);
router.post('/',                  createQuiz);
router.get('/',                   getQuizzes);
router.get('/history',            getHistory);
router.get('/dashboard',          getDashboard);
router.get('/attempt/:attemptId', getAttemptResult);
router.get('/:id',                getQuizById);
router.post('/:id/submit',        submitQuiz);
router.delete('/:id',             deleteQuiz);

module.exports = router;
