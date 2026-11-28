import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, ChevronDown, ChevronRight, ChevronUp, Flame } from 'lucide-react';
import { THEMES, type AudienceRole, type Lang, type ThemeItem } from '../data';
import { ReadAloudButton } from './SaathiMascot';
import { setTelemetryPersona } from '../utils/telemetry';
import type { DailyGoalStatus } from '../utils/dailyGoal';

interface ProblemsHomeProps {
  lang: Lang;
  progress: Record<string, number[]>;
  dailyGoal?: DailyGoalStatus;
  onQuickStartDailyGoal?: () => void;
  onSelectTheme: (theme: ThemeItem) => void;
}

const LIVE_TILE_GROUPS: number[][] = [
  [0, 3],
  [1, 5, 8],
  [2, 4, 7],
];

export function ProblemsHome({
  lang,
  progress,
  dailyGoal,
  onQuickStartDailyGoal,
  onSelectTheme,
}: ProblemsHomeProps) {
  const [groupIndex, setGroupIndex] = useState(0);
  const [roleFilter, setRoleFilter] = useState<AudienceRole>('all');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);

  useEffect(() => {
    const id = setInterval(() => {
      setGroupIndex((prev) => (prev + 1) % LIVE_TILE_GROUPS.length);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const activeLiveIndices = LIVE_TILE_GROUPS[groupIndex];

  const readSummaryText =
    lang === 'hi'
      ? 'आज किस प्लान पर काम करना है? कोई एक कार्ड चुनें और लेवल 1 शुरू करें।'
      : 'Which plan do you want to try today? Tap any card to start Level 1.';

  const getTileGridClass = (theme: ThemeItem, idx: number): string => {
    if (theme.treemapSpan === 'hero') {
      return 'col-span-2 lg:col-span-2 lg:row-span-2 min-h-[144px] lg:min-h-[240px]';
    }
    if (theme.treemapSpan === 'major') {
      return 'col-span-1 lg:col-span-1 min-h-[132px] lg:min-h-[116px]';
    }
    if (theme.treemapSpan === 'medium') {
      return 'col-span-1 min-h-[116px]';
    }
    if (idx === THEMES.length - 1) {
      return 'col-span-2 lg:col-span-2 min-h-[92px]';
    }
    return 'col-span-1 min-h-[104px]';
  };

  const isRoleMatch = (theme: ThemeItem): boolean => {
    if (roleFilter === 'all') return true;
    return theme.audience === roleFilter || theme.audience === 'both';
  };

  const totalDoneLevels = Object.values(progress).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="px-3.5 pt-3 pb-28 max-w-5xl mx-auto">
      {/* Focused Action Plans Header + Read aloud */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B] leading-tight">
            {lang === 'hi' ? 'आज का प्लान चुनें' : 'Pick Today’s Plan'}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5B5775]">
            {lang === 'hi'
              ? `किसी भी कार्ड पर दबाएं और लेवल 1 से शुरू करें${totalDoneLevels > 0 ? ` · ${totalDoneLevels} लेवल पूरे` : ''}`
              : `Tap any card to start Level 1${totalDoneLevels > 0 ? ` · ${totalDoneLevels} levels done` : ''}`}
          </p>
        </div>
        <ReadAloudButton text={readSummaryText} lang={lang} screen="problems_home" variant="purple" />
      </div>

      {/* Compact Daily Goal Tracker (24h consistency indicator) */}
      {dailyGoal ? (
        <div
          className={`mb-3 rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5 shadow-xs ${
            dailyGoal.goalMetToday
              ? 'bg-[#F0FDF4] border-[#BBF7D0]'
              : 'bg-white border-[#DDD6FE]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                dailyGoal.goalMetToday
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#FEF3C7] text-[#EA580C]'
              }`}
            >
              {dailyGoal.goalMetToday ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Flame className="w-4 h-4 fill-current" />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={`text-xs font-extrabold leading-tight truncate ${
                  dailyGoal.goalMetToday ? 'text-[#15803D]' : 'text-[#1E1B4B]'
                }`}
              >
                {dailyGoal.goalMetToday
                  ? lang === 'hi'
                    ? 'आज का दैनिक लक्ष्य पूरा ✓'
                    : 'Daily Goal Complete ✓'
                  : lang === 'hi'
                  ? 'आज का लक्ष्य: 24 घंटे में 1 कदम (+5 ⭐)'
                  : 'Daily Goal: 1 quick step every 24h (+5 ⭐)'}
              </p>
              <p className="text-[11px] font-semibold text-[#5B5775] truncate">
                {dailyGoal.goalMetToday
                  ? lang === 'hi'
                    ? `बढ़िया लय! ${Math.max(1, dailyGoal.streakDays)} दिन सक्रिय`
                    : `Great consistency! ${Math.max(1, dailyGoal.streakDays)}-day streak`
                  : lang === 'hi'
                  ? 'कोई भी प्लान खोलकर 1 छोटा कदम पूरा करें'
                  : 'Open a plan & check 1 step to keep your streak'}
              </p>
            </div>
          </div>

          {dailyGoal.goalMetToday ? (
            <span className="px-2.5 py-1 rounded-lg bg-white border border-[#BBF7D0] text-[11px] font-extrabold text-[#15803D] tabular-nums shrink-0">
              🔥 {Math.max(1, dailyGoal.streakDays)}d
            </span>
          ) : onQuickStartDailyGoal ? (
            <button
              type="button"
              data-track-id="daily_goal_home_btn"
              onClick={onQuickStartDailyGoal}
              className="min-h-[36px] px-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shrink-0 transition-transform active:scale-95"
            >
              {lang === 'hi' ? 'शुरू करें →' : 'Try 1 →'}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Collapsible Filter & Guide Drawer (Keeps Action Plan Cards Front & Center) */}
      <div className="mb-3">
        <button
          type="button"
          onClick={() => setFilterOpen((p) => !p)}
          aria-expanded={filterOpen}
          className="min-h-[40px] px-3 rounded-xl bg-white border border-[#E6E3F3] text-xs font-bold text-[#6D28D9] inline-flex items-center gap-1.5"
        >
          <span>
            {roleFilter === 'all'
              ? lang === 'hi'
                ? 'भूमिका चुनें: सबके लिए'
                : 'Filter: For all'
              : roleFilter === 'teacher'
              ? lang === 'hi'
                ? 'भूमिका: शिक्षक'
                : 'Filter: Teachers'
              : lang === 'hi'
              ? 'भूमिका: हेड सर / HM'
              : 'Filter: Headmasters'}
          </span>
          {filterOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {filterOpen ? (
          <div
            role="group"
            aria-label={lang === 'hi' ? 'अपनी भूमिका चुनें' : 'Filter by role'}
            className="mt-2 grid grid-cols-3 gap-1 p-1 bg-[#EDE9FE] rounded-2xl"
          >
            {(
              [
                { id: 'all', hi: 'सबके लिए', en: 'For all' },
                { id: 'teacher', hi: 'शिक्षक', en: 'Teachers' },
                { id: 'hm', hi: 'हेड सर / HM', en: 'Headmasters' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRoleFilter(item.id);
                  if (item.id === 'teacher' || item.id === 'hm') {
                    setTelemetryPersona(item.id);
                  }
                }}
                className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  roleFilter === item.id
                    ? 'bg-white text-[#6D28D9] shadow-xs'
                    : 'text-[#4B4766] hover:text-[#1E1B4B]'
                }`}
              >
                {item[lang]}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Metro-style Proportional Live-Tile Treemap */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {THEMES.map((theme, idx) => {
          const completedWeeks = progress[theme.id] || [];
          const isCompleted = completedWeeks.length >= 4;
          const isLiveStatVisible = activeLiveIndices.includes(idx);
          const highlighted = isRoleMatch(theme);

          return (
            <button
              key={theme.id}
              type="button"
              data-tour-target={idx === 0 ? 'tour-plan-card' : undefined}
              onClick={() => onSelectTheme(theme)}
              style={{ backgroundColor: theme.color }}
              className={`group relative overflow-hidden rounded-xl p-3 text-left text-white flex flex-col justify-between transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] shadow-sm ${getTileGridClass(
                theme,
                idx
              )} ${highlighted ? 'opacity-100' : 'opacity-40'}`}
            >
              {/* Top row: verified percentage (when available) or audience + completion status */}
              <div className="flex items-start justify-between gap-2 w-full">
                {theme.evidencePercent ? (
                  <span className="text-lg sm:text-xl font-black tracking-tight tabular-nums leading-none">
                    {theme.evidencePercent}
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-white/85">
                    {theme.audience === 'hm'
                      ? lang === 'hi'
                        ? 'हेड सर / HM'
                        : 'Headmasters'
                      : theme.audience === 'teacher'
                      ? lang === 'hi'
                        ? 'शिक्षक'
                        : 'Teachers'
                      : lang === 'hi'
                      ? 'स्कूल साथी'
                      : 'School team'}
                  </span>
                )}

                {completedWeeks.length > 0 ? (
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold bg-black/25 px-2 py-0.5 rounded-md tabular-nums shrink-0">
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : null}
                    <span>{completedWeeks.length}/4</span>
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-white/75 shrink-0 transition-transform group-hover:translate-x-0.5" />
                )}
              </div>

              {/* Bottom animated content: flips cleanly between Title and Live Stat */}
              <div className="mt-2 min-h-[44px] flex flex-col justify-end">
                {isLiveStatVisible ? (
                  <div key="live" className="animate-tile-slide">
                    <p className="text-xs font-semibold text-white/85">
                      {lang === 'hi' ? 'साथी स्कूलों से' : 'Other schools'}
                    </p>
                    <p className="text-sm sm:text-base font-extrabold leading-snug">
                      {theme.liveStat[lang]}
                    </p>
                  </div>
                ) : (
                  <div key="title" className="animate-tile-slide">
                    <h2
                      className={`font-extrabold leading-snug ${
                        theme.treemapSpan === 'hero'
                          ? 'text-lg sm:text-xl'
                          : 'text-sm sm:text-[15px]'
                      }`}
                    >
                      {theme.title[lang]}
                    </h2>
                    {theme.subNote && theme.treemapSpan === 'hero' ? (
                      <p className="mt-1 text-xs text-white/85 line-clamp-1">
                        {theme.subNote[lang]}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
