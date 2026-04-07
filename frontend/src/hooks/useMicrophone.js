import { useState, useRef, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { messagesAPI } from '../utils/api.js';

export function useMicrophone() {
  const [recording, setRecording]   = useState(false);
  const [processing, setProcessing] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [volumeLevel, setVolumeLevel] = useState(0);
  const mediaRecorderRef            = useRef(null);
  const chunksRef                   = useRef([]);
  const streamRef                   = useRef(null);
  const recognitionRef              = useRef(null);
  const analyserRef                 = useRef(null);
  const canvasRef                   = useRef(null);
  const animationRef                = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const startRecording = useCallback(async () => {
// Secure context check first (getUserMedia requires HTTPS/localhost)
    if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      toast.error('Voice recording requires secure context (HTTPS or localhost). Use Chrome + localhost:3000');
      return;
    }
    
    // Browser/device checks first
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast.error('Microphone not supported in this browser. Use Chrome/Edge for best results.');
      return;
    }
    
    // Check permissions first
    try {
      const permission = await navigator.permissions.query({ name: 'microphone' });
      if (permission.state === 'denied') {
        toast.error('Microphone access denied. Check browser settings/site permissions.');
        return;
      }
    } catch (e) {
      // Permissions API not supported, proceed
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        }
      });
      streamRef.current = stream;

      // Audio analyser for volume visualization
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current = { analyser, dataArray, bufferLength };

      // MediaRecorder for blob backup
      const mimeType = 'audio/webm';
      const mr = new MediaRecorder(stream, { mimeType });
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onerror = (e) => {
        console.error('MediaRecorder error:', e);
        toast.error('Recording error');
        setRecording(false);
      };
      mediaRecorderRef.current = mr;
      mr.start(250);

      // Web Speech Recognition for live transcription (Chrome/Edge)
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 1;
        recognition.onresult = (event) => {
          let interim = '';
          let final = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i][0];
            if (result.confidence > 0.7 || result.isFinal) {
              if (result.isFinal) {
                final += result.transcript + ' ';
              } else {
                interim += result.transcript;
              }
            }
          }
          setLiveTranscript((final + interim).trim());
        };
        recognition.onerror = (event) => {
          console.error('Speech rec error:', event.error);
          if (recording && ['no-speech', 'audio-capture'].includes(event.error)) {
            // Auto restart
          }
        };
        recognition.onend = () => {
          if (recording) recognition.start();
        };
        recognitionRef.current = recognition;
recognition.start();
        toast.success('🎤 Live speech detection active!', { duration: 2000 });
      } else {
        toast.error('Live transcription requires Chrome/Edge. Recording audio only.');
      }

      // Volume animation
      const animateVolume = () => {
        const ctx = analyserRef.current;
        if (!ctx) return;
        const { analyser, dataArray, bufferLength } = ctx;
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b) / bufferLength;
        const level = Math.min(5, Math.floor(avg / 20));
        setVolumeLevel(level);
        animationRef.current = requestAnimationFrame(animateVolume);
      };
      animateVolume();

      setRecording(true);
      setLiveTranscript('');
      chunksRef.current = [];
    } catch (err) {
  console.error('Mic start error:', err);
      let userMsg = `Microphone failed: ${err.name}`;
      if (err.name === 'NotAllowedError') userMsg += ' → Allow in popup/privacy';
      else if (err.name === 'NotFoundError') userMsg += ' → Check Sound Input device/Windows Privacy';
      else if (err.name === 'NotReadableError') userMsg += ' → Mic used by other app';
      toast.error(userMsg);
      console.log('Available audio devices:', await navigator.mediaDevices.enumerateDevices().then(d => d.filter(x => x.kind === 'audioinput')));
    }
  }, []);

  const stopRecording = useCallback(async () => {
    setRecording(false);
    const transcript = liveTranscript.trim();
    setLiveTranscript('');
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    // Fallback blob if no live transcript
    if (!transcript && mediaRecorderRef.current) {
      return new Promise(async (resolve) => {
        const mr = mediaRecorderRef.current;
        if (mr.state !== 'inactive') {
          mr.onstop = async () => {
            setProcessing(true);
            try {
              const blobType = 'audio/webm';
              const blob = new Blob(chunksRef.current, { type: blobType });
// Pure client-side fallback - queue blob for browser STT or discard (no API)
              toast.info('Speech recorded - use Chrome for live STT or type message');
              const audio = new Audio(URL.createObjectURL(blob));
              audio.play(); // Optional playback
              resolve(''); // No API STT
              const text = data?.text?.trim() || '';
              if (!text) {
                toast.error('No speech detected. Speak louder/closer or try typing.');
              }
              resolve(text);
            } catch (err) {
              console.error('STT fallback failed:', err);
              toast.error('STT service unavailable. Use typing or Chrome for live speech.');
              resolve('');
            } finally {
              setProcessing(false);
              if (streamRef.current) {
                streamRef.current.getTracks().forEach(t => t.stop());
                streamRef.current = null;
              }
            }
          };
          mr.stop();
        } else {
          resolve('');
        }
      });
    }
    return transcript;
  }, [liveTranscript]);

  return { 
    recording, 
    processing, 
    liveTranscript,
    volumeLevel,
    startRecording, 
    stopRecording 
  };
}

