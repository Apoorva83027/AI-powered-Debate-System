import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { debatesAPI, messagesAPI, evaluationAPI } from '../utils/api';
import { useTimer } from '../hooks/useTimer';
import { useMicrophone } from '../hooks/useMicrophone';
import Timer from '../components/common/Timer';
import toast from 'react-hot-toast';
import {
  Send, Mic, MicOff, StopCircle, Bot, User, Volume2,
  Loader2, Globe, BookOpen, Flame
} from 'lucide-react';
import './DebateSession.css';

const CAT_ICON = {
  general:   <Globe size={14} />,
  knowledge: <BookOpen size={14} />,
  political: <Flame size={14} />,
};

export default function DebateSession() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [debate,    setDebate]    = useState(null);
  const [messages,  setMessages]  = useState([]);
  const [input,     setInput]     = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [ending,    setEnding]    = useState(false);

  const bottomRef     = useRef(null);
  const inputRef      = useRef(null);
  const initializedRef = useRef(false);
  // Keep a ref so timer-expire callback always sees latest navigate
  const navigateRef   = useRef(navigate);
  useEffect(() => { navigateRef.current = navigate; }, [navigate]);

  const { recording, processing, liveTranscript, volumeLevel, startRecording, stopRecording } = useMicrophone();

  const timerDuration = useMemo(() => {
    const duration = debate?.duration_mins;
    console.log('⏱ timerDuration input:', duration, typeof duration, debate);

    if (!duration || !Number.isInteger(duration)) {
      console.error('Invalid duration:', duration, 'Debate:', debate);
      return 5;
    }
    return duration;
  }, [debate]);

  // ── End / evaluate ─────────────────────────────────────────────────
  const triggerEvaluation = useCallback(async () => {
    setEnding(true);
    try {
      await debatesAPI.end(id);
      await evaluationAPI.run(id);
      toast.success('Debate evaluated! 🎉');
      navigateRef.current(`/results/${id}`);
    } catch (err) {
      toast.error('Evaluation failed, redirecting…');
      navigateRef.current(`/results/${id}`);
    } finally {
      setEnding(false);
    }
  }, [id]);

  // ── Timer ──────────────────────────────────────────────────────────
  const handleTimerExpire = useCallback(() => {
    toast("⏰ Time's up! Evaluating debate…", { icon: '⏱' });
    triggerEvaluation();
  }, [triggerEvaluation]);

  const timer = useTimer(timerDuration, handleTimerExpire);
  console.log('⏰ Timer props:', { timerDuration, seconds: timer.seconds, display: timer.display, running: timer.running });


  // ── Load debate ────────────────────────────────────────────────────
  useEffect(() => {
    debatesAPI.get(id)
      .then(({ data }) => {
        console.log('🔍 Loaded debate:', data);
        console.log('🔍 debate.duration_mins:', data.duration_mins, typeof data.duration_mins);
        setDebate(data);
        setMessages(data.messages || []);
      })

      .catch(() => {
        toast.error('Debate not found');
        navigate('/dashboard');
      });
  }, [id, navigate]);

  // ── Start timer + AI opening move (runs once after debate loads) ───
  useEffect(() => {
    if (!debate || initializedRef.current) return;
    initializedRef.current = true;
    console.log('🚀 Starting timer:', { timerDuration, timer });
    timer.start();


    if (debate.who_starts === 'ai' && (!debate.messages || debate.messages.length === 0)) {
      setAiLoading(true);
      messagesAPI.aiOpen(id)
        .then(({ data }) => setMessages([data]))
        .catch(() => toast.error("AI couldn't open — you go first!"))
        .finally(() => setAiLoading(false));
    }
  // eslint-disable-next-line
  }, [debate]);

  // ── Auto-scroll ────────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiLoading]);

  // ── Send user message ──────────────────────────────────────────────
  const sendMessage = useCallback(async (text) => {
    const content = text.trim();
    if (!content || aiLoading || ending) return;
    setInput('');
    setAiLoading(true);
    try {
      const { data } = await messagesAPI.send(id, content);
      setMessages((prev) => [...prev, data.user_message, data.ai_message]);
    } catch (err) {
      toast.error('Failed to send — please try again');
      setInput(content);
    } finally {
      setAiLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [id, aiLoading, ending]);

  const handleSend = () => sendMessage(input);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Mic ────────────────────────────────────────────────────────────
  const handleMicClick = async () => {
    if (recording) {
      const text = await stopRecording();
      if (text) setInput((prev) => (prev ? prev + ' ' + text : text));
    } else {
      setInput('');
      await startRecording();
    }
  };

  // ── Manual End ─────────────────────────────────────────────────────
  // ── AI Speech Playback ──────────────────────────────────────────────
  const audioRefs = useRef(new Map());
  const playAI = useCallback(async (content) => {
    try {
      toast.loading('🔊 Speaking...', { id: 'tts' });
      const { data: blob } = await messagesAPI.speak(content);
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.play();
      audio.onended = () => URL.revokeObjectURL(audioUrl);
      toast.dismiss('tts');
    } catch (err) {
      toast.error('Speech playback failed');
      console.error(err);
    }
  }, []);

  const handleEnd = () => {
    if (!window.confirm('End the debate now and see your results?')) return;
    timer.stop();
    triggerEvaluation();
  };

  // ── Render ─────────────────────────────────────────────────────────
  if (!debate) {
    return (
      <div className="debate-loading">
        <div className="spinner" />
        <p>Loading debate…</p>
      </div>
    );
  }

  const blocked = aiLoading || processing || ending;

  return (
    <div className="debate-page">
      {/* ── Header ──────────────────────────────────────────────── */}
      <header className="debate-header">
        <div className="debate-header-inner container">
          <div className="debate-topic-info">
            <span className="debate-cat-badge">
              {CAT_ICON[debate.category]} {debate.category}
            </span>
            <h2 className="debate-topic-title" title={debate.topic}>
              {debate.topic}
            </h2>
          </div>

          <div className="debate-header-right">
            <Timer
              display={timer.display}
              pct={timer.pct}
              isUrgent={timer.isUrgent}
              running={timer.running}
            />
            <button
              className="btn btn-danger btn-sm"
              onClick={handleEnd}
              disabled={ending}
            >
              {ending
                ? <span className="spinner" style={{ width: 16, height: 16 }} />
                : <StopCircle size={16} />}
              End Debate
            </button>
          </div>
        </div>
      </header>

      {/* ── Messages ────────────────────────────────────────────── */}
      <main className="debate-messages">
        {messages.length === 0 && !aiLoading && (
          <div className="debate-empty">
            <p>Type your opening argument below to begin the debate!</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={msg.id ?? i} message={msg} />
        ))}

        {aiLoading && (
          <div className="message-bubble ai thinking">
            <div className="bubble-avatar ai-avatar"><Bot size={16} /></div>
            <div className="bubble-body">
              <div className="bubble-sender">AI</div>
              <div className="thinking-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* ── Input ───────────────────────────────────────────────── */}
      <footer className="debate-input-area">
        <div className="debate-input-inner container">
          <div className={`input-row ${recording ? 'recording' : ''}`}>
            {recording && (
              <div className="live-volume-bars">
                <div className="volume-bar bg1" />
                <div className="volume-bar bg2" />
                <div className="volume-bar bg3" />
                <div className="volume-bar bg4" />
                <div className="volume-bar bg5" />
              </div>
            )}
            <textarea
              ref={inputRef}
              className="debate-textarea"
              placeholder={
                recording   ? '🔴 Recording… click mic to stop and transcribe'
                : aiLoading ? 'AI is thinking…'
                : ending    ? 'Ending debate…'
                :             'Type your argument… (Enter to send)'
              }
              value={recording ? liveTranscript : input}
              onChange={(e) => !recording && setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={blocked}
              rows={2}
            />

            <div className="input-actions">
              <button
                className={`mic-btn ${recording ? 'active' : ''} ${processing ? 'processing' : ''}`}
                onClick={handleMicClick}
                disabled={aiLoading || ending}
                title={recording ? 'Stop recording' : 'Record voice'}
              >
                {processing     ? <Loader2 size={18} className="spin-icon" />
                  : recording   ? <MicOff size={18} />
                  :               <Mic size={18} />}
              </button>
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={blocked || !input.trim()}
                title="Send argument"
              >
                <Send size={18} />
              </button>
            </div>
          </div>

          {recording && (
            <div className="recording-hint">
              🔴 Recording in progress — speak clearly, click mic to transcribe
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

function MessageBubble({ message }) {
  const isUser = message.sender === 'user';
  return (
    <div className={`message-bubble ${isUser ? 'user' : 'ai'} animate-fade-up`}>
      <div className={`bubble-avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div className="bubble-body">
        <div className="bubble-sender">{isUser ? 'You' : 'AI'}</div>
        <div className="bubble-text">{message.content}</div>
      </div>
    </div>
  );
}

