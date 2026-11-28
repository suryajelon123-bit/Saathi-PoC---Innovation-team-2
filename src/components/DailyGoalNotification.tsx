import React from 'react';
import { ArrowRight, Flame, Volume2, X } from 'lucide-react';
import type { Lang, ThemeItem } from '../data';
import { speakText } from '../utils/voice';
import { logEvent } from '../utils/telemetry';

interface DailyGoalNotificationProps {
  lang: Lang;
  suggestedTheme: ThemeItem;
  hoursSinceLastStep: number | null;
  streakDays: number;
  onStartStep: (theme: ThemeItem) => void;
  onDismiss: () => void;
}

export function DailyGoalNotification({
  lang,
  suggestedTheme,
  hoursSinceLastStep,
  streakDays,
  onStartStep,
  onDismiss,
}: DailyGoalNotificationProps) {
  const isReturningAfter24h = hoursSinceLastStep !== null && hoursSinceLastStep >= 24;

  const headline = isReturningAfter24h
    ? lang === 'hi'
      ? 'आज का लक्ष्य: अपनी क्लास की लय बनाए रखें!'
      : 'Daily Goal: Keep your classroom momentum going!'
    : lang === 'hi'
    ? 'आज का छोटा लक्ष्य: बस 1 आसान कदम पूरा करें'
    : 'Daily Goal: Try 1 quick 2-minute step today';

  const body = isReturningAfter24h
    ? lang === 'hi'
      ? `पिछले ${hoursSinceLastStep >= 48 ? 'कुछ दिनों' : '24 घंटों'} से कोई कदम पूरा नहीं हुआ। "${suggestedTheme.title.hi}" का सिर्फ 1 कदम करके +5 ⭐ पाएं!`
      : `You haven’t completed a step in the last 24 hours. Finish 1 quick step in “${suggestedTheme.title.en}” for +5 ⭐!`
    : lang === 'hi'
    ? `"${suggestedTheme.title.hi}" में 2 मिनट का पहला कदम चुनें — हर छोटा बदलाव स्कूल को आगे बढ़ाता है (+5 ⭐)।`
    : `Take 2 minutes for 1 simple step in “${suggestedTheme.title.en}” — earn +5 ⭐ and spark a classroom win today.`;

  const handleListen = () => {
    logEvent('readaloud_tapped', { screen: 'daily_goal_notification' }, lang);
    speakText(`${headline}. ${body}`, lang);
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label={lang === 'hi' ? 'दैनिक लक्ष्य सूचना' : 'Daily Goal reminder'}
      className="fixed top-14 left-3 right-3 z-35 max-w-md mx-auto animate-sheet-up"
    >
      <div className="rounded-2xl bg-white border-2 border-[#C4B5FD] shadow-xl overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#7C3AED] via-[#EA580C] to-[#16A34A]" />
        <div className="p-3.5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#EA580C] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 fill-current" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                  {lang === 'hi'
                    ? streakDays > 0
                      ? `दैनिक लक्ष्य · ${streakDays} दिन की लय`
                      : 'दैनिक लक्ष्य · 24 घंटे याद दिलाना'
                    : streakDays > 0
                    ? `DAILY GOAL · ${streakDays}-DAY STREAK`
                    : 'DAILY GOAL · 24H REMINDER'}
                </span>

                <div className="flex items-center gap-1 -mr-1 -mt-1">
                  <button
                    type="button"
                    onClick={handleListen}
                    aria-label={lang === 'hi' ? 'सुनें' : 'Listen'}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-[#6D28D9] hover:bg-[#F3EEFF] inline-flex items-center justify-center"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    data-track-id="daily_goal_dismiss"
                    onClick={onDismiss}
                    aria-label={lang === 'hi' ? 'बाद में' : 'Dismiss reminder'}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-[#5B5775] hover:bg-[#F8F7FC] inline-flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h2 className="text-sm font-extrabold text-[#1E1B4B] leading-snug">
                {headline}
              </h2>
              <p className="mt-1 text-xs text-[#4B4766] leading-relaxed">
                {body}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  data-track-id="daily_goal_cta"
                  onClick={() => onStartStep(suggestedTheme)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-xs inline-flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
                >
                  <span>
                    {lang === 'hi' ? '1 कदम अभी करें' : 'Complete 1 step'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-bold text-[#5B5775] hover:bg-[#F8F7FC]"
                >
                  {lang === 'hi' ? 'बाद में' : 'Later'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
