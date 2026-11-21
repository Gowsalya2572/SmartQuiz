import { Link } from 'react-router-dom';
import {
  Brain, Zap, Shield, BarChart2, FileText, Globe,
  CheckCircle, ArrowRight, Star, Users, Award,
} from 'lucide-react';

const features = [
  {
    icon: <Zap size={22} color="var(--primary-600)" />,
    title: 'AI-Powered Generation',
    desc: 'Upload any document or paste a URL and get intelligent MCQs generated instantly using Google Gemini.',
  },
  {
    icon: <FileText size={22} color="#8b5cf6" />,
    title: 'Multiple Source Types',
    desc: 'Support for PDF, DOCX, TXT files and direct website URL scraping for maximum flexibility.',
  },
  {
    icon: <BarChart2 size={22} color="#10b981" />,
    title: 'Detailed Analytics',
    desc: 'Track your learning progress with subject-wise statistics, score history, and improvement trends.',
  },
  {
    icon: <Shield size={22} color="#f59e0b" />,
    title: 'Smart Explanations',
    desc: 'Every answer comes with a clear explanation so you understand the why behind each correct answer.',
  },
  {
    icon: <Globe size={22} color="#06b6d4" />,
    title: 'Multi-Language Support',
    desc: 'Generate quizzes in English, Tamil, or both — learn in the language you are most comfortable with.',
  },
  {
    icon: <Award size={22} color="#f43f5e" />,
    title: 'Flexible Difficulty',
    desc: 'Choose Easy, Medium, or Hard difficulty and 5 to 60 questions tailored to your learning goals.',
  },
];

const stats = [
  { label: 'AI Questions Generated', value: '10K+' },
  { label: 'Topics Supported',       value: '9+' },
  { label: 'Languages',              value: '3' },
  { label: 'Max Questions / Quiz',   value: '60' },
];

