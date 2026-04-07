import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { debatesAPI, evaluationAPI } from '../utils/api';
import { formatDistanceToNow } from 'date-fns';
import {
  Trophy, Star, MessageSquare, BarChart2,
  ArrowLeft, RefreshCw, User, Bot,
  CheckCircle, AlertCircle, Target
} from 'lucide-react';
import './Results.css';

function ScoreBar({ label, score, color }) {
  const pct = Math.min(Math.max((score / 10) * 100, 0), 100);
  return (
    <div className="score-bar-row">
      <div className="score-bar-label">
        <span>{label}</span>
        <strong style={{ color }}>{score?.toFixed(1) ?? '—'}</strong>
      </div>
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

const WINNER_CONFIG = {
  user: { icon: <Trophy size={28}/>, label: '🏆 You Won!',  color: 'var(--gold)',    bg: 'var(--gold-dim)' },
  ai:   { icon: <Bot size={28}/>,    label: '🤖 AI Won',    color: 'var(--danger)',  bg: 'rgba(255,77,109,0.08)' },
  tie:  { icon: <Star size={28}/>,   label: '🤝 It\'s a Tie!', color: 'var(--accent)', bg: 'var(--accent-glow)' },
};

export default function Results() {
  const { id }             = useParams();
  const navigate           = useNavigate();
  const [debate,  setDebate]  = useState(null);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    Promise.all([debatesAPI.get(id), evaluationAPI.get(id).catch(() => null)])
      .then(([debRes, resRes]) => {
        setDebate(debRes.data);
        if (resRes) setResult(resRes.data);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const runEval = async () => {
    setEvaluating(true);
    try {
      const { data } = await evaluationAPI.run(id);
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="results-loading">
        <div className="spinner" />
        <p>Loading results…</p>
      </div>
    );
  }

  const winCfg = WINNER_CONFIG[result?.winner] || WINNER_CONFIG.tie;

  return (
    <div className="results-page page">
      <div className="container">
        <div className="results-inner animate-fade-up">

          {/* ── Back ──────────────────────────────────────────── */}
          <Link to="/dashboard" className="back-link">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>

          {/* ── Topic header ──────────────────────────────────── */}
          <div className="results-topic-card">
            <div className="results-topic-label">Debate Topic</div>
            <h1 className="results-topic">{debate?.topic}</h1>
            <div className="results-meta">
              <span className="badge badge-accent">{debate?.category}</span>
              {debate?.created_at && (
                <span className="results-date">
                  {formatDistanceToNow(new Date(debate.created_at), { addSuffix: true })}
                </span>
              )}
            </div>
          </div>

          {/* ── No result yet ─────────────────────────────────── */}
          {!result && (
            <div className="no-result-card">
              <AlertCircle size={40} style={{ opacity: 0.5 }} />
              <p>Evaluation not available yet.</p>
              <button
                className="btn btn-primary"
                onClick={runEval}
                disabled={evaluating}
              >
                {evaluating ? <><span className="spinner" style={{width:16,height:16}}/> Evaluating…</> : <><RefreshCw size={16}/> Run Evaluation</>}
              </button>
            </div>
          )}

          {result && (
            <>
              {/* ── Winner banner ──────────────────────────────── */}
              <div className="winner-banner" style={{ background: winCfg.bg, borderColor: winCfg.color }}>
                <span style={{ color: winCfg.color }}>{winCfg.icon}</span>
                <span className="winner-label" style={{ color: winCfg.color }}>
                  {winCfg.label}
                </span>
              </div>

              {/* ── Scores ─────────────────────────────────────── */}
              <div className="results-section">
                <h2 className="results-section-title">
                  <BarChart2 size={18} /> Score Breakdown
                </h2>
                <div className="score-bars">
                  <ScoreBar label="Your Score" score={result.user_score} color="var(--accent)" />
                  <ScoreBar label="AI Score"   score={result.ai_score}   color="var(--text-3)" />
                </div>
              </div>

              {/* ── Summary ────────────────────────────────────── */}
              {result.summary && (
                <div className="results-section">
                  <h2 className="results-section-title">
                    <MessageSquare size={18} /> Debate Summary
                  </h2>
                  <p className="results-text">{result.summary}</p>
                </div>
              )}

              {/* ── Analysis ───────────────────────────────────── */}
              {result.argument_analysis && (
                <div className="results-section">
                  <h2 className="results-section-title">
                    <Target size={18} /> Argument Analysis
                  </h2>
                  <p className="results-text">{result.argument_analysis}</p>
                </div>
              )}

              {/* ── Feedback ───────────────────────────────────── */}
              {result.feedback && (
                <div className="results-section feedback-section">
                  <h2 className="results-section-title">
                    <CheckCircle size={18} /> Feedback for You
                  </h2>
                  <p className="results-text">{result.feedback}</p>
                </div>
              )}

              {/* ── Conversation ───────────────────────────────── */}
              {debate?.messages?.length > 0 && (
                <div className="results-section">
                  <h2 className="results-section-title">
                    <MessageSquare size={18} /> Full Conversation ({debate.messages.length} messages)
                  </h2>
                  <div className="results-chat">
                    {debate.messages.map((m, i) => (
                      <div key={i} className={`rc-msg ${m.sender}`}>
                        <span className="rc-sender">
                          {m.sender === 'user' ? <User size={13}/> : <Bot size={13}/>}
                          {m.sender === 'user' ? 'You' : 'AI'}
                        </span>
                        <p className="rc-content">{m.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── CTA ───────────────────────────────────────────── */}
          <div className="results-cta">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/topic')}>
              Start Another Debate
            </button>
            <Link to="/dashboard" className="btn btn-outline">
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
