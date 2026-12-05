import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Flag, Clock, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { quizService } from '../services/quizService';
import ConfirmModal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';

const LETTERS = ['A', 'B', 'C', 'D'];

// ── Countdown timer hook ─────────────────────────────────────
function useTimer(initialSeconds, onExpire) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) { onExpire?.(); return; }
    const id = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [seconds]);

  const fmt = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  return { seconds, formatted: fmt(seconds) };
}

export default function QuizAttemptPage() {
  const { id } = useParams();
  const navigate = useNavigate();
 
  const [quiz, setQuiz]           = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [current, setCurrent]     = useState(0);
  const [answers, setAnswers]     = useState({}); // { questionId: selectedOption }
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting]   = useState(false);
  const [startTime]                   = useState(Date.now());
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME_LIMIT);
  
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await quizService.getQuizById(id);
        setQuiz(data.quiz);
        setQuestions(data.questions);
      } catch (err) {
        toast.error(err.message);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  // Timer: 2 min per question
 const QUESTION_TIME_LIMIT = 120; // 2 minutes

const timeLeft = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

const timerColor =
  secondsLeft <= 30
    ? 'var(--error)'
    : secondsLeft <= 60
    ? 'var(--warning)'
    : 'var(--success)';

  useEffect(() => {
  if (!questions.length || submitting || showConfirm) return;

  setSecondsLeft(QUESTION_TIME_LIMIT);

  const timer = setInterval(() => {
    setSecondsLeft((prev) => Math.max(prev - 1, 0));
  }, 1000);

  return () => clearInterval(timer);
}, [current, questions.length, submitting, showConfirm]);


 useEffect(() => {
  if (!questions.length || secondsLeft !== 0 || submitting) return;

  toast('⏰ Time is up for this question!');

  if (current < questions.length - 1) {
    setCurrent((prev) => prev + 1);
  } else {
    doSubmit();
  }
}, [secondsLeft, current, questions.length, submitting]);

  const doSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setShowConfirm(false);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    try {
      const payload = questions.map((q) => ({
        questionId:     q._id,
        selectedOption: answers[q._id] || null,
      }));
      const { data } = await quizService.submitQuiz(id, payload, timeTaken);
      navigate(`/quiz/${id}/result`, { state: { result: data } });
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center' }}>
        <Spinner size="lg" style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Loading quiz…</p>
      </div>
    </div>
  );

  const q = questions[current];
  const answered  = Object.keys(answers).length;
  const unanswered = questions.length - answered;
  const progress   = (answered / questions.length) * 100;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{quiz?.title}</h2>
          <div style={{ display: 'flex', gap: '.5rem', marginTop: '.375rem' }}>
            <span className="badge badge-primary">{quiz?.subject}</span>
            <span className="badge badge-neutral">{quiz?.difficulty}</span>
          </div>
        </div>
        {/* Timer */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '.5rem',
          background: '#fff', border: `2px solid ${timerColor}`,
          borderRadius: 'var(--radius-md)', padding: '.5rem 1rem',
          boxShadow: `0 0 0 3px ${timerColor}22`,
        }}>
          <Clock size={18} color={timerColor} />
          <span style={{ fontWeight: 800, fontSize: '1.1rem', color: timerColor, fontVariantNumeric: 'tabular-nums' }}>
            {timeLeft}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', color: 'var(--text-secondary)', marginBottom: '.375rem' }}>
          <span>Question {current + 1} of {questions.length}</span>
          <span>{answered} answered · {unanswered} remaining</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Question Card */}
      <div className="card animate-slide-up" key={current}>
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--primary-50)', color: 'var(--primary-700)',
            borderRadius: 'var(--radius-md)', padding: '.25rem .75rem',
            fontSize: '.78rem', fontWeight: 700, marginBottom: '.875rem',
          }}>
            Question {current + 1} / {questions.length}
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: 'normal' }}>
            {q.question}
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {q.options.map((opt, i) => (
            <button
              key={i}
              id={`option-${i}`}
              className={`option-btn ${answers[q._id] === opt ? 'selected' : ''}`}
              onClick={() => setAnswers({ ...answers, [q._id]: opt })}
            >
              <span className="option-letter">{LETTERS[i]}</span>
              <span style={{ flex: 1, textAlign: 'left' }}>{opt}</span>
            </button>
          ))}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', alignItems: 'center' }}>
          <button
            className="btn btn-ghost"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
            id="prev-btn"
          >
            <ChevronLeft size={16} /> Previous
          </button>

          {/* Question dots (mini nav) */}
          <div style={{
            flex: 1, display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center',
          }}>
            {questions.map((qn, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                style={{
                  width: 24, height: 24, borderRadius: 4, border: 'none', cursor: 'pointer',
                  fontSize: '.7rem', fontWeight: 700,
                  background: i === current ? 'var(--primary-600)' : answers[qn._id] ? 'var(--success)' : 'var(--border)',
                  color: i === current || answers[qn._id] ? '#fff' : 'var(--text-muted)',
                  transition: 'all 150ms',
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {current < questions.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setCurrent(current + 1)} id="next-btn">
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              className="btn btn-success"
              onClick={() => setShowConfirm(true)}
              disabled={submitting}
              id="submit-quiz-btn"
            >
              <Flag size={16} /> Submit Quiz
            </button>
          )}
        </div>
      </div>

      {/* Confirm submit modal */}
      <ConfirmModal
        open={showConfirm}
        title="Submit Quiz?"
        onClose={() => setShowConfirm(false)}
        onConfirm={doSubmit}
        confirmText={submitting ? 'Submitting…' : 'Yes, Submit'}
        variant="success"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
          {[
            { label: 'Answered',  val: answered,  color: 'var(--success)' },
            { label: 'Skipped',   val: unanswered, color: 'var(--warning)' },
            { label: 'Total',     val: questions.length, color: 'var(--primary-600)' },
          ].map(({ label, val, color }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.9rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
              <span style={{ fontWeight: 700, color }}>{val}</span>
            </div>
          ))}
        </div>
        {unanswered > 0 && (
          <div style={{ background: '#fef3c7', borderRadius: 'var(--radius-sm)', padding: '.625rem .875rem', display: 'flex', gap: '.5rem', marginTop: '.5rem' }}>
            <AlertTriangle size={16} color="var(--warning)" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: '.8rem', color: '#92400e', margin: 0 }}>
              You have {unanswered} unanswered {unanswered === 1 ? 'question' : 'questions'}. Unanswered questions will be marked incorrect.
            </p>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