const LandingPage = () => (
  <div style={{ minHeight: '100vh', background: '#fff' }}>
    {/* ── Navbar ───────────────────────────────────────────── */}
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(255,255,255,.85)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      padding: '1rem 2rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem' }}>
        <div style={{ background: 'var(--primary-600)', borderRadius: 'var(--radius-md)', padding: '.5rem', display: 'flex' }}>
          <Brain size={20} color="#fff" />
        </div>
        <span style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em' }}>SmartQuiz</span>
      </div>
      <div style={{ display: 'flex', gap: '.75rem' }}>
        <Link to="/login"    className="btn btn-ghost btn-sm">Sign In</Link>
        <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
      </div>
    </nav>

    {/* ── Hero ─────────────────────────────────────────────── */}
    <section style={{
      background: 'linear-gradient(160deg, #eff6ff 0%, #f8fafc 60%, #f0fdf4 100%)',
      padding: 'clamp(4rem, 10vw, 8rem) 2rem',
      textAlign: 'center',
    }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '.5rem',
          background: 'var(--primary-50)', border: '1px solid var(--primary-200)',
          borderRadius: 999, padding: '.375rem 1rem',
          marginBottom: '1.5rem', fontSize: '.8rem', fontWeight: 600, color: 'var(--primary-700)',
        }}>
          <Zap size={14} /> Powered by Google Gemini AI
        </div>

        <h1 style={{ marginBottom: '1.25rem' }}>
          Turn Any Document into a{' '}
          <span className="text-gradient">Smart Quiz</span>
        </h1>

        <p style={{ fontSize: '1.1rem', maxWidth: 560, margin: '0 auto 2.5rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          Upload a PDF, Word doc, text file, or paste any website URL.
          Our AI instantly generates up to 60 multiple-choice questions with explanations.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary btn-lg">
            Start for Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-ghost btn-lg">
            Sign In
          </Link>
        </div>

        {/* Social proof */}
        <div style={{ marginTop: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.5rem', color: 'var(--text-muted)', fontSize: '.8rem' }}>
          {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />)}
          <span>Trusted by learners worldwide</span>
        </div>
      </div>
    </section>

    {/* ── Stats ────────────────────────────────────────────── */}
    <section style={{ padding: '3rem 2rem', background: 'var(--primary-700)' }}>
      <div style={{
        maxWidth: 900, margin: '0 auto',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1.5rem',
        textAlign: 'center',
      }}>
        {stats.map(({ label, value }) => (
          <div key={label}>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{value}</p>
            <p style={{ fontSize: '.8rem', color: 'rgba(255,255,255,.65)', marginTop: '.25rem' }}>{label}</p>
          </div>
        ))}
      </div>
    </section>

    {/* ── Features ─────────────────────────────────────────── */}
    <section style={{ padding: 'clamp(3rem, 8vw, 6rem) 2rem', background: '#fff' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2>Everything You Need to Learn Faster</h2>
          <p style={{ marginTop: '.5rem', maxWidth: 500, margin: '.75rem auto 0' }}>
            From content upload to detailed score analysis — SmartQuiz covers your entire learning journey.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {features.map(({ icon, title, desc }) => (
            <div key={title} className="card card-hoverable animate-slide-up">
              <div style={{
                width: 46, height: 46, borderRadius: 'var(--radius-md)',
                background: 'var(--bg-page)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                {icon}
              </div>
              <h3 style={{ marginBottom: '.5rem', fontSize: '1rem' }}>{title}</h3>
              <p style={{ fontSize: '.875rem', lineHeight: 1.65 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── How it works ─────────────────────────────────────── */}
    <section style={{ padding: 'clamp(3rem, 8vw, 6rem) 2rem', background: 'var(--bg-page)' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '.75rem' }}>How It Works</h2>
        <p style={{ marginBottom: '3rem' }}>Three simple steps to generate your personalised quiz.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
          {[
            { n: '1', title: 'Upload Content', desc: 'Upload a PDF, DOCX, TXT file or paste a website URL as your learning source.' },
            { n: '2', title: 'Configure Quiz', desc: 'Select subject, language, difficulty and number of questions (up to 60).' },
            { n: '3', title: 'Attempt & Learn', desc: 'Take the quiz, view your score, and read detailed explanations for every answer.' },
          ].map(({ n, title, desc }) => (
            <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.875rem' }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.3rem', fontWeight: 800, color: '#fff',
                boxShadow: '0 4px 16px rgba(37,99,235,.35)',
              }}>
                {n}
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '.375rem' }}>{title}</h3>
                <p style={{ fontSize: '.875rem', lineHeight: 1.65 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── CTA ──────────────────────────────────────────────── */}
    <section style={{
      padding: 'clamp(3rem, 8vw, 5rem) 2rem',
      background: 'linear-gradient(135deg, var(--primary-700) 0%, var(--primary-900) 100%)',
      textAlign: 'center',
    }}>
      <h2 style={{ color: '#fff', marginBottom: '1rem' }}>Ready to Supercharge Your Learning?</h2>
      <p style={{ color: 'rgba(255,255,255,.75)', maxWidth: 480, margin: '0 auto 2rem', fontSize: '1rem' }}>
        Join thousands of learners who use SmartQuiz to turn study material into interactive quizzes.
      </p>
      <Link to="/register" className="btn btn-lg" style={{ background: '#fff', color: 'var(--primary-700)' }}>
        Create Your Free Account <ArrowRight size={18} />
      </Link>
    </section>

    {/* ── Footer ───────────────────────────────────────────── */}
    <footer style={{
      background: '#0f172a', color: 'rgba(255,255,255,.5)',
      padding: '1.5rem 2rem', textAlign: 'center', fontSize: '.8rem',
    }}>
      © {new Date().getFullYear()} SmartQuiz — AI-Powered Learning Platform. Built with ❤️ using MERN + Gemini AI.
    </footer>
  </div>
);

export default LandingPage;
