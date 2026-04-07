import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { debatesAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { Globe, BookOpen, Flame, User, Bot, Swords } from 'lucide-react';
import './TopicSelection.css';

const CATEGORIES = [
  { id: 'general',   label: 'General',   icon: <Globe size={18} />,    desc: 'Everyday topics' },
  { id: 'knowledge', label: 'Knowledge', icon: <BookOpen size={18} />, desc: 'Facts & science' },
  { id: 'political', label: 'Political', icon: <Flame size={18} />,    desc: 'Policy & governance' },
];

const DURATIONS = [3,5,10, 15, 20, 25, 30, 35, 40, 45];

const WHO_STARTS = [
  { id: 'user', label: 'Me',  icon: <User size={18} />,  desc: 'You open the debate' },
  { id: 'ai',   label: 'AI',  icon: <Bot size={18} />,   desc: 'AI makes the first argument' },
];

export default function TopicSelection() {
  const [form, setForm] = useState({
    topic: '',
    category: 'general',
    duration_mins: 15,
    who_starts: 'user',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleStart = async () => {
    if (!form.topic.trim()) {
      toast.error('Please enter a debate topic');
      return;
    }
    console.log('Creating debate with:', form); // DEBUG
    setLoading(true);
    try {
      const { data } = await debatesAPI.create(form);
      console.log('Created debate:', data); // DEBUG
      toast.success('Debate created!');
      navigate(`/debate/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create debate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="topic-page page">
      <div className="container">
        <div className="topic-inner animate-fade-up">
          <div className="topic-header">
            <Swords size={32} className="topic-header-icon" />
            <h1>Set Up Your Debate</h1>
            <p>Configure your debate session below</p>
          </div>

          {/* Topic */}
          <div className="topic-section">
            <label className="topic-label">Debate Topic</label>
            <textarea
              className="input topic-textarea"
              placeholder="e.g. Social media does more harm than good"
              value={form.topic}
              onChange={(e) => set('topic', e.target.value)}
              rows={3}
            />
          </div>

          {/* Category */}
          <div className="topic-section">
            <label className="topic-label">Category</label>
            <div className="option-grid">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`option-card ${form.category === c.id ? 'selected' : ''}`}
                  onClick={() => set('category', c.id)}
                >
                  <span className="option-icon">{c.icon}</span>
                  <span className="option-title">{c.label}</span>
                  <span className="option-desc">{c.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="topic-section">
            <label className="topic-label">
              Duration — <span className="label-value">{form.duration_mins} minutes</span>
            </label>
            <div className="dur-grid">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`dur-chip ${form.duration_mins === d ? 'selected' : ''}`}
                  onClick={() => set('duration_mins', d)}
                >
                  {d}m
                </button>
              ))}
            </div>
          </div>

          {/* Who starts */}
          <div className="topic-section">
            <label className="topic-label">Who Opens First?</label>
            <div className="option-grid two-col">
              {WHO_STARTS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`option-card ${form.who_starts === w.id ? 'selected' : ''}`}
                  onClick={() => set('who_starts', w.id)}
                >
                  <span className="option-icon">{w.icon}</span>
                  <span className="option-title">{w.label}</span>
                  <span className="option-desc">{w.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Start button */}
          <button
            className="btn btn-primary btn-lg start-btn"
            onClick={handleStart}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : <><Swords size={20} /> Start Debate</>}
          </button>
        </div>
      </div>
    </div>
  );
}
