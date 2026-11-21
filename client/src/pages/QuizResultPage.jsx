import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle, XCircle, MinusCircle, RotateCcw, LayoutDashboard,
  ChevronDown, ChevronUp, Award,
} from 'lucide-react';
import { quizService } from '../services/quizService';
import Spinner from '../components/Spinner';

const STATUS_STYLES = {
  correct:    { bg: '#d1fae5', border: '#6ee7b7', text: '#065f46', icon: <CheckCircle size={16} color="#059669" /> },
  wrong:      { bg: '#fee2e2', border: '#fca5a5', text: '#991b1b', icon: <XCircle size={16} color="#ef4444" /> },
  unanswered: { bg: '#fef3c7', border: '#fcd34d', text: '#92400e', icon: <MinusCircle size={16} color="#f59e0b" /> },
};

const ScoreRing = ({ percentage }) => {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const fill = circ * (percentage / 100);
  const color = percentage >= 70 ? 'var(--success)' : percentage >= 40 ? 'var(--warning)' : 'var(--error)';

  return (
    <div className="score-ring" style={{ width: 180, height: 180 }}>
      <svg width={180} height={180}>
        <circle cx={90} cy={90} r={r} fill="none" stroke="var(--border)" strokeWidth={12} />
        <circle
          cx={90} cy={90} r={r} fill="none"
          stroke={color} strokeWidth={12}
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <div className="score-ring-label">
        <span style={{ fontSize: '2rem', fontWeight: 800, color }}>{percentage}%</span>
        <span style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>Score</span>
      </div>
    </div>
  );
};

export default function QuizResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult]   = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!result);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    if (!result) {
      quizService.getAttemptResult(id).then(({ data }) => {
        setResult({ attempt: data.attempt, reviewData: data.reviewData, quiz: data.attempt.quiz });
        setLoading(false);
      }).catch(() => navigate('/history'));
    }
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Spinner size="lg" />
    </div>
  );

  const { attempt, reviewData, quiz } = result;
  const grade = attempt.percentage >= 90 ? 'A+' : attempt.percentage >= 80 ? 'A' : attempt.percentage >= 70 ? 'B' : attempt.percentage >= 60 ? 'C' : attempt.percentage >= 50 ? 'D' : 'F';
  const gradeColor = attempt.percentage >= 70 ? 'var(--success)' : attempt.percentage >= 50 ? 'var(--warning)' : 'var(--error)';

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Result Header */}
      <div className="card animate-slide-up" style={{
        background: 'linear-gradient(135deg, var(--primary-700) 0%, var(--primary-900) 100%)',
        border: 'none', color: '#fff', marginBottom: '1.5rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem', marginBottom: '.5rem' }}>
              <Award size={22} color="gold" />
              <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>Quiz Completed!</span>
            </div>
            <h2 style={{ color: '#fff', marginBottom: '.5rem' }}>{quiz?.title || 'Quiz Result'}</h2>
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
              {quiz?.subject   && <span className="badge badge-primary" style={{ background: 'rgba(255,255,255,.2)', color: '#fff' }}>{quiz.subject}</span>}
              {quiz?.difficulty && <span className="badge badge-neutral" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>{quiz.difficulty}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <ScoreRing percentage={attempt.percentage} />
            <div style={{
              background: 'rgba(255,255,255,.12)', borderRadius: 'var(--radius-lg)',
              padding: '1rem 1.5rem', textAlign: 'center',
            }}>
              <p style={{ fontSize: '3rem', fontWeight: 900, color: gradeColor, lineHeight: 1 }}>{grade}</p>
              <p style={{ fontSize: '.75rem', color: 'rgba(255,255,255,.65)', marginTop: '.25rem' }}>Grade</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total',      val: attempt.totalQuestions, color: 'var(--primary-600)',  bg: 'var(--primary-50)' },
          { label: 'Correct',    val: attempt.correct,        color: 'var(--success)',       bg: '#d1fae5' },
          { label: 'Wrong',      val: attempt.incorrect,      color: 'var(--error)',         bg: '#fee2e2' },
          { label: 'Unanswered', val: attempt.unanswered,     color: 'var(--warning)',       bg: '#fef3c7' },
        ].map(({ label, val, color, bg }) => (
          <div key={label} className="card animate-slide-up" style={{ textAlign: 'center', background: bg, border: `1px solid ${color}33` }}>
            <p style={{ fontSize: '2rem', fontWeight: 800, color }}>{val}</p>
            <p style={{ fontSize: '.8rem', color, fontWeight: 600, margin: 0 }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Answer Review */}
      <div className="card animate-slide-up" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title">Answer Review</h3>
          <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>Click each question to expand</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {reviewData.map((item, i) => {
            const style = STATUS_STYLES[item.status];
            const open  = expanded[i];
            return (
              <div key={i} style={{
                border: `1.5px solid ${style.border}`,
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: style.bg,
              }}>
                <button
                  onClick={() => setExpanded({ ...expanded, [i]: !open })}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center',
                    gap: '.75rem', padding: '1rem 1.125rem',
                    background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left',
                  }}
                  id={`question-review-${i}`}
                >
                  {style.icon}
                  <span style={{ flex: 1, fontSize: '.9rem', fontWeight: 600, color: style.text }}>
                    Q{i + 1}. {item.question}
                  </span>
                  {open ? <ChevronUp size={16} color={style.text} /> : <ChevronDown size={16} color={style.text} />}
                </button>

                {open && (
                  <div style={{ padding: '0 1.125rem 1rem', borderTop: `1px solid ${style.border}` }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '.375rem', marginTop: '.75rem' }}>
                      {item.options.map((opt, j) => {
                        const isCorrect  = opt === item.correctAnswer;
                        const isSelected = opt === item.selectedOption;
                        return (
                          <div key={j} style={{
                            padding: '.5rem .875rem', borderRadius: 'var(--radius-sm)',
                            fontSize: '.875rem', fontWeight: isCorrect ? 600 : 400,
                            background: isCorrect ? '#d1fae5' : isSelected ? '#fee2e2' : 'rgba(255,255,255,.6)',
                            color: isCorrect ? '#065f46' : isSelected ? '#991b1b' : 'var(--text-secondary)',
                            border: isCorrect ? '1.5px solid #6ee7b7' : isSelected ? '1.5px solid #fca5a5' : '1.5px solid transparent',
                            display: 'flex', alignItems: 'center', gap: '.5rem',
                          }}>
                            {isCorrect && <CheckCircle size={14} />}
                            {isSelected && !isCorrect && <XCircle size={14} />}
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{
                      marginTop: '.875rem', padding: '.75rem .875rem',
                      background: 'rgba(255,255,255,.7)', borderRadius: 'var(--radius-sm)',
                      borderLeft: '3px solid var(--primary-400)',
                    }}>
                      <p style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--primary-700)', marginBottom: '.25rem' }}>Explanation</p>
                      <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', margin: 0 }}>{item.explanation}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
          <LayoutDashboard size={16} /> Dashboard
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/history')}>
          <RotateCcw size={16} /> Quiz History
        </button>
        <button
          className="btn btn-primary"
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => navigate(`/quiz/${quiz?._id || id}/attempt`)}
          id="retry-quiz-btn"
        >
          <RotateCcw size={16} /> Retry Quiz
        </button>
      </div>
    </div>
  );
}
