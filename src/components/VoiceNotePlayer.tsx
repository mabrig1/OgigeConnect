import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play } from 'lucide-react';
import type { VoiceNote } from '../types';
import { formatDuration } from '../lib/format';

export function VoiceNotePlayer({ note, compact = false }: { note: VoiceNote; compact?: boolean }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audio.current?.pause(), []);

  const toggle = () => {
    if (!note.dataUrl) return;
    if (!audio.current) {
      audio.current = new Audio(note.dataUrl);
      audio.current.onended = () => setPlaying(false);
    }
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      void audio.current.play();
      setPlaying(true);
    }
  };

  const label = note.durationSec ? formatDuration(note.durationSec) : 'clip';
  if (!note.dataUrl) {
    return (
      <span className={`inline-flex items-center gap-1 font-semibold text-clay-dark ${compact ? 'text-[11px]' : 'text-xs'}`}>
        <Mic className="w-3.5 h-3.5" /> Voice note ({label})
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex items-center gap-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-clay-dark font-bold px-2.5 py-1 ${compact ? 'text-[11px]' : 'text-xs'}`}
      aria-label={playing ? 'Pause voice note' : 'Play voice note'}
    >
      {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      Voice note {label}
    </button>
  );
}
