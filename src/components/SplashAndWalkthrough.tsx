import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Globe, Volume2, X } from 'lucide-react';
import type { Lang } from '../data';
import { SaathiMascot, SaathiSparkle } from './SaathiMascot';
import { speakText } from '../utils/voice';
import { logEvent } from '../utils/telemetry';

export function SplashScreen({
  lang,
  onDone,
}: {
  lang: Lang;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1400);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <button
      type="button"
      onClick={onDone}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8F7FC] px-6 text-center cursor-pointer"
      aria-label="Saathi"
    >
      <div className="mb-5">
        <SaathiMascot size={88} mood="cheer" />
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-4xl font-extrabold tracking-tight saathi-brand-gradient">
          Saathi
        </span>
        <SaathiSparkle className="w-8 h-8" />
      </div>
      <p className="text-lg font-bold text-[#1E1B4B]">
        {lang === 'hi' ? 'साथी — साथ मिलकर हल' : 'Saathi — Together we solve'}
      </p>
      <p className="mt-1.5 text-sm text-[#5B5775]">
        {lang === 'hi'
          ? 'शिक्षकों और हेड सर का अपना मददगार ऐप'
          : 'Voice-first action plans for teachers & headmasters'}
      </p>
    </button>
  );
}

export type TourStage = 'plans_home' | 'plan_levels' | 'speak' | 'wins';

interface TourStep {
  id: string;
  step: number;
  section: 1 | 2 | 3;
  stage: TourStage;
  targetSelector: string;
  sectionLabel: { en: string; hi: string };
  title: { en: string; hi: string };
  desc: { en: string; hi: string };
  cta: { en: string; hi: string };
}

