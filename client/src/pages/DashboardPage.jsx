import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BarChart2, BookOpen, Trophy, Target, TrendingUp, Clock } from 'lucide-react';
import { quizService } from '../services/quizService';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import useAuthStore from '../store/authStore';

const SubjectProgress = ({ subject, avgScore, attempts }) => (
  <div style={{ marginBottom: '1rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.375rem' }}>
      <span style={{ fontSize: '.875rem', fontWeight: 600 }}>{subject}</span>
      <span style={{ fontSize: '.875rem', color: 'var(--text-secondary)' }}>{avgScore}% avg · {attempts} {attempts === 1 ? 'attempt' : 'attempts'}</span>
    </div>
    <div className="progress-track">
      <div className="progress-fill" style={{ width: `${avgScore}%` }} />
    </div>
  </div>
);

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quizService.getDashboard().then(({ data: d }) => {
      setData(d);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Spinner size="lg" />
    </div>
  );

  const { stats, subjectStats, recentAttempts } = data || {};

  return (
    <div>
      {/* Page header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0]}! 👋 Here's your learning overview.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/create-quiz')} id="new-quiz-btn">
          <Plus size={18} /> New Quiz
        </button>
      </div>

      {/* Stats */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <StatCard icon={<BookOpen size={22} color="#fff" />} label="Quizzes Created"  value={stats?.totalQuizzes   ?? 0} color="blue"   />
        <StatCard icon={<Target size={22} color="#fff" />}   label="Quizzes Attempted" value={stats?.totalAttempted ?? 0} color="purple" />
        <StatCard icon={<Trophy size={22} color="#fff" />}   label="Average Score"     value={`${stats?.avgScore ?? 0}%`} color="green"  />
        <StatCard icon={<TrendingUp size={22} color="#fff" />} label="Best Subject" value={subjectStats?.sort((a,b) => b.avgScore - a.avgScore)[0]?.subject || '—'} color="amber" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Subject Progress */}
        <div className="card animate-slide-up">
          <div className="card-header">
            <h3 className="card-title">Subject Progress</h3>
            <BarChart2 size={18} color="var(--text-muted)" />
          </div>
          {subjectStats?.length ? (
            subjectStats
              .sort((a, b) => b.avgScore - a.avgScore)
              .map((s) => <SubjectProgress key={s.subject} {...s} />)
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-icon"><BarChart2 size={28} color="var(--primary-400)" /></div>
              <p style={{ fontSize: '.875rem' }}>Attempt quizzes to see subject progress</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card animate-slide-up">
          <div className="card-header">
            <h3 className="card-title">Recent Activity</h3>
            <Clock size={18} color="var(--text-muted)" />
          </div>
          {recentAttempts?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.875rem' }}>
              {recentAttempts.map((a) => {
                const scoreColor = a.percentage >= 70 ? 'var(--success)' : a.percentage >= 50 ? 'var(--warning)' : 'var(--error)';
                return (
                  <div
                    key={a._id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '.875rem',
                      cursor: 'pointer', padding: '.625rem .75rem',
                      borderRadius: 'var(--radius-md)', transition: 'background 150ms',
                    }}
                    onClick={() => navigate(`/attempt/${a._id}/result`)}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-page)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{
                      width: 42, height: 42, borderRadius: 'var(--radius-md)',
                      background: `${scoreColor}22`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '.8rem', fontWeight: 800, color: scoreColor, flexShrink: 0,
                    }}>
                      {a.percentage}%
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {a.quiz?.title || 'Quiz'}
                      </p>
                      <p style={{ fontSize: '.75rem', color: 'var(--text-muted)', marginTop: '.1rem' }}>
                        {a.quiz?.subject} · {new Date(a.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span style={{
                      fontSize: '.75rem', fontWeight: 600, padding: '.2rem .625rem',
                      borderRadius: 999, background: `${scoreColor}22`, color: scoreColor,
                    }}>
                      {a.correct}/{a.totalQuestions}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-icon"><Clock size={28} color="var(--primary-400)" /></div>
              <p style={{ fontSize: '.875rem' }}>No attempts yet — create your first quiz!</p>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/create-quiz')}>
                <Plus size={14} /> Create Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
