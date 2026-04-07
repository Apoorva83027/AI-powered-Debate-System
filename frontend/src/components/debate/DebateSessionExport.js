import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { debatesAPI, messagesAPI, evaluationAPI } from '../../utils/api';
import { useTimer } from '../../hooks/useTimer';
import { useMicrophone } from '../../hooks/useMicrophone';
import Timer from '../components/common/Timer';
import toast from 'react-hot-toast';
import {
  Send, Mic, MicOff, StopCircle, Bot, User,
  Loader2, ChevronUp
} from 'lucide-react';
import './DebateSession.css';

// Re-export page so App.jsx can import from pages/
export { default } from './DebateSession';