const WALKTHROUGH_STEPS: TourStep[] = [
  {
    id: 'tour_lang_switch',
    step: 1,
    section: 1,
    stage: 'plans_home',
    targetSelector: '[data-tour-target="tour-lang-toggle"]',
    sectionLabel: {
      en: 'WELCOME · LANGUAGE',
      hi: 'स्वागत है · भाषा चुनें',
    },
    title: {
      en: 'STEP 1: Choose English or हिन्दी anytime',
      hi: 'कदम 1: अपनी पसंदीदा भाषा चुनें',
    },
    desc: {
      en: 'Pick your language below—or tap EN / हिं at the top right anytime to switch text and voice.',
      hi: 'नीचे English या हिन्दी चुनें — या ऊपर कोने से कभी भी भाषा और आवाज़ बदलें।',
    },
    cta: { en: 'Continue →', hi: 'आगे बढ़ें →' },
  },
  {
    id: 'tour_plan_card',
    step: 2,
    section: 1,
    stage: 'plans_home',
    targetSelector: '[data-tour-target="tour-plan-card"]',
    sectionLabel: {
      en: 'PLANS FLOW · 1 OF 4',
      hi: 'प्लान गाइड · 1 / 4',
    },
    title: {
      en: 'STEP 2: Tap any Plan card to open it',
      hi: 'कदम 2: किसी भी प्लान कार्ड को दबाकर खोलें',
    },
    desc: {
      en: 'Pick a classroom challenge (like Attendance or Foundational Reading) to open its 4-week guided action plan.',
      hi: 'अपनी कक्षा की जरूरत चुनें और 4 हफ़्तों का आसान एक्शन प्लान खोलें।',
    },
    cta: { en: 'Open a plan →', hi: 'प्लान देखें →' },
  },
  {
    id: 'tour_plan_levels',
    step: 3,
    section: 1,
    stage: 'plan_levels',
    targetSelector: '[data-tour-target="tour-level-nodes"]',
    sectionLabel: {
      en: 'PLANS FLOW · 2 OF 4',
      hi: 'प्लान गाइड · 2 / 4',
    },
    title: {
      en: 'STEP 3: See your 4 Weekly Levels',
      hi: 'कदम 3: अपने 4 साप्ताहिक लेवल देखें',
    },
    desc: {
      en: 'Each plan has 4 weekly levels. Start on Level 1 now—completing each level unlocks the next level automatically.',
      hi: 'हर प्लान में 4 साप्ताहिक लेवल हैं। लेवल 1 से शुरू करें—हर लेवल पूरा करने पर अगला लेवल अपने-आप खुल जाएगा।',
    },
    cta: { en: 'Got it', hi: 'समझ गया' },
  },
  {
    id: 'tour_micro_steps',
    step: 4,
    section: 1,
    stage: 'plan_levels',
    targetSelector: '[data-tour-target="tour-micro-steps"]',
    sectionLabel: {
      en: 'PLANS FLOW · 3 OF 4',
      hi: 'प्लान गाइड · 3 / 4',
    },
    title: {
      en: 'STEP 4: Complete the 3 steps one by one',
      hi: 'कदम 4: एक-एक करके तीनों आसान काम पूरे करें',
    },
    desc: {
      en: 'Tap each step as you finish it: prepare in 2 mins, try in class for 10 mins, and note what worked (+5 ⭐ each).',
      hi: 'एक के बाद एक तीनों कदम दबाएं—2 मिनट की तैयारी, कक्षा में 10 मिनट का प्रयोग और अनुभव (+5 ⭐ हर कदम पर)।',
    },
    cta: { en: 'Got it', hi: 'समझ गया' },
  },
  {
    id: 'tour_solve_btn',
    step: 5,
    section: 1,
    stage: 'plan_levels',
    targetSelector: '[data-tour-target="tour-solve-btn"]',
    sectionLabel: {
      en: 'PLANS FLOW · 4 OF 4',
      hi: 'प्लान गाइड · 4 / 4',
    },
    title: {
      en: 'STEP 5: Complete the full Plan & share your win',
      hi: 'कदम 5: पूरा प्लान समाप्त करें और अपनी जीत साझा करें',
    },
    desc: {
      en: 'Tap “I solved this! (+50 ⭐)” after each level until Level 4 is done, then share your certificate win on WhatsApp or in Speak.',
      hi: 'हर लेवल के बाद “मैंने यह हल कर दिखाया! (+50 ⭐)” दबाएं। लेवल 4 पूरा होने पर WhatsApp या बोलें टैब पर साझा करें।',
    },
    cta: { en: 'Next: Speak →', hi: 'आगे: बोलें →' },
  },
  {
    id: 'tour_speak_mode',
    step: 6,
    section: 2,
    stage: 'speak',
    targetSelector: '[data-tour-target="tour-speak-mode"]',
    sectionLabel: {
      en: 'SPEAK FLOW · 1 OF 3',
      hi: 'बोलें गाइड · 1 / 3',
    },
    title: {
      en: 'STEP 6: Pick “Need Help” or “I solved this!”',
      hi: 'कदम 6: “मदद” या “मैंने हल किया!” चुनें',
    },
    desc: {
      en: 'Switch between asking for classroom ideas or sharing what worked for you, then tap the matching Plan topic just below.',
      hi: 'सवाल पूछने के लिए “मदद” या अपना तरीका बताने के लिए “मैंने हल किया!” चुनें, फिर नीचे संबंधित प्लान चुनें।',
    },
    cta: { en: 'Got it', hi: 'समझ गया' },
  },
  {
    id: 'tour_speak_starters',
    step: 7,
    section: 2,
    stage: 'speak',
    targetSelector: '[data-tour-target="tour-speak-starters"]',
    sectionLabel: {
      en: 'SPEAK FLOW · 2 OF 3',
      hi: 'बोलें गाइड · 2 / 3',
    },
    title: {
      en: 'STEP 7: Tap a Quick Starter or review your text',
      hi: 'कदम 7: झटपट शुरू करें या अपना संदेश पढ़ें',
    },
    desc: {
      en: 'Tap any quick starter chip to fill the message box in one tap, or edit and listen back right inside the box below.',
      hi: 'नीचे दिए किसी भी सुझाव को दबाकर 1 सेकंड में लिखना शुरू करें या अपनी बात बदलें व सुनें।',
    },
    cta: { en: 'Got it', hi: 'समझ गया' },
  },
  {
    id: 'tour_speak_mic_send',
    step: 8,
    section: 2,
    stage: 'speak',
    targetSelector: '[data-tour-target="tour-speak-composer-actions"]',
    sectionLabel: {
      en: 'SPEAK FLOW · 3 OF 3',
      hi: 'बोलें गाइड · 3 / 3',
    },
    title: {
      en: 'STEP 8: Tap thumb Mic to Speak & Send (+25 ⭐)',
      hi: 'कदम 8: अंगूठे से माइक दबाकर बोलें और भेजें (+25 ⭐)',
    },
    desc: {
      en: 'Tap “Speak” with your thumb to record your voice, then tap “Send (+25 ⭐)” to post in Stories and share on WhatsApp.',
      hi: 'अंगूठे से “बोलें” माइक दबाकर रिकॉर्ड करें और “भेजें (+25 ⭐)” दबाकर कहानियों व WhatsApp पर साझा करें।',
    },
    cta: { en: 'Next: Wins →', hi: 'आगे: जीत →' },
  },
  {
    id: 'tour_wins_rank',
    step: 9,
    section: 3,
    stage: 'wins',
    targetSelector: '[data-tour-target="tour-wins-card"]',
    sectionLabel: {
      en: 'WINS & RANK · FINAL',
      hi: 'जीत और रैंक · अंतिम कदम',
    },
    title: {
      en: 'STEP 9: Check your XP Level & Leaderboard rank',
      hi: 'कदम 9: अपना XP स्तर और लीडरबोर्ड रैंक देखें',
    },
    desc: {
      en: 'Track your XP progress, see your rank across School, Block, and District, and applaud peer teachers’ stories.',
      hi: 'अपना XP स्तर, स्कूल-ब्लॉक-ज़िले में रैंक देखें और अन्य शिक्षकों की कहानियों का उत्साह बढ़ाएं।',
    },
    cta: { en: 'Got it, start!', hi: 'शुरू करें!' },
  },
];

