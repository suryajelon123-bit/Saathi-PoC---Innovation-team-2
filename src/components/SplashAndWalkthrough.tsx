import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Mic,
  Send,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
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

const WALKTHROUGH_STEPS = [
  {
    step: 1 as const,
    emoji: '🗺️',
    tabHint: { en: 'Tab 1 · Plans', hi: 'टैब 1 · प्लान' },
    title: {
      en: '1. Tap a plan & finish its levels',
      hi: '1. प्लान खोलें और लेवल पूरे करें',
    },
    desc: {
      en: 'Click any plan to see its 4 levels and quick 3-step guide. Finish a level and tap “I solved this” for +50 XP.',
      hi: 'किसी भी प्लान पर दबाकर 4 लेवल और 3-कदम गाइड देखें। लेवल पूरा करके “मैंने हल किया” दबाएं और +50 XP पाएं।',
    },
    tip: {
      en: 'Each level takes ~10 mins in class',
      hi: 'हर लेवल क्लास में बस 10 मिनट का है',
    },
  },
  {
    step: 2 as const,
    emoji: '🎙️',
    tabHint: { en: 'Tab 2 · Speak', hi: 'टैब 2 · बोलें' },
    title: {
      en: '2. Record your challenge or solution',
      hi: '2. बोलकर समस्या या समाधान भेजें',
    },
    desc: {
      en: 'Open Speak, pick Need Help or I solved this, tap the mic to record your voice, and send it to peers.',
      hi: 'बोलें टैब में मदद या समाधान चुनें, माइक दबाकर बोलें और सीधे दूसरे शिक्षकों को भेजें।',
    },
    tip: {
      en: 'No typing needed — speak in English or Hindi',
      hi: 'टाइप की ज़रूरत नहीं — बोलकर साझा करें',
    },
  },
  {
    step: 3 as const,
    emoji: '🏆',
    tabHint: { en: 'Tab 3 · Wins', hi: 'टैब 3 · जीत' },
    title: {
      en: '3. Check your leaderboard position',
      hi: '3. लीडरबोर्ड में अपनी रैंक देखें',
    },
    desc: {
      en: 'Open Wins to see your XP level, check your rank across your school, block, or district, and read stories.',
      hi: 'जीत टैब में अपना XP स्तर, स्कूल-ब्लॉक-ज़िले में अपनी रैंक और शिक्षकों की कहानियाँ देखें।',
    },
    tip: {
      en: 'Earn XP on every step, level & voice note',
      hi: 'हर कदम, लेवल और आवाज़ पर XP बढ़ता है',
    },
  },
];

