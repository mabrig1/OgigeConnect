import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceNote } from '../types';

export const MAX_VOICE_SECONDS = 30;

type State = 'idle' | 'recording';

/**
 * Records a real voice note with MediaRecorder when the browser allows the
 * microphone; otherwise falls back to a simulated clip so the flow still works.
 */
export function useVoiceRecorder(onError?: (msg: string) => void) {
  const [state, setState] = useState<State>('idle');
  const [seconds, setSeconds] = useState(0);
  const [note, setNote] = useState<VoiceNote | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const stream = useRef<MediaStream | null>(null);
  const startedAt = useRef(0);
  const simulated = useRef(false);

  const cleanupStream = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  const stop = useCallback(() => {
    if (state !== 'recording') return;
    const duration = Math.max(1, Math.min(MAX_VOICE_SECONDS, Math.round((Date.now() - startedAt.current) / 1000)));
    setState('idle');
    setSeconds(0);
    if (simulated.current || !recorder.current) {
      setNote({ durationSec: Math.max(3, duration) });
      return;
    }
    const rec = recorder.current;
    rec.onstop = () => {
      const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' });
      const reader = new FileReader();
      reader.onloadend = () => setNote({ durationSec: duration, dataUrl: String(reader.result) });
      reader.readAsDataURL(blob);
      cleanupStream();
    };
    rec.stop();
    recorder.current = null;
  }, [state]);

  const start = useCallback(async () => {
    setNote(null);
    chunks.current = [];
    simulated.current = false;
    const canRecord = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
    if (canRecord) {
      try {
        stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream.current, { audioBitsPerSecond: 24_000 });
        rec.ondataavailable = (e) => e.data.size > 0 && chunks.current.push(e.data);
        rec.start();
        recorder.current = rec;
      } catch {
        cleanupStream();
        simulated.current = true;
        onError?.('Microphone not available — recording a simulated clip instead.');
      }
    } else {
      simulated.current = true;
    }
    startedAt.current = Date.now();
    setSeconds(0);
    setState('recording');
  }, [onError]);

  // tick + auto-stop at the limit
  useEffect(() => {
    if (state !== 'recording') return;
    const id = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt.current) / 1000);
      setSeconds(s);
      if (s >= MAX_VOICE_SECONDS) stop();
    }, 250);
    return () => clearInterval(id);
  }, [state, stop]);

  useEffect(() => () => cleanupStream(), []);

  return {
    recording: state === 'recording',
    seconds,
    note,
    setNote,
    start,
    stop,
    toggle: state === 'recording' ? stop : start
  };
}
