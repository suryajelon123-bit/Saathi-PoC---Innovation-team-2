import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Share2,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  MOTIVATIONAL_LINES,
  type Lang,
  type ThemeItem,
  type WeekPlan,
} from '../data';
import { ReadAloudButton, SaathiMascot } from './SaathiMascot';
import { logEvent } from '../utils/telemetry';
import {
  getTeacherLevelProgress,
  getWeekMicroSteps,
  stepStorageKey,
} from '../utils/gamification';

interface ThemePathViewProps {
  theme: ThemeItem;
  lang: Lang;
  points: number;
  completedWeeks: number[];
  checkedSteps: Record<string, boolean>;
  onToggleStep: (themeId: string, weekNum: 1 | 2 | 3 | 4, stepNum: 1 | 2 | 3) => void;
  onCompleteWeek: (weekNum: 1 | 2 | 3 | 4) => void;
  onBack: () => void;
  onOpenWeek: (weekNum: 1 | 2 | 3 | 4) => void;
  onOpenAskSaathi: () => void;
}

const WINDING_OFFSETS = ['translate-x-0', 'translate-x-8 sm:translate-x-10', '-translate-x-7 sm:-translate-x-9', 'translate-x-4'];

export function ThemePathView({
  theme,
  lang,
  points,
  completedWeeks,
  checkedSteps,
  onToggleStep,
  onCompleteWeek,
  onBack,
  onOpenWeek,
  onOpenAskSaathi,
}: ThemePathViewProps) {
  const highestCompleted = completedWeeks.length > 0 ? Math.max(...completedWeeks) : 0;
  const currentUnlocked = Math.min(4, highestCompleted + 1) as 1 | 2 | 3 | 4;
  const allDone = completedWeeks.length >= 4;

  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | 4>(currentUnlocked);
  const [lockedHintLevel, setLockedHintLevel] = useState<number | null>(null);
  const [whyOpen, setWhyOpen] = useState<boolean>(false);
  const [storiesOpen, setStoriesOpen] = useState<boolean>(false);
  const [stepToast, setStepToast] = useState<string | null>(null);
  const actionCardRef = useRef<HTMLDivElement | null>(null);

  const shouldScrollCardRef = useRef<boolean>(false);

  useEffect(() => {
    setSelectedLevel(currentUnlocked);
    setWhyOpen(false);
    setStoriesOpen(false);
    setLockedHintLevel(null);
  }, [theme.id, currentUnlocked]);

  useEffect(() => {
    if (!shouldScrollCardRef.current) return;
    shouldScrollCardRef.current = false;
    const rafId = requestAnimationFrame(() => {
      actionCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => cancelAnimationFrame(rafId);
  }, [selectedLevel]);

  const activeWeekPlan =
    theme.weeks.find((w) => w.weekNumber === selectedLevel) || theme.weeks[0];
  const microSteps = getWeekMicroSteps(theme, activeWeekPlan);
  const doneStepsCount = microSteps.filter(
    (s) => checkedSteps[stepStorageKey(theme.id, activeWeekPlan.weekNumber, s.stepNumber)]
  ).length;
  const isActiveWeekDone = completedWeeks.includes(activeWeekPlan.weekNumber);

  const levelInfo = getTeacherLevelProgress(points);

  const audienceLabel =
    theme.audience === 'hm'
      ? lang === 'hi'
        ? 'हेड सर / HM'
        : 'Headmasters'
      : theme.audience === 'teacher'
      ? lang === 'hi'
        ? 'शिक्षक'
        : 'Teachers'
      : lang === 'hi'
      ? 'स्कूल साथी'
      : 'Teachers & HMs';

  const readText = `${theme.title[lang]}. ${activeWeekPlan.title[lang]}. ${activeWeekPlan.action[lang]}`;

  const handleSelectLevelNode = (weekNum: 1 | 2 | 3 | 4, isLocked: boolean) => {
    if (isLocked) {
      setLockedHintLevel(weekNum);
      return;
    }
    setLockedHintLevel(null);
    shouldScrollCardRef.current = true;
    setSelectedLevel(weekNum);
    logEvent('week_opened', { theme_id: theme.id, week: weekNum }, lang);
  };

  const handleStepTap = (weekNum: 1 | 2 | 3 | 4, stepNum: 1 | 2 | 3) => {
    const key = stepStorageKey(theme.id, weekNum, stepNum);
    const wasChecked = Boolean(checkedSteps[key]);
    onToggleStep(theme.id, weekNum, stepNum);
    if (!wasChecked) {
      setStepToast(
        lang === 'hi'
          ? '+5 ⭐ बढ़िया! कदम पूरा हुआ'
          : '+5 ⭐ Nice! Step completed'
      );
      window.setTimeout(() => setStepToast(null), 2200);
    }
  };

  return (
    <div className="px-3.5 pt-3 pb-28 max-w-3xl mx-auto">
      {/* Top Back + Read Aloud */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-3.5 inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E6E3F3] text-[#1E1B4B] font-semibold text-sm active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'hi' ? 'सभी प्लान' : 'All plans'}</span>
        </button>

        <ReadAloudButton text={readText} lang={lang} screen="theme_stepper" variant="purple" />
      </div>

      {/* Compact Theme Banner + Collapsible "Why this matters" */}
      <div
        style={{ backgroundColor: theme.color }}
        className="rounded-2xl p-4 text-white shadow-sm"
      >
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-white/85 mb-1">
          <span>
            {theme.evidencePercent
              ? `${theme.evidencePercent} · ${audienceLabel}`
              : audienceLabel}
          </span>
          <span className="tabular-nums font-bold">
            {lang === 'hi' ? `लेवल ${completedWeeks.length}/4` : `Level ${completedWeeks.length}/4`}
          </span>
        </div>

        <h1 className="text-xl font-extrabold leading-snug">{theme.title[lang]}</h1>

        {/* 4-Level Progress Track */}
        <div className="mt-3 h-2 w-full rounded-full bg-black/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${Math.max(8, (completedWeeks.length / 4) * 100)}%` }}
          />
        </div>

        {/* Collapsible Non-Essential Context: Why this matters */}
        <button
          type="button"
          onClick={() => setWhyOpen((prev) => !prev)}
          aria-expanded={whyOpen}
          className="mt-2.5 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white"
        >
          <span>
            {lang === 'hi' ? 'यह क्यों ज़रूरी है?' : 'Why this matters'}
          </span>
          {whyOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {whyOpen ? (
          <p className="mt-1.5 text-sm text-white/95 leading-relaxed bg-black/15 rounded-xl p-3">
            {theme.why[lang]}
          </p>
        ) : null}
      </div>

      {/* Unified 4-Level Journey with Inline Action Plan Card Below Active Level */}
      <section
        aria-label={lang === 'hi' ? 'लेवल रास्ता' : 'Level path'}
        className="mt-4 bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <p className="text-xs font-extrabold text-[#7C3AED]">
              {levelInfo.current.icon} {levelInfo.current.title[lang]}
            </p>
            <h2 className="text-sm font-extrabold text-[#1E1B4B]">
              {lang === 'hi' ? 'आपकी 4-लेवल यात्रा' : 'Your 4-Level Journey'}
            </h2>
          </div>
          <span className="text-xs font-extrabold text-[#6D28D9] tabular-nums">
            ⭐ {points}
          </span>
        </div>

        <div className="relative flex flex-col items-center gap-3 py-1">
          {theme.weeks.map((week, idx) => {
            const isDone = completedWeeks.includes(week.weekNumber);
            const isCurrent = !isDone && week.weekNumber === currentUnlocked;
            const isLocked = !isDone && week.weekNumber > currentUnlocked;
            const isSelected = week.weekNumber === activeWeekPlan.weekNumber;

            return (
              <div key={week.weekNumber} className="w-full flex flex-col items-center">
                {/* Level Node Row */}
                <div
                  data-tour-target={idx === 0 ? 'tour-level-nodes' : undefined}
                  className={`relative flex items-center gap-3 ${WINDING_OFFSETS[idx]}`}
                >
                  {isCurrent ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 w-16 h-16 rounded-full bg-[#7C3AED]/30 animate-node-ring pointer-events-none"
                    />
                  ) : null}

                  <button
                    type="button"
                    onClick={() => handleSelectLevelNode(week.weekNumber, isLocked)}
                    aria-label={`Level ${week.weekNumber}: ${week.title[lang]}`}
                    className={`relative z-10 w-16 h-16 rounded-full flex flex-col items-center justify-center font-black shadow-md transition-transform active:scale-95 border-4 ${
                      isDone
                        ? 'bg-[#16A34A] border-[#BBF7D0] text-white'
                        : isSelected || isCurrent
                        ? 'bg-[#7C3AED] border-[#DDD6FE] text-white'
                        : 'bg-[#E2E8F0] border-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-7 h-7 stroke-[3]" />
                    ) : isLocked ? (
                      <Lock className="w-5 h-5" />
                    ) : (
                      <>
                        <span className="text-[10px] font-bold opacity-85 leading-none">
                          {lang === 'hi' ? 'लेवल' : 'LVL'}
                        </span>
                        <span className="text-lg tabular-nums leading-tight">
                          {week.weekNumber}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectLevelNode(week.weekNumber, isLocked)}
                    className={`min-h-[48px] max-w-[190px] px-3 py-2 rounded-xl text-left border transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'bg-[#F3EEFF] border-[#7C3AED] shadow-xs'
                        : isDone
                        ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                        : isLocked
                        ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                        : 'bg-white border-[#E6E3F3]'
                    }`}
                  >
                    <p className="text-[11px] font-extrabold text-[#7C3AED] whitespace-nowrap">
                      {isDone
                        ? lang === 'hi'
                          ? `लेवल ${week.weekNumber} · पूरा ✓`
                          : `Level ${week.weekNumber} · Done ✓`
                        : isCurrent
                        ? lang === 'hi'
                          ? `लेवल ${week.weekNumber} · अभी खेलें`
                          : `Level ${week.weekNumber} · Active`
                        : lang === 'hi'
                        ? `लेवल ${week.weekNumber} · लॉक`
                        : `Level ${week.weekNumber} · Locked`}
                    </p>
                    <p className="text-xs font-bold text-[#1E1B4B] leading-snug line-clamp-2">
                      {week.title[lang].replace(/^(हफ़्ता|Week)\s*\d+:\s*/i, '')}
                    </p>
                  </button>

                  {isCurrent ? (
                    <div className="hidden sm:block shrink-0" aria-hidden="true">
                      <SaathiMascot size={42} mood="cheer" />
                    </div>
                  ) : null}
                </div>

                {/* Inline Locked Hint directly under the tapped locked level */}
                {lockedHintLevel === week.weekNumber ? (
                  <p className="mt-2.5 w-full max-w-md text-xs font-semibold text-[#B45309] bg-[#FEF3C7] rounded-xl px-3 py-2 text-center animate-sheet-up">
                    {lang === 'hi'
                      ? `लेवल ${lockedHintLevel} खोलने के लिए पहले लेवल ${currentUnlocked} का एक्शन प्लान पूरा करें।`
                      : `Finish Level ${currentUnlocked}'s action plan first to unlock Level ${lockedHintLevel}.`}
                  </p>
                ) : null}

                {/* Inline Action Plan Focus Card directly below the respective selected level */}
                {isSelected ? (
                  <div ref={actionCardRef} className="w-full mt-3 space-y-3 animate-sheet-up">
                    <div className="bg-white rounded-2xl border-2 border-[#7C3AED] p-4 sm:p-5 shadow-md">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold text-[#7C3AED] inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>
                              {lang === 'hi'
                                ? `लेवल ${activeWeekPlan.weekNumber} · मुख्य एक्शन प्लान`
                                : `Level ${activeWeekPlan.weekNumber} · Action Plan Focus`}
                            </span>
                          </p>
                          <h2 className="text-lg sm:text-xl font-extrabold text-[#1E1B4B] leading-snug mt-0.5">
                            {activeWeekPlan.title[lang]}
                          </h2>
                        </div>
                        <span className="text-xs font-extrabold text-[#6D28D9] bg-[#F3EEFF] px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                          {doneStepsCount}/3 {lang === 'hi' ? 'कदम' : 'steps'}
                        </span>
                      </div>

                      {/* Highlighted Core Action Plan Callout */}
                      <div className="mt-3 rounded-2xl bg-[#F3EEFF] border border-[#DDD6FE] p-3.5">
                        <p className="text-[11px] font-extrabold text-[#6D28D9]">
                          {lang === 'hi'
                            ? 'इस हफ़्ते बस यही एक काम करें:'
                            : 'Your 1 key action this week:'}
                        </p>
                        <p className="mt-1 text-base font-extrabold text-[#1E1B4B] leading-relaxed">
                          {activeWeekPlan.action[lang]}
                        </p>
                      </div>

                      {stepToast ? (
                        <div
                          role="status"
                          className="mt-3 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] px-3 py-2 text-xs font-extrabold text-[#15803D] text-center animate-sheet-up"
                        >
                          {stepToast}
                        </div>
                      ) : null}

                      {/* Interactive Step-by-Step Checklist */}
                      <div data-tour-target="tour-micro-steps" className="mt-4 space-y-2.5">
                        {microSteps.map((step, sIdx) => {
                          const key = stepStorageKey(
                            theme.id,
                            activeWeekPlan.weekNumber,
                            step.stepNumber
                          );
                          const checked = Boolean(checkedSteps[key]);

                          return (
                            <div key={step.stepNumber} className="relative flex gap-3">
                              <div className="flex flex-col items-center shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStepTap(activeWeekPlan.weekNumber, step.stepNumber)
                                  }
                                  aria-label={`${step.label[lang]} ${
                                    checked ? 'completed' : 'mark done'
                                  }`}
                                  className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all active:scale-90 ${
                                    checked
                                      ? 'bg-[#16A34A] border-[#BBF7D0] text-white'
                                      : 'bg-[#F8F7FC] border-[#C4B5FD] text-[#6D28D9]'
                                  }`}
                                >
                                  {checked ? (
                                    <Check className="w-5 h-5 stroke-[3]" />
                                  ) : (
                                    <span className="tabular-nums">{step.stepNumber}</span>
                                  )}
                                </button>
                                {sIdx < microSteps.length - 1 ? (
                                  <div
                                    aria-hidden="true"
                                    className={`w-0.5 flex-1 my-1 rounded-full ${
                                      checked ? 'bg-[#16A34A]' : 'bg-[#E6E3F3]'
                                    }`}
                                  />
                                ) : null}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleStepTap(activeWeekPlan.weekNumber, step.stepNumber)
                                }
                                className={`flex-1 min-h-[64px] rounded-2xl p-3 text-left border transition-all active:scale-[0.99] ${
                                  checked
                                    ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                                    : 'bg-[#F8F7FC] border-[#E6E3F3] hover:border-[#C4B5FD]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`text-xs font-extrabold ${
                                      checked ? 'text-[#15803D]' : 'text-[#6D28D9]'
                                    }`}
                                  >
                                    {step.label[lang]}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B5775] tabular-nums shrink-0">
                                    <Clock className="w-3 h-3" />
                                    <span>{step.duration[lang]}</span>
                                    <span className="text-[#7C3AED] font-extrabold">
                                      +{step.xp}⭐
                                    </span>
                                  </span>
                                </div>
                                <p className="mt-1 text-sm font-semibold text-[#1E1B4B] leading-relaxed">
                                  {step.detail[lang]}
                                </p>
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Primary Action Plan Completion CTA */}
                      <button
                        type="button"
                        data-tour-target="tour-solve-btn"
                        onClick={() => onCompleteWeek(activeWeekPlan.weekNumber)}
                        className={`mt-5 w-full min-h-[54px] rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-md ${
                          isActiveWeekDone || doneStepsCount >= 3
                            ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                            : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white'
                        }`}
                      >
                        <Check className="w-5 h-5 stroke-[2.75]" />
                        <span>
                          {isActiveWeekDone
                            ? lang === 'hi'
                              ? `लेवल ${activeWeekPlan.weekNumber} हल हो गया — फिर जश्न मनाएं 🎉`
                              : `Level ${activeWeekPlan.weekNumber} Solved — Celebrate Again 🎉`
                            : lang === 'hi'
                            ? `मैंने यह हल कर दिखाया! (+50 ⭐)`
                            : `I solved this! (+50 ⭐)`}
                        </span>
                      </button>
                    </div>

                    {/* Collapsible Sample Stories from Teachers */}
                    <div className="bg-[#F8F7FC] rounded-2xl border border-[#E6E3F3] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setStoriesOpen((prev) => !prev)}
                        aria-expanded={storiesOpen}
                        className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#F3EEFF]/60"
                      >
                        <div>
                          <p className="text-sm font-extrabold text-[#1E1B4B]">
                            {lang === 'hi'
                              ? 'दूसरे शिक्षकों ने कैसे किया (2 कहानियाँ)'
                              : 'See how other teachers did it (2 stories)'}
                          </p>
                          <p className="text-xs text-[#5B5775]">
                            {lang === 'hi'
                              ? 'देखने या सुनने के लिए दबाएं'
                              : 'Tap to expand or listen'}
                          </p>
                        </div>
                        {storiesOpen ? (
                          <ChevronUp className="w-5 h-5 text-[#7C3AED] shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-[#7C3AED] shrink-0" />
                        )}
                      </button>

                      {storiesOpen ? (
                        <div className="px-4 pb-4 pt-2 space-y-3 border-t border-[#E6E3F3] bg-white">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {activeWeekPlan.stories.map((st) => (
                              <div
                                key={st.id}
                                className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3.5 flex flex-col justify-between gap-2.5"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2 text-xs text-[#5B5775] mb-1">
                                    <span className="font-bold text-[#1E1B4B]">
                                      {st.teacher[lang]}
                                    </span>
                                    <span>{st.district[lang]}</span>
                                  </div>
                                  <p className="text-sm text-[#332E54] leading-relaxed">
                                    {st.story[lang]}
                                  </p>
                                </div>
                                <div className="flex justify-end">
                                  <ReadAloudButton
                                    text={`${st.teacher[lang]}: ${st.story[lang]}`}
                                    lang={lang}
                                    screen={`story_${st.id}`}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenWeek(activeWeekPlan.weekNumber)}
                            className="w-full min-h-[44px] rounded-xl bg-[#F3EEFF] text-[#6D28D9] font-bold text-xs inline-flex items-center justify-center gap-1"
                          >
                            <span>
                              {lang === 'hi'
                                ? 'लेवल कार्ड अलग से खोलें'
                                : 'Open dedicated level card'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {/* Connector line leading to the next level */}
                {idx < theme.weeks.length - 1 ? (
                  <div
                    aria-hidden="true"
                    className={`w-1 h-5 rounded-full mt-2.5 ${
                      isDone ? 'bg-[#16A34A]' : 'bg-[#DDD6FE]'
                    }`}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* Floating Ask Saathi Button */}
      <button
        type="button"
        onClick={onOpenAskSaathi}
        className="fixed right-4 bottom-18 z-30 min-h-[48px] px-4 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm shadow-lg inline-flex items-center gap-2 transition-transform active:scale-95"
      >
        <Bot className="w-5 h-5" />
        <span>{lang === 'hi' ? 'साथी से पूछें' : 'Ask Saathi'}</span>
      </button>
    </div>
  );
}

interface WeekCardViewProps {
  theme: ThemeItem;
  week: WeekPlan;
  lang: Lang;
  isCompleted: boolean;
  checkedSteps: Record<string, boolean>;
  onToggleStep: (themeId: string, weekNum: 1 | 2 | 3 | 4, stepNum: 1 | 2 | 3) => void;
  onBack: () => void;
  onCompleteWeek: () => void;
  onOpenAskSaathi: () => void;
  previewMode?: boolean;
}

export function WeekCardView({
  theme,
  week,
  lang,
  isCompleted,
  checkedSteps,
  onToggleStep,
  onBack,
  onCompleteWeek,
  onOpenAskSaathi,
  previewMode = false,
}: WeekCardViewProps) {
  const [storiesOpen, setStoriesOpen] = useState(false);
  const microSteps = getWeekMicroSteps(theme, week);
  const fullReadText = `${week.title[lang]}. ${week.action[lang]}. ${week.stories[0].teacher[lang]}: ${week.stories[0].story[lang]}`;

  return (
    <div className="px-4 pt-3 pb-28 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-3 inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E6E3F3] text-[#1E1B4B] font-semibold text-sm active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'hi' ? 'लेवल मैप पर जाएं' : 'Back to levels'}</span>
        </button>

        <ReadAloudButton
          text={fullReadText}
          lang={lang}
          screen={`week_${week.weekNumber}`}
          variant="purple"
          label={lang === 'hi' ? 'सुनें' : 'Listen'}
        />
      </div>

      {/* Main Action Plan Card */}
      <div className="bg-white rounded-2xl border-2 border-[#7C3AED] p-5 shadow-md">
        <p className="text-xs font-bold text-[#7C3AED]">
          {theme.title[lang]} ·{' '}
          {lang === 'hi' ? `लेवल ${week.weekNumber}/4` : `Level ${week.weekNumber}/4`}
        </p>
        <h1 className="mt-1 text-xl font-extrabold text-[#1E1B4B]">{week.title[lang]}</h1>

        <div className="mt-3 rounded-2xl bg-[#F3EEFF] border border-[#DDD6FE] p-3.5">
          <p className="text-xs font-extrabold text-[#6D28D9]">
            {lang === 'hi' ? 'आपका मुख्य एक्शन प्लान' : 'Key Action Plan'}
          </p>
          <p className="mt-1 text-base font-extrabold text-[#1E1B4B] leading-relaxed">
            {week.action[lang]}
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {microSteps.map((step) => {
            const key = stepStorageKey(theme.id, week.weekNumber, step.stepNumber);
            const checked = Boolean(checkedSteps[key]);
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => onToggleStep(theme.id, week.weekNumber, step.stepNumber)}
                className={`w-full min-h-[56px] rounded-xl p-3 text-left border flex items-start gap-3 transition-colors ${
                  checked
                    ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                    : 'bg-[#F8F7FC] border-[#E6E3F3]'
                }`}
              >
                <span
                  className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                    checked ? 'bg-[#16A34A] text-white' : 'bg-[#7C3AED] text-white'
                  }`}
                >
                  {checked ? <Check className="w-4 h-4 stroke-[3]" /> : step.stepNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#6D28D9]">
                      {step.label[lang]}
                    </span>
                    <span className="text-[11px] font-bold text-[#5B5775] tabular-nums">
                      {step.duration[lang]} · +{step.xp}⭐
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1E1B4B] mt-0.5 leading-relaxed">
                    {step.detail[lang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onCompleteWeek}
          className={`mt-5 w-full min-h-[52px] rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${
            isCompleted
              ? 'bg-[#16A34A] text-white'
              : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-md'
          }`}
        >
          <Check className="w-5 h-5 stroke-[2.75]" />
          <span>
            {isCompleted
              ? lang === 'hi'
                ? 'हल हो चुका है — फिर जश्न मनाएं'
                : 'Solved — celebrate again'
              : lang === 'hi'
              ? 'मैंने यह हल कर दिखाया! (+50 ⭐)'
              : 'I solved this! (+50 ⭐)'}
          </span>
        </button>
      </div>

      {/* Collapsible Stories Accordion */}
      <div className="mt-4 bg-white rounded-2xl border border-[#E6E3F3] overflow-hidden">
        <button
          type="button"
          onClick={() => setStoriesOpen((p) => !p)}
          aria-expanded={storiesOpen}
          className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-2 text-left"
        >
          <span className="text-sm font-extrabold text-[#1E1B4B]">
            {lang === 'hi' ? 'देखें दूसरे शिक्षकों ने क्या किया (2)' : 'See how others did it (2)'}
          </span>
          {storiesOpen ? (
            <ChevronUp className="w-5 h-5 text-[#7C3AED]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#7C3AED]" />
          )}
        </button>

        {storiesOpen ? (
          <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#F1EEF9] pt-3">
            {week.stories.map((st) => (
              <div
                key={st.id}
                className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3.5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5B5775] mb-1.5">
                    <span className="font-bold text-[#1E1B4B]">{st.teacher[lang]}</span>
                    <span>{st.district[lang]}</span>
                  </div>
                  <p className="text-sm text-[#332E54] leading-relaxed">{st.story[lang]}</p>
                </div>
                <div className="flex justify-end">
                  <ReadAloudButton
                    text={`${st.teacher[lang]}: ${st.story[lang]}`}
                    lang={lang}
                    screen={`story_${st.id}`}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Floating Ask Saathi Button */}
      <button
        type="button"
        onClick={onOpenAskSaathi}
        className={`${previewMode ? 'absolute' : 'fixed'} right-4 bottom-18 z-30 min-h-[48px] px-4 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm shadow-lg inline-flex items-center gap-2 transition-transform active:scale-95`}
      >
        <Bot className="w-5 h-5" />
        <span>{lang === 'hi' ? 'साथी से पूछें' : 'Ask Saathi'}</span>
      </button>
    </div>
  );
}

interface WinModalProps {
  theme: ThemeItem;
  weekNumber: 1 | 2 | 3 | 4;
  lang: Lang;
  points: number;
  lineIndex: number;
  onNext: () => void;
  onClose: () => void;
  previewMode?: boolean;
}

const CONFETTI_PIECES = [
  { left: '5%', color: '#7C3AED', tx: '-28px', rot: '180deg', delay: '0ms' },
  { left: '12%', color: '#F97316', tx: '22px', rot: '260deg', delay: '40ms' },
  { left: '20%', color: '#E11D48', tx: '-16px', rot: '210deg', delay: '80ms' },
  { left: '28%', color: '#16A34A', tx: '26px', rot: '300deg', delay: '20ms' },
  { left: '36%', color: '#F59E0B', tx: '-24px', rot: '240deg', delay: '100ms' },
  { left: '45%', color: '#0284C7', tx: '18px', rot: '190deg', delay: '60ms' },
  { left: '54%', color: '#9333EA', tx: '-20px', rot: '275deg', delay: '120ms' },
  { left: '63%', color: '#FB7185', tx: '24px', rot: '220deg', delay: '50ms' },
  { left: '72%', color: '#10B981', tx: '-18px', rot: '250deg', delay: '90ms' },
  { left: '81%', color: '#F59E0B', tx: '20px', rot: '310deg', delay: '70ms' },
  { left: '89%', color: '#7C3AED', tx: '-22px', rot: '200deg', delay: '110ms' },
  { left: '95%', color: '#E11D48', tx: '16px', rot: '280deg', delay: '30ms' },
];

export function WinModal({
  theme,
  weekNumber,
  lang,
  points,
  lineIndex,
  onNext,
  onClose,
  previewMode = false,
}: WinModalProps) {
  const [highFived, setHighFived] = useState(false);
  const isThemeFinished = weekNumber === 4;
  const motivational = MOTIVATIONAL_LINES[lineIndex % MOTIVATIONAL_LINES.length];
  const levelInfo = getTeacherLevelProgress(points);

  const shareMessage =
    lang === 'hi'
      ? `मैंने साथी ऐप पर "${theme.title.hi}" का लेवल ${weekNumber} पूरा किया! 🎉 हर छोटा कदम स्कूल में बड़ा बदलाव लाता है।`
      : `I just completed Level ${weekNumber} of "${theme.title.en}" on Saathi! 🎉 Every small step creates real change in school.`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  return (
    <div
      className={`${previewMode ? 'absolute' : 'fixed'} inset-0 z-50 bg-[#1E1B4B]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden`}
      role={previewMode ? undefined : 'dialog'}
      aria-modal={previewMode ? undefined : true}
    >
      <div className={`pointer-events-none ${previewMode ? 'absolute' : 'fixed'} inset-x-0 top-10 max-w-md mx-auto h-72 overflow-hidden`}>
        {CONFETTI_PIECES.map((c, i) => (
          <span
            key={i}
            style={
              {
                left: c.left,
                backgroundColor: c.color,
                animationDelay: c.delay,
                '--tx': c.tx,
                '--rot': c.rot,
              } as React.CSSProperties
            }
            className="confetti-piece absolute top-0 w-3 h-3 rounded-xs"
          />
        ))}
      </div>

      <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 text-center shadow-2xl border border-[#E6E3F3] animate-sheet-up">
        <div className="flex justify-center mb-2">
          <SaathiMascot size={isThemeFinished ? 86 : 74} mood="cheer" />
        </div>

        <p className="text-xs font-extrabold uppercase tracking-wide text-[#7C3AED]">
          {lang === 'hi'
            ? `लेवल ${weekNumber} एक्शन प्लान पूरा!`
            : `Level ${weekNumber} Action Plan Done!`}
        </p>

        <h2 className="mt-1 text-2xl font-extrabold text-[#1E1B4B]">
          {isThemeFinished
            ? lang === 'hi'
              ? 'बहुत बधाई! आप चैंपियन हैं 🏅'
              : 'Congratulations! You Crushed All 4 Levels 🏅'
            : lang === 'hi'
            ? 'बहुत बधाई! आप कर सकते हैं 🎉'
            : 'Congratulations, You Got This! 🎉'}
        </h2>

        {/* XP Highlight Strip */}
        <div className="mt-3 flex items-center justify-center text-sm font-extrabold tabular-nums">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F3EEFF] text-[#7C3AED]">
            ⭐ +50 XP
          </span>
        </div>

        {/* Live Teacher Level Progress inside Win Modal */}
        <div className="mt-3 rounded-2xl bg-[#F8F7FC] border border-[#E6E3F3] p-3 text-left">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-[#1E1B4B]">
              {levelInfo.current.icon} {levelInfo.current.title[lang]}
            </span>
            <span className="text-[#7C3AED] tabular-nums">⭐ {points}</span>
          </div>
          <div className="mt-1.5 h-2 w-full rounded-full bg-[#EDE9FE] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${levelInfo.progressPct}%`,
                backgroundColor: levelInfo.current.color,
              }}
            />
          </div>
        </div>

        {isThemeFinished ? (
          <div className="mt-3 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] p-3 text-sm font-bold text-[#92400E] inline-flex items-center justify-center gap-2 w-full">
            <Sparkles className="w-5 h-5 text-[#D97706] shrink-0" />
            <span>
              {lang === 'hi'
                ? 'नया बैज मिला: पक्के साथी (Problem Solver)!'
                : 'Badge Earned: Problem Solver!'}
            </span>
          </div>
        ) : null}

        <p className="mt-3 text-sm text-[#4B4766] leading-relaxed">{motivational[lang]}</p>

        {/* Interactive High-Five Motivation Button */}
        <button
          type="button"
          onClick={() => setHighFived(true)}
          className={`mt-3 w-full min-h-[44px] rounded-xl font-extrabold text-xs transition-all active:scale-95 ${
            highFived
              ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]'
              : 'bg-[#F3EEFF] text-[#6D28D9] hover:bg-[#EDE9FE]'
          }`}
        >
          {highFived
            ? lang === 'hi'
              ? '🙌 हाई-फाइव! आपकी क्लास को आप पर गर्व है!'
              : '🙌 High-Five! Your classroom is lucky to have you!'
            : lang === 'hi'
            ? '✋ खुद को शाबाशी (हाई-फाइव) दें!'
            : '✋ Tap for a High-Five!'}
        </button>

        <div className="mt-4 flex flex-col gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              logEvent('win_shared_whatsapp', { theme_id: theme.id, week: weekNumber }, lang)
            }
            className="w-full min-h-[48px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          >
            <Share2 className="w-4 h-4" />
            <span>{lang === 'hi' ? 'WhatsApp पर भेजें' : 'Share on WhatsApp'}</span>
          </a>

          <button
            type="button"
            onClick={onNext}
            className="w-full min-h-[50px] rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          >
            <span>
              {isThemeFinished
                ? lang === 'hi'
                  ? 'दूसरे प्लान देखें'
                  : 'See other plans'
                : lang === 'hi'
                ? `अगला लेवल (लेवल ${weekNumber + 1})`
                : `Next Level (Level ${weekNumber + 1})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] text-xs font-semibold text-[#5B5775] hover:text-[#1E1B4B]"
          >
            {lang === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
