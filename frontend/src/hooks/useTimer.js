import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer(durationMinutes, onExpire) {
  console.log('🔧 useTimer init:', { durationMinutes, totalSeconds: durationMinutes * 60 });
  const totalSeconds          = durationMinutes * 60;

  const [seconds, setSeconds] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef           = useRef(null);
  const expiredRef            = useRef(false);

  const start = useCallback(() => setRunning(true), []);
  const stop  = useCallback(() => setRunning(false), []);
  const reset = useCallback(() => {
    setRunning(false);
    setSeconds(totalSeconds);
    expiredRef.current = false;
  }, [totalSeconds]);

  useEffect(() => {
    console.log('🔄 useTimer effect deps:', { running, hasOnExpire: !!onExpire });
    if (!running) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        console.log('🛑 Interval cleared (not running)');
      }
      return;
    }

    console.log('⏰ useTimer: setInterval starting...');
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        console.log('⏳ Tick from', s);

        if (s <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          if (!expiredRef.current) {
            expiredRef.current = true;
            console.log('💥 EXPIRING - calling onExpire');
            onExpire?.();
          }
          console.log('💥 Set seconds to 0 - EXPIRED');
          return 0;
        }
        const newS = s - 1;
        console.log('⏳ Set seconds to', newS);
        return newS;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [running, onExpire]);

  const mins     = Math.floor(seconds / 60);
  const secs     = seconds % 60;
  const display  = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
  const pct      = ((totalSeconds - seconds) / totalSeconds) * 100;
  const isUrgent = seconds <= 60;

  return { seconds, display, pct, isUrgent, running, start, stop, reset };
}
