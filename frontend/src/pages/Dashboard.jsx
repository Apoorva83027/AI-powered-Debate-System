import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { debatesAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';
import {
  Plus, Clock, Trophy, MessageSquare,
  ChevronRight, Flame, BookOpen, Globe
} from 'lucide-react';
import './Dashboard.css';

const CATEGORY_ICONS = {
  general:   <Globe size={14} />,
  knowledge: <BookOpen size={14} />,
  political: <Flame size={14} />,
};

const STATUS_CLASS = {
  active:    'badge-accent',
  completed: 'badge-success',
};

export default function Dashboard() {
  const { user }                  = useAuth();
  const [debates, setDebates]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const navigate                  = useNavigate();

  useEffect(() => {
    debatesAPI.list()
      .then(({ data }) => setDebates(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const completed = debates.filter((d) => d.status === 'completed');
  const active    = debates.filter((d) => d.status === 'active');

  return (
    <div className="dashboard-page page">
      <div className="container">

        {/* ── Hero ──────────────────────────────────────────── */}
        <section className="dashboard-hero animate-fade-up">
          <div className="hero-text">
            <h1>Hey, <span className="hero-name">{user?.username}</span> 👋</h1>
            <p>Ready to sharpen your arguments?</p>
          </div>
          <button
            className="btn btn-primary btn-lg hero-cta"
            onClick={() => navigate('/topic')}
          >
            <Plus size={20} />
            Start New Debate
          </button>
        </section>

        {/* ── Stats ─────────────────────────────────────────── */}
        <section className="dashboard-stats animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-card">
            <MessageSquare size={20} className="stat-icon" />
            <div>
              <div className="stat-value">{debates.length}</div>
              <div className="stat-label">Total Debates</div>
            </div>
          </div>
          <div className="stat-card">
            <Trophy size={20} className="stat-icon gold" />
            <div>
              <div className="stat-value">{completed.length}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
          <div className="stat-card">
            <Clock size={20} className="stat-icon accent" />
            <div>
              <div className="stat-value">{active.length}</div>
              <div className="stat-label">In Progress</div>
            </div>
          </div>
        </section>

        {/* ── Debate List ───────────────────────────────────── */}
        <section className="dashboard-list animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="section-title">Your Debates</h2>

          {loading && (
            <div className="list-empty">
              <div className="spinner" />
            </div>
          )}

          {!loading && debates.length === 0 && (
            <div className="list-empty">
              <MessageSquare size={40} style={{ opacity: 0.3 }} />
              <p>No debates yet. Start your first one!</p>
              <button className="btn btn-primary" onClick={() => navigate('/topic')}>
                <Plus size={16} /> Start Debate
              </button>
            </div>
          )}

          {!loading && debates.map((debate) => (
            <div
              key={debate.id}
              className="debate-row"
              onClick={() =>
                navigate(
                  debate.status === 'active'
                    ? `/debate/${debate.id}`
                    : `/results/${debate.id}`
                )
              }
            >
              <div className="debate-row-left">
                <span className="debate-cat-icon">
                  {CATEGORY_ICONS[debate.category] || <Globe size={14} />}
                </span>
                <div>
                  <div className="debate-topic">{debate.topic}</div>
                  <div className="debate-meta">
                    <span className={`badge ${STATUS_CLASS[debate.status] || 'badge-accent'}`}>
                      {debate.status}
                    </span>
                    <span className="debate-time">
                      {formatDistanceToNow(new Date(debate.created_at), { addSuffix: true })}
                    </span>
                    <span className="debate-dur">
                      <Clock size={12} /> {debate.duration_mins}m
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight size={18} className="debate-row-arrow" />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