function StepVisualPreview({ step, lang }: { step: 1 | 2 | 3; lang: Lang }) {
  if (step === 1) {
    return (
      <div className="rounded-2xl bg-[#F8F7FC] border border-[#DDD6FE] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-[#6D28D9]">
            {lang === 'hi' ? 'प्लान → 4 लेवल रास्ता' : 'Plan → 4-Level Path'}
          </span>
          <span className="text-[11px] font-black text-[#16A34A]">+50 XP</span>
        </div>
        <div className="flex items-center justify-between gap-1.5">
          {[1, 2, 3, 4].map((lvl) => (
            <div
              key={lvl}
              className={`flex-1 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold border ${
                lvl === 1
                  ? 'bg-[#16A34A] border-[#BBF7D0] text-white'
                  : lvl === 2
                  ? 'bg-[#7C3AED] border-[#DDD6FE] text-white'
                  : 'bg-white border-[#E6E3F3] text-[#64748B]'
              }`}
            >
              {lvl === 1 ? <Check className="w-4 h-4 stroke-[3]" /> : `L${lvl}`}
            </div>
          ))}
        </div>
        <div className="h-8 rounded-xl bg-[#7C3AED] text-white text-xs font-extrabold flex items-center justify-center gap-1">
          <Check className="w-3.5 h-3.5 stroke-[3]" />
          <span>{lang === 'hi' ? 'मैंने हल किया! (+50 ⭐)' : 'I solved this! (+50 ⭐)'}</span>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="rounded-2xl bg-[#F8F7FC] border border-[#DDD6FE] p-3 space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          <span className="h-7 rounded-lg bg-white border border-[#E6E3F3] text-[#6D28D9] text-[11px] font-extrabold flex items-center justify-center">
            {lang === 'hi' ? 'मदद / बात' : 'Need Help'}
          </span>
          <span className="h-7 rounded-lg bg-[#16A34A] text-white text-[11px] font-extrabold flex items-center justify-center">
            {lang === 'hi' ? 'मैंने हल किया!' : 'I solved this!'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-10 h-10 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
            <Mic className="w-5 h-5" />
          </span>
          <span className="flex-1 h-10 rounded-xl bg-white border border-[#DDD6FE] px-3 text-[11px] font-bold text-[#5B5775] flex items-center">
            {lang === 'hi' ? 'माइक दबाकर बोलें…' : 'Tap mic & speak…'}
          </span>
          <span className="h-10 px-3 rounded-xl bg-[#16A34A] text-white text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0">
            <Send className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'भेजें' : 'Send'}</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#F8F7FC] border border-[#DDD6FE] p-3 space-y-2">
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <span className="h-7 rounded-lg bg-[#7C3AED] text-white text-[11px] font-extrabold flex items-center justify-center">
          {lang === 'hi' ? 'स्कूल' : 'School'}
        </span>
        <span className="h-7 rounded-lg bg-white border border-[#E6E3F3] text-[#4B4766] text-[11px] font-bold flex items-center justify-center">
          {lang === 'hi' ? 'ब्लॉक' : 'Block'}
        </span>
        <span className="h-7 rounded-lg bg-white border border-[#E6E3F3] text-[#4B4766] text-[11px] font-bold flex items-center justify-center">
          {lang === 'hi' ? 'ज़िला' : 'District'}
        </span>
      </div>
      <div className="rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] px-3 py-2 flex items-center justify-between text-xs font-extrabold">
        <span className="inline-flex items-center gap-1.5 text-[#1E1B4B]">
          <Trophy className="w-4 h-4 text-[#D97706]" />
          <span>{lang === 'hi' ? '#1 आप (मेरा स्कूल)' : '#1 You (My School)'}</span>
        </span>
        <span className="text-[#7C3AED] tabular-nums">⭐ XP</span>
      </div>
    </div>
  );
}

export function FirstRunWalkthrough({
  lang,
  onChangeLang,
  onClose,
  previewMode = false,
}: {
  lang: Lang;
  onChangeLang: (next: Lang) => void;
  onClose: () => void;
  previewMode?: boolean;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = WALKTHROUGH_STEPS[stepIdx];

  useEffect(() => {
    if (previewMode) return;
    logEvent('walkthrough_step_viewed', { step_number: current.step }, lang);
  }, [current.step, lang, previewMode]);

  const handleReadStep = () => {
    const text = `${current.title[lang]}. ${current.desc[lang]}`;
    logEvent('readaloud_tapped', { screen: `walkthrough_step_${current.step}` }, lang);
    speakText(text, lang);
  };

  const handleSkip = () => {
    logEvent('walkthrough_skipped', { step_number: current.step }, lang);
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

  return (
    <div
      className={`${previewMode ? 'absolute' : 'fixed'} inset-0 z-50 bg-[#1E1B4B]/70 flex flex-col justify-end sm:justify-center items-center p-4`}
      role={previewMode ? undefined : 'dialog'}
      aria-modal={previewMode ? undefined : true}
      aria-label={lang === 'hi' ? 'साथी गाइड' : 'Saathi quick guide'}
    >
      {/* Step Dots */}
      <div className="mb-3 flex items-center gap-2 text-xs font-bold text-white/95">
        {WALKTHROUGH_STEPS.map((s, i) => (
          <button
            key={s.step}
            type="button"
            onClick={() => setStepIdx(i)}
            aria-label={`Step ${s.step}`}
            className={`h-2.5 rounded-full transition-all ${
              i === stepIdx ? 'w-8 bg-[#F97316]' : 'w-2.5 bg-white/45'
            }`}
          />
        ))}
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl border border-[#E6E3F3] animate-sheet-up">
        {/* Top Row: Language Switch + Skip */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1EEF9]">
          <div
            role="group"
            aria-label="Choose language"
            className="inline-flex items-center p-1 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE]"
          >
            <Globe className="w-4 h-4 text-[#7C3AED] ml-1.5 mr-1 shrink-0" />
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-extrabold transition-colors ${
                lang === 'en'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-[#4B4766] hover:text-[#1E1B4B]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('hi')}
              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-extrabold transition-colors ${
                lang === 'hi'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-[#4B4766] hover:text-[#1E1B4B]'
              }`}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="min-h-[44px] px-3 inline-flex items-center gap-1 rounded-xl text-[#5B5775] hover:bg-[#F8F7FC] text-xs font-bold"
          >
            <span>{lang === 'hi' ? 'छोड़ें' : 'Skip'}</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Pill + Listen Button */}
        <div className="flex items-center justify-between gap-2 mt-3.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F7FC] border border-[#E6E3F3] text-[11px] font-extrabold text-[#6D28D9]">
            <span>{lang === 'hi' ? `कदम ${current.step}/3` : `Step ${current.step} of 3`}</span>
            <span aria-hidden="true">·</span>
            <span>{current.tabHint[lang]}</span>
          </span>

          <button
            type="button"
            onClick={handleReadStep}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl bg-[#F3EEFF] text-[#6D28D9] font-extrabold text-xs active:scale-95"
          >
            <Volume2 className="w-4 h-4" />
            <span>{lang === 'hi' ? 'सुनें' : 'Listen'}</span>
          </button>
        </div>

        {/* Main Guide Content */}
        <div className="flex items-start gap-3 my-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] border border-[#DDD6FE] flex items-center justify-center text-2xl shrink-0">
            {current.emoji}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-[#1E1B4B] leading-snug">
              {current.title[lang]}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#4B4766] leading-relaxed">
              {current.desc[lang]}
            </p>
          </div>
        </div>

        {/* Visual Mini-Preview Card for instant comprehension */}
        <StepVisualPreview step={current.step} lang={lang} />

        <p className="mt-2.5 text-[11px] font-bold text-[#6D28D9] text-center">
          💡 {current.tip[lang]}
        </p>

        {/* Thumb-Friendly Bottom Controls */}
        <div className="mt-3.5 flex items-center gap-2">
          {stepIdx > 0 ? (
            <button
              type="button"
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="min-h-[52px] px-4 rounded-2xl bg-[#F8F7FC] border border-[#E6E3F3] text-[#1E1B4B] font-bold text-sm inline-flex items-center justify-center gap-1 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{lang === 'hi' ? 'पीछे' : 'Back'}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 min-h-[52px] rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-base inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-md"
          >
            <span>
              {stepIdx < WALKTHROUGH_STEPS.length - 1
                ? lang === 'hi'
                  ? 'आगे बढ़ें'
                  : 'Next'
                : lang === 'hi'
                ? 'चलिए शुरू करें'
                : 'Start solving'}
            </span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
