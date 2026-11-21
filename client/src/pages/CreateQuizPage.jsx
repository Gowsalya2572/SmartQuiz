import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, Link as LinkIcon, FileText, Globe, CheckCircle,
  ChevronRight, ChevronLeft, Sparkles, X, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { extractionService, quizService } from '../services/quizService';
import Spinner from '../components/Spinner';

const SUBJECTS    = ['JavaScript','React','Node.js','MongoDB','MySQL','Python','HTML','CSS','Custom'];
const LANGUAGES   = ['English','Tamil','Both'];
const DIFFICULTIES = ['Easy','Medium','Hard'];
const Q_COUNTS    = [5,10,15,20,30,40,50,60];

const stepLabels = ['Content','Settings','Generate','Preview'];

export default function CreateQuizPage() {
  const navigate = useNavigate();

  const [step, setStep]           = useState(0); // 0-3
  const [tab, setTab]             = useState('file'); // 'file' | 'url'
  const [file, setFile]           = useState(null);
  const [url, setUrl]             = useState('');
  const [isDrag, setIsDrag]       = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [content, setContent]     = useState('');
  const [sourceInfo, setSourceInfo] = useState({});

  const [settings, setSettings]   = useState({
    subject: 'JavaScript', language: 'English', difficulty: 'Medium', questionCount: 10,
  });

  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions]   = useState([]);
  const [saving, setSaving]         = useState(false);

  const fileRef = useRef();

  // ── Step 0: Content extraction ──────────────────────────────
  const handleFile = (f) => {
    if (!f) return;
    const allowed = ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'];
    if (!allowed.includes(f.type)) { toast.error('Only PDF, DOCX, TXT files allowed'); return; }
    if (f.size > 10 * 1024 * 1024) { toast.error('File must be under 10 MB'); return; }
    setFile(f);
  };

  const handleExtract = async () => {
    setExtracting(true);
    try {
      if (tab === 'file') {
        if (!file) { toast.error('Please select a file'); return; }
        const fd = new FormData();
        fd.append('file', file);
        const { data } = await extractionService.uploadFile(fd);
        setContent(data.content);
        setSourceInfo({ originalName: file.name });
        toast.success(`Extracted ${data.wordCount.toLocaleString()} words from ${file.name}`);
      } else {
        if (!url.trim()) { toast.error('Please enter a URL'); return; }
        const { data } = await extractionService.extractUrl(url.trim());
        setContent(data.content);
        setSourceInfo({ url: url.trim() });
        toast.success(`Extracted ${data.wordCount.toLocaleString()} words from URL`);
      }
      setStep(1);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExtracting(false);
    }
  };

  // ── Step 2: AI Generation ────────────────────────────────────
  const handleGenerate = async () => {
    setGenerating(true);
    setStep(2);
    try {
      const { data } = await quizService.generateQuiz({
        content,
        ...settings,
        title: `${settings.subject} Quiz`,
      });
      setQuestions(data.questions);
      toast.success(`${data.generatedCount} questions generated!`);
      setStep(3);
    } catch (err) {
      toast.error(err.message);
      setStep(1);
    } finally {
      setGenerating(false);
    }
  };

  // ── Step 3: Save quiz ────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await quizService.createQuiz({
        title: `${settings.subject} Quiz – ${new Date().toLocaleDateString()}`,
        ...settings,
        sourceType: tab === 'file' ? (file?.name.endsWith('.pdf') ? 'pdf' : file?.name.endsWith('.docx') ? 'docx' : 'txt') : 'url',
        sourceInfo,
        questions,
      });
      toast.success('Quiz saved! Start your attempt now 🎉');
      navigate(`/quiz/${data.quiz._id}/attempt`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Create Quiz</h1>
        <p className="page-subtitle">Upload content or paste a URL and let AI generate your quiz</p>
      </div>

      {/* Step indicator */}
      <div style={{ maxWidth: 600, margin: '0 auto 2.5rem' }}>
        <div className="steps" style={{ padding: '0 1rem' }}>
          {stepLabels.map((label, i) => (
            <div key={i} className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              {i > 0 && <div className="step-line" />}
              <div className="step-circle">
                {i < step ? <CheckCircle size={16} /> : i + 1}
              </div>
              <span className="step-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 740, margin: '0 auto' }}>
        {/* ── Step 0: Content ────────────────────────────────── */}
        {step === 0 && (
          <div className="card animate-slide-up">
            <div className="card-header">
              <h3 className="card-title">Provide Learning Content</h3>
            </div>

            {/* Tab switch */}
            <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.5rem' }}>
              {[
                { key: 'file', icon: <FileText size={16} />, label: 'Upload File' },
                { key: 'url',  icon: <Globe size={16} />,    label: 'Website URL' },
              ].map(({ key, icon, label }) => (
                <button
                  key={key}
                  className={`btn ${tab === key ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setTab(key)}
                >
                  {icon} {label}
                </button>
              ))}
            </div>

            {tab === 'file' ? (
              <>
                <div
                  className={`dropzone ${isDrag ? 'dragover' : ''} ${file ? 'has-file' : ''}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDrag(true); }}
                  onDragLeave={() => setIsDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDrag(false); handleFile(e.dataTransfer.files[0]); }}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    style={{ display: 'none' }}
                    onChange={(e) => handleFile(e.target.files[0])}
                    id="file-upload-input"
                  />
                  {file ? (
                    <div>
                      <CheckCircle size={36} color="var(--success)" style={{ margin: '0 auto .75rem' }} />
                      <p style={{ fontWeight: 600, color: 'var(--success)' }}>{file.name}</p>
                      <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', marginTop: '.25rem' }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <button className="btn btn-ghost btn-sm" style={{ marginTop: '.75rem' }}
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                        <X size={14} /> Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload size={36} color="var(--primary-400)" style={{ margin: '0 auto .75rem' }} />
                      <p style={{ fontWeight: 600, fontSize: '.95rem' }}>Drop your file here, or click to browse</p>
                      <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', marginTop: '.375rem' }}>
                        Supports PDF, DOCX, TXT — up to 10 MB
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="form-group">
                <label className="form-label" htmlFor="url-input">Website URL <span>*</span></label>
                <div className="input-group">
                  <LinkIcon size={16} className="input-icon" />
                  <input
                    id="url-input"
                    type="url"
                    className="form-input"
                    placeholder="https://example.com/article"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
                <span className="form-hint">We'll extract visible text content from the page</span>
              </div>
            )}

            <button
              id="extract-btn"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
              onClick={handleExtract}
              disabled={extracting || (tab === 'file' ? !file : !url.trim())}
            >
              {extracting ? <><Spinner size="sm" /> Extracting content…</> : <><ChevronRight size={18} /> Extract Content</>}
            </button>
          </div>
        )}

        {/* ── Step 1: Settings ───────────────────────────────── */}
        {step === 1 && (
          <div className="card animate-slide-up">
            <div className="card-header">
              <h3 className="card-title">Quiz Settings</h3>
              <span className="badge badge-success">
                Content ready — {content.split(/\s+/).length.toLocaleString()} words
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              {[
                { label: 'Subject', key: 'subject', options: SUBJECTS },
                { label: 'Language', key: 'language', options: LANGUAGES },
                { label: 'Difficulty', key: 'difficulty', options: DIFFICULTIES },
                { label: 'No. of Questions', key: 'questionCount', options: Q_COUNTS },
              ].map(({ label, key, options }) => (
                <div key={key} className="form-group">
                  <label className="form-label">{label} <span>*</span></label>
                  <select
                    className="form-select"
                    value={settings[key]}
                    onChange={(e) => setSettings({ ...settings, [key]: key === 'questionCount' ? +e.target.value : e.target.value })}
                    id={`setting-${key}`}
                  >
                    {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <div style={{ background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', padding: '1rem', marginTop: '1.25rem', display: 'flex', gap: '.75rem' }}>
              <AlertCircle size={18} color="var(--primary-600)" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: '.85rem', color: 'var(--primary-700)', margin: 0 }}>
                AI will generate questions strictly from the extracted content. The more detailed your source, the better the questions.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button className="btn btn-ghost" onClick={() => setStep(0)}><ChevronLeft size={16} /> Back</button>
              <button
                id="generate-btn"
                className="btn btn-primary btn-lg"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleGenerate}
              >
                <Sparkles size={18} /> Generate {settings.questionCount} Questions
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Generating ─────────────────────────────── */}
        {step === 2 && (
          <div className="card animate-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <Spinner size="lg" style={{ margin: '0 auto' }} />
            </div>
            <h3 style={{ marginBottom: '.5rem' }}>Generating Your Quiz…</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Gemini AI is analysing your content and crafting {settings.questionCount} {settings.difficulty} questions.
              <br />This may take 15–45 seconds for large documents.
            </p>
            <div className="animate-pulse" style={{
              display: 'flex', gap: '.5rem', justifyContent: 'center', marginTop: '2rem',
            }}>
              {['Reading content', 'Analysing topics', 'Crafting questions', 'Writing explanations'].map((s) => (
                <span key={s} className="badge badge-primary">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 3: Preview ────────────────────────────────── */}
        {step === 3 && (
          <div className="animate-slide-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontWeight: 700 }}>{questions.length} Questions Generated</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '.875rem' }}>
                  {settings.subject} · {settings.difficulty} · {settings.language}
                </p>
              </div>
              <span className="badge badge-success"><CheckCircle size={13} /> Ready</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', maxHeight: '50vh', overflowY: 'auto', paddingRight: '.25rem' }}>
              {questions.map((q, i) => (
                <div key={i} className="card" style={{ padding: '1.125rem' }}>
                  <p style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: '.625rem' }}>
                    <span style={{ color: 'var(--primary-600)' }}>Q{i + 1}.</span> {q.question}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.375rem' }}>
                    {q.options.map((opt, j) => (
                      <span key={j} style={{
                        fontSize: '.8rem', padding: '.25rem .625rem', borderRadius: 'var(--radius-sm)',
                        background: opt === q.correctAnswer ? '#d1fae5' : 'var(--bg-page)',
                        color: opt === q.correctAnswer ? '#065f46' : 'var(--text-secondary)',
                        fontWeight: opt === q.correctAnswer ? 600 : 400,
                      }}>
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-ghost" onClick={() => { setStep(1); setQuestions([]); }}>
                <ChevronLeft size={16} /> Regenerate
              </button>
              <button
                id="save-quiz-btn"
                className="btn btn-primary btn-lg"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? <><Spinner size="sm" /> Saving…</> : <><CheckCircle size={18} /> Save & Attempt Quiz</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
