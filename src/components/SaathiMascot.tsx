import React from 'react';
import { Volume2 } from 'lucide-react';
import type { Lang } from '../data';
import { speakText } from '../utils/voice';
import { logEvent } from '../utils/telemetry';

export function SaathiSparkle({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="saathiSparkleGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="55%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>
      <path
        d="M16 2C17.1 9.8 22.2 14.9 30 16C22.2 17.1 17.1 22.2 16 30C14.9 22.2 9.8 17.1 2 16C9.8 14.9 14.9 9.8 16 2Z"
        fill="url(#saathiSparkleGrad)"
      />
      <circle cx="26" cy="6" r="2.2" fill="#FBBF24" />
    </svg>
  );
}

/** Simple friendly SVG sun mascot "साथी" */
export function SaathiMascot({
  size = 64,
  mood = 'happy',
}: {
  size?: number;
  mood?: 'happy' | 'cheer';
}) {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-label="साथी शुभंकर"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="sunFaceGrad" x1="18" y1="18" x2="62" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      </defs>
      {/* Sun rays */}
      {rays.map((deg) => (
        <line
          key={deg}
          x1="40"
          y1="8"
          x2="40"
          y2="15"
          stroke={mood === 'cheer' ? '#FDE047' : '#FBBF24'}
          strokeWidth="4.5"
          strokeLinecap="round"
          transform={`rotate(${deg} 40 40)`}
        />
      ))}
      {/* Warm outer glow */}
      <circle cx="40" cy="40" r="24" fill="#FDE047" opacity="0.22" />
      {/* Sun face */}
      <circle cx="40" cy="40" r="21" fill="url(#sunFaceGrad)" />
      {/* Rosy cheeks */}
      <circle cx="28" cy="44" r="3" fill="#FB7185" opacity="0.55" />
      <circle cx="52" cy="44" r="3" fill="#FB7185" opacity="0.55" />
      {/* Friendly eyes */}
      <circle cx="33" cy="37" r="2.8" fill="#1E1B4B" />
      <circle cx="47" cy="37" r="2.8" fill="#1E1B4B" />
      <circle cx="33.8" cy="36" r="0.9" fill="#FFFFFF" />
      <circle cx="47.8" cy="36" r="0.9" fill="#FFFFFF" />
      {/* Warm smile */}
      <path
        d={mood === 'cheer' ? 'M32 45Q40 53 48 45' : 'M33 45.5Q40 50.5 47 45.5'}
        stroke="#7C2D12"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function ReadAloudButton({
  text,
  lang,
  screen,
  variant = 'indigo',
  label,
}: {
  text: string;
  lang: Lang;
  screen: string;
  variant?: 'indigo' | 'light' | 'onTile' | 'purple';
  label?: string;
}) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    logEvent('readaloud_tapped', { screen }, lang);
    speakText(text, lang);
  };

  const styles =
    variant === 'purple'
      ? 'bg-[#F3EEFF] text-[#6D28D9] border border-[#DDD6FE] hover:bg-[#EDE9FE] rounded-xl'
      : variant === 'light'
      ? 'bg-white text-[#1E1B4B] border border-[#DDD6FE] hover:bg-[#F3EEFF]'
      : variant === 'onTile'
      ? 'bg-black/25 text-white border border-white/25 hover:bg-black/35'
      : 'bg-[#2E296B] text-white border border-white/20 hover:bg-[#3B3585]';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={lang === 'hi' ? 'सुनें' : 'Read aloud'}
      className={`min-h-[48px] min-w-[48px] px-3 inline-flex items-center justify-center gap-1.5 font-bold text-sm transition-transform active:scale-95 shrink-0 ${styles}`}
    >
      <Volume2 className="w-5 h-5 shrink-0" />
      {label ? <span className="whitespace-nowrap">{label}</span> : null}
    </button>
  );
}
