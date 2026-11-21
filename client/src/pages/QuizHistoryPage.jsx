import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Eye, Trash2, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { quizService } from '../services/quizService';
import ConfirmModal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';

export default function QuizHistoryPage() {
  const navigate = useNavigate();
  const [attempts, setAttempts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [deleting, setDeleting]   = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  useEffect(() => {
    quizService.getHistory().then(({ data }) => setAttempts(data.attempts))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    setDeleting(confirmDel);
    setConfirmDel(null);
    try {
      await quizService.deleteQuiz(confirmDel);
      setAttempts(attempts.filter((a) => a.quiz?._id !== confirmDel));
      toast.success('Quiz deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Spinner size="lg" />
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quiz History</h1>
        <p className="page-subtitle">All your past quiz attempts and scores</p>
      </div>

      {!attempts.length ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><History size={32} color="var(--primary-400)" /></div>
            <h3>No quiz attempts yet</h3>
            <p>Create and attempt a quiz to see your history here.</p>
            <button className="btn btn-primary" onClick={() => navigate('/create-quiz')}>Create Your First Quiz</button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Quiz</th>
                  <th>Subject</th>
                  <th>Difficulty</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a, i) => {
                  const pct = a.percentage;
                  const scoreColor = pct >= 70 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--error)';
                  return (
                    <tr key={a._id}>
                      <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{i + 1}</td>
                      <td style={{ maxWidth: 220 }}>
                        <p style={{ fontWeight: 600, fontSize: '.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {a.quiz?.title || 'Untitled Quiz'}
                        </p>
                      </td>
                      <td><span className="badge badge-primary">{a.quiz?.subject || '—'}</span></td>
                      <td>
                        <span className={`badge ${a.quiz?.difficulty === 'Hard' ? 'badge-error' : a.quiz?.difficulty === 'Medium' ? 'badge-warning' : 'badge-success'}`}>
                          {a.quiz?.difficulty || '—'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>{a.correct}/{a.totalQuestions}</td>
                      <td>
                        <span style={{
                          fontWeight: 800, fontSize: '.9rem',
                          color: scoreColor,
                          background: `${scoreColor}18`,
                          padding: '.2rem .625rem', borderRadius: 999,
                        }}>
                          {pct}%
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '.8rem' }}>
                        {new Date(a.completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '.375rem' }}>
                          <button
                            className="btn-icon"
                            title="View Result"
                            onClick={() => navigate(`/attempt/${a._id}/result`)}
                            id={`view-result-${a._id}`}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="btn-icon"
                            title="Retry Quiz"
                            onClick={() => navigate(`/quiz/${a.quiz?._id}/attempt`)}
                            id={`retry-${a._id}`}
                          >
                            <Trophy size={16} />
                          </button>
                          <button
                            className="btn-icon"
                            title="Delete Quiz"
                            onClick={() => setConfirmDel(a.quiz?._id)}
                            style={{ color: 'var(--error)' }}
                            id={`delete-${a._id}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!confirmDel}
        title="Delete Quiz?"
        message="This will permanently delete the quiz, all its questions, and all attempt records. This action cannot be undone."
        confirmText={deleting ? 'Deleting…' : 'Delete'}
        onClose={() => setConfirmDel(null)}
        onConfirm={handleDelete}
        variant="danger"
      />
    </div>
  );
}