interface SpotRect {
  top: number;
  left: number;
  width: number;
  height: number;
  viewportW: number;
  viewportH: number;
}

export function FirstRunWalkthrough({
  lang,
  onChangeLang,
  onNavigateStage,
  onClose,
  previewMode = false,
}: {
  lang: Lang;
  onChangeLang: (next: Lang) => void;
  onNavigateStage?: (stage: TourStage) => void;
  onClose: () => void;
  previewMode?: boolean;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [spot, setSpot] = useState<SpotRect | null>(null);
  const [cardHeight, setCardHeight] = useState<number>(245);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const scrolledStepRef = useRef<string | null>(null);
  const current = WALKTHROUGH_STEPS[stepIdx];

  useEffect(() => {
    if (previewMode) return;
    onNavigateStage?.(current.stage);
  }, [current.stage, onNavigateStage, previewMode]);

  useEffect(() => {
    if (previewMode) return;
    logEvent(
      'walkthrough_step_viewed',
      { step_number: current.section, screen: current.id },
      lang
    );
  }, [current.id, current.section, lang, previewMode]);

  useLayoutEffect(() => {
    let settleTimer: number | undefined;
    let rafId = 0;

    const measure = () => {
      if (previewMode) {
        setSpot({
          top: 4,
          left: 294,
          width: 88,
          height: 42,
          viewportW: 390,
          viewportH: 693,
        });
        return;
      }

      const target = document.querySelector(current.targetSelector) as HTMLElement | null;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (!target) {
        setSpot(null);
        return;
      }

      if (scrolledStepRef.current !== current.id) {
        scrolledStepRef.current = current.id;
        target.scrollIntoView({ behavior: 'auto', block: 'center' });
      }

      const rect = target.getBoundingClientRect();
      const pad = 6;
      setSpot({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: Math.min(vw - 8, rect.width + pad * 2),
        height: Math.min(vh - 8, rect.height + pad * 2),
        viewportW: vw,
        viewportH: vh,
      });

      if (cardRef.current) {
        setCardHeight(cardRef.current.offsetHeight);
      }
    };

    rafId = requestAnimationFrame(measure);
    if (!previewMode) {
      settleTimer = window.setTimeout(() => {
        rafId = requestAnimationFrame(measure);
      }, 70);
      window.addEventListener('resize', measure);
      window.addEventListener('scroll', measure, true);
    }
    return () => {
      cancelAnimationFrame(rafId);
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
      if (!previewMode) {
        window.removeEventListener('resize', measure);
        window.removeEventListener('scroll', measure, true);
      }
    };
  }, [current.id, current.stage, current.targetSelector, previewMode]);

  useLayoutEffect(() => {
    if (cardRef.current) {
      setCardHeight(cardRef.current.offsetHeight);
    }
  }, [stepIdx, lang]);

  const handleReadStep = () => {
    const text = `${current.title[lang]}. ${current.desc[lang]}`;
    logEvent('readaloud_tapped', { screen: current.id }, lang);
    speakText(text, lang);
  };

  const handleSkip = () => {
    logEvent(
      'walkthrough_skipped',
      { step_number: current.section, screen: current.id },
      lang
    );
    onClose();
  };

  const handleNext = () => {
    if (stepIdx < WALKTHROUGH_STEPS.length - 1) {
      setStepIdx((s) => s + 1);
    } else {
      logEvent('walkthrough_completed', { source: 'walkthrough' }, lang);
      onClose();
    }
  };

  // Compute floating popover placement anchored cleanly inside the viewport
  const vw = spot?.viewportW ?? (typeof window !== 'undefined' ? window.innerWidth : 390);
  const vh = spot?.viewportH ?? (typeof window !== 'undefined' ? window.innerHeight : 693);
  const cardWidth = Math.min(346, vw - 24);
  const estCardH = Math.max(210, cardHeight);

  let cardLeft = Math.round((vw - cardWidth) / 2);
  let placeAbove = false;
  let cardTop: number | undefined;
  let cardBottom: number | undefined;
  let arrowOffset = Math.round(cardWidth / 2);
  let showArrow = Boolean(spot);

  if (spot) {
    const targetCenterX = spot.left + spot.width / 2;
    cardLeft = Math.max(12, Math.min(vw - cardWidth - 12, Math.round(targetCenterX - cardWidth / 2)));
    arrowOffset = Math.max(24, Math.min(cardWidth - 24, Math.round(targetCenterX - cardLeft)));

    const spaceBelow = vh - (spot.top + spot.height);
    const spaceAbove = spot.top;

    if (spaceBelow >= estCardH + 18) {
      placeAbove = false;
      cardTop = Math.round(spot.top + spot.height + 12);
    } else if (spaceAbove >= estCardH + 18) {
      placeAbove = true;
      cardBottom = Math.round(vh - spot.top + 12);
    } else if (spaceBelow >= spaceAbove) {
      placeAbove = false;
      const desiredTop = Math.round(spot.top + spot.height + 12);
      const maxTop = Math.max(12, vh - estCardH - 12);
      cardTop = Math.min(desiredTop, maxTop);
      showArrow = desiredTop <= maxTop + 8;
    } else {
      placeAbove = true;
      const desiredBottom = Math.round(vh - spot.top + 12);
      const maxBottom = Math.max(12, vh - estCardH - 12);
      cardBottom = Math.min(desiredBottom, maxBottom);
      showArrow = desiredBottom <= maxBottom + 8;
    }
  } else {
    cardTop = Math.max(24, Math.round(vh * 0.25));
  }

  const progressPct = Math.round(((stepIdx + 1) / WALKTHROUGH_STEPS.length) * 100);

  return (
    <div
      ref={rootRef}
      className={`${previewMode ? 'absolute' : 'fixed'} inset-0 z-50 overflow-hidden`}
      role={previewMode ? undefined : 'dialog'}
      aria-modal={previewMode ? undefined : true}
      aria-label={lang === 'hi' ? 'साथी गाइड' : 'Saathi quick guide'}
    >
      {/* Dimmed spotlight overlay */}
      {spot ? (
        <div
          aria-hidden="true"
          style={{
            top: spot.top,
            left: spot.left,
            width: spot.width,
            height: spot.height,
            boxShadow: '0 0 0 9999px rgba(22, 19, 58, 0.64)',
          }}
          className="absolute rounded-2xl ring-2 ring-white shadow-lg pointer-events-none transition-all duration-200"
        />
      ) : (
        <div className="absolute inset-0 bg-[#16133A]/65 pointer-events-none" />
      )}

      {/* Floating Coachmark Card */}
      <div
        ref={cardRef}
        style={{
          width: cardWidth,
          left: cardLeft,
          top: cardTop,
          bottom: cardBottom,
        }}
        className="absolute bg-white rounded-2xl shadow-2xl border border-[#E6E3F3] overflow-visible animate-sheet-up"
      >
        {/* Pointer Arrow pointing directly to the spotlighted element */}
        {showArrow ? (
          <span
            aria-hidden="true"
            style={{ left: arrowOffset - 7 }}
            className={`absolute w-3.5 h-3.5 bg-white rotate-45 ${
              placeAbove
                ? '-bottom-1.5 border-r border-b border-[#E6E3F3]'
                : '-top-1.5 border-l border-t border-[#E6E3F3]'
            }`}
          />
        ) : null}

        {/* Top Progress Strip */}
        <div className="h-1.5 w-full bg-[#EDE9FE] rounded-t-2xl overflow-hidden">
          <div
            className="h-full bg-[#7C3AED] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-4">
          {/* Top Utility Row: Language Switcher + Listen + Close (×) */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <div
                role="group"
                aria-label="Choose language"
                className="inline-flex items-center p-0.5 rounded-lg bg-[#F3EEFF] border border-[#DDD6FE]"
              >
                <Globe className="w-3.5 h-3.5 text-[#7C3AED] ml-1 mr-0.5 shrink-0" />
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`min-h-[28px] px-2 rounded-md text-[11px] font-extrabold transition-colors ${
                    lang === 'en'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-[#4B4766] hover:text-[#1E1B4B]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('hi')}
                  className={`min-h-[28px] px-2 rounded-md text-[11px] font-extrabold transition-colors ${
                    lang === 'hi'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-[#4B4766] hover:text-[#1E1B4B]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <button
                type="button"
                onClick={handleReadStep}
                aria-label={lang === 'hi' ? 'सुनें' : 'Listen'}
                className="min-h-[30px] px-2 inline-flex items-center gap-1 rounded-lg bg-[#F8F7FC] border border-[#E6E3F3] text-[#6D28D9] font-bold text-[11px]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'सुनें' : 'Listen'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              aria-label={lang === 'hi' ? 'गाइड बंद करें' : 'Close guide'}
              className="min-h-[32px] min-w-[32px] -mr-1 rounded-lg inline-flex items-center justify-center text-[#5B5775] hover:bg-[#F8F7FC]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Section label */}
          <p className="text-[10px] font-extrabold tracking-wider uppercase text-[#7C3AED]">
            {current.sectionLabel[lang]}
          </p>

          {/* Step Heading + Concise Explanation */}
          <h2 className="mt-0.5 text-sm sm:text-base font-extrabold text-[#1E1B4B] leading-snug">
            {current.title[lang]}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#4B4766] leading-relaxed">
            {current.desc[lang]}
          </p>

          {/* Prominent Bilingual Picker right on Step 1 */}
          {current.id === 'tour_lang_switch' ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all ${
                  lang === 'en'
                    ? 'bg-[#7C3AED] border-[#7C3AED] text-white shadow-xs'
                    : 'bg-[#F8F7FC] border-[#DDD6FE] text-[#1E1B4B] hover:bg-[#F3EEFF]'
                }`}
              >
                English {lang === 'en' ? '✓' : ''}
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all ${
                  lang === 'hi'
                    ? 'bg-[#7C3AED] border-[#7C3AED] text-white shadow-xs'
                    : 'bg-[#F8F7FC] border-[#DDD6FE] text-[#1E1B4B] hover:bg-[#F3EEFF]'
                }`}
              >
                हिन्दी {lang === 'hi' ? '✓' : ''}
              </button>
            </div>
          ) : null}

          {/* Bottom Row: Step dots + Back + Primary CTA */}
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0">
              {WALKTHROUGH_STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepIdx(i)}
                  aria-label={`Step ${s.step}`}
                  className={`h-2 rounded-full transition-all ${
                    i === stepIdx ? 'w-4 bg-[#7C3AED]' : 'w-1.5 bg-[#DDD6FE]'
                  }`}
                />
              ))}
              {stepIdx > 0 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  className="ml-1.5 text-xs font-bold text-[#5B5775] hover:text-[#1E1B4B] whitespace-nowrap"
                >
                  {lang === 'hi' ? 'पीछे' : 'Back'}
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-xs sm:text-sm shadow-sm transition-transform active:scale-95 whitespace-nowrap shrink-0"
            >
              {current.cta[lang]}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
