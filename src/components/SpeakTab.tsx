import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { THEMES, type FeedPost, type Lang } from '../data';
import { ReadAloudButton, SaathiMascot } from './SaathiMascot';
import { logEvent } from '../utils/telemetry';

interface SpeakTabProps {
  lang: Lang;
  onAddPost: (post: FeedPost) => void;
  onGoToFeed: () => void;
}

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const VOICE_STARTERS = {
  working: {
    hi: [
      'मेरी क्लास में कुछ बच्चे पढ़ने में झिझकते हैं…',
      'बाहर से आए बच्चों को साथ लाने में मदद चाहिए…',
      'अभिभावकों को स्कूल से जोड़ने का आसान तरीका…',
    ],
    en: [
      'Some students in my class hesitate to read aloud…',
      'Need easy ways to help returning migrant children…',
      'Looking for simple ways to engage parents…',
    ],
  },
  solution: {
    hi: [
      'मैंने 4 कार्ड बनाकर बच्चों के 3 दोस्त-समूह बनाए…',
      'सुबह 5 मिनट ताली-पहेली से बच्चे समय पर आने लगे…',
      'माता-पिता को खुशखबरी का 1 फोन कॉल किया…',
    ],
    en: [
      'I made 4 reading cards and formed 3 friendly buddy groups…',
      'A 5-minute morning riddle got every child excited…',
      'I called 2 parents just to share good news about their child…',
    ],
  },
};

export function SpeakTab({ lang, onAddPost, onGoToFeed }: SpeakTabProps) {
  const [mode, setMode] = useState<'working' | 'solution'>('working');
  const [selectedThemeId, setSelectedThemeId] = useState<string>(THEMES[0].id);
  const [showAllTopics, setShowAllTopics] = useState<boolean>(false);
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [submittedMode, setSubmittedMode] = useState<'working' | 'solution' | null>(null);
  const [lastSubmittedText, setLastSubmittedText] = useState('');
  const [showInspiration, setShowInspiration] = useState<boolean>(false);
  const recognitionRef = useRef<SpeechRecInstance | null>(null);
  const baseTextRef = useRef<string>('');

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const selectedTheme = THEMES.find((t) => t.id === selectedThemeId) || THEMES[0];
  const visibleThemes = showAllTopics ? THEMES : THEMES.slice(0, 5);
  const isSolution = mode === 'solution';

  const promptTitle = isSolution
    ? lang === 'hi'
      ? 'कैसे हल किया? बोलकर बताएं'
      : 'How did you solve it?'
    : lang === 'hi'
    ? 'बोलकर अपनी बात रखें'
    : 'Speak your classroom note';

  const promptSub = isSolution
    ? lang === 'hi'
      ? 'आपका 1 छोटा तरीका सैकड़ों शिक्षकों की मदद करेगा।'
      : 'Your short idea inspires fellow teachers.'
    : lang === 'hi'
    ? 'नीचे अंगूठे से माइक दबाएं या कोई सुझाव चुनें।'
    : 'Tap the mic below with your thumb or pick a starter.';

  const handleMicToggle = () => {
    if (isRecording && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsRecording(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!Rec) {
      setSpeechNotice(
        lang === 'hi'
          ? 'इस फोन/ब्राउज़र में बोलकर लिखना चालू नहीं है — नीचे से एक सुझाव चुनें या लिखें।'
          : 'Voice typing is unavailable on this browser — tap a starter or type below.'
      );
      return;
    }

    setSpeechNotice(null);
    setSubmittedMode(null);
    baseTextRef.current = text.trim();
    logEvent('voice_started', { mode, theme_id: selectedThemeId }, lang);

    try {
      const rec = new Rec();
      rec.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
      rec.interimResults = true;
      rec.continuous = false;

      rec.onresult = (event) => {
        let spoken = '';
        for (let i = 0; i < event.results.length; i += 1) {
          spoken += event.results[i][0].transcript + ' ';
        }
        const cleanSpoken = spoken.trim();
        if (cleanSpoken) {
          setText(
            baseTextRef.current ? `${baseTextRef.current} ${cleanSpoken}` : cleanSpoken
          );
        }
      };

      rec.onerror = () => {
        setIsRecording(false);
        setSpeechNotice(
          lang === 'hi'
            ? 'माइक की अनुमति नहीं मिली — आप नीचे लिखकर या सुझाव दबाकर भेज सकते हैं।'
            : 'Microphone unavailable — tap a starter or type your note below.'
        );
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
      setIsRecording(true);
      rec.start();
    } catch {
      setIsRecording(false);
      setSpeechNotice(
        lang === 'hi'
          ? 'माइक चालू नहीं हो पाया — कृपया लिखकर या सुझाव दबाकर भेजें।'
          : 'Could not start microphone — please tap a starter or type below.'
      );
    }
  };

  const handleUseStarter = (starter: string) => {
    setSubmittedMode(null);
    setSpeechNotice(null);
    setText(starter);
  };

  const submitCurrentPost = () => {
    const clean = text.trim();
    if (!clean) return;

    const newPost: FeedPost = {
      id: `user-${Date.now()}`,
      author: { hi: 'आप (मेरा स्कूल)', en: 'You (My School)' },
      district: { hi: 'मेरा ब्लॉक', en: 'My Block' },
      themeId: selectedTheme.id,
      themeName: selectedTheme.title,
      text: { hi: clean, en: clean },
      claps: 1,
      kind: isSolution ? 'solution' : 'draft',
      isUserPost: true,
      timestampLabel: isSolution
        ? { hi: 'मेरा तरीका · अभी', en: 'My solution · just now' }
        : { hi: 'मेरा सवाल · अभी', en: 'My note · just now' },
    };

    logEvent('voice_completed', { mode, theme_id: selectedTheme.id, length: clean.length }, lang);
    onAddPost(newPost);
    setLastSubmittedText(clean);
    setText('');
    setSubmittedMode(mode);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCurrentPost();
  };

  const peerStories = selectedTheme.weeks[0].stories;

  return (
    <div className="px-4 pt-3 pb-24 max-w-2xl mx-auto space-y-3.5">
      {/* Top Context: Voice-First Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-[#1E1B4B] leading-snug">
            {promptTitle}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5B5775]">{promptSub}</p>
        </div>
        <ReadAloudButton
          text={`${promptTitle}. ${promptSub}`}
          lang={lang}
          screen="speak_tab"
          variant="purple"
        />
      </div>

      {/* Mode Switcher (48px+ touch targets) */}
      <div
        data-tour-target="tour-speak-mode"
        className="grid grid-cols-2 gap-2 p-1.5 bg-[#EDE9FE] rounded-2xl"
      >
        <button
          type="button"
          onClick={() => {
            setMode('working');
            setSubmittedMode(null);
          }}
          className={`min-h-[48px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
            mode === 'working'
              ? 'bg-white text-[#6D28D9] shadow-xs'
              : 'text-[#4B4766] hover:text-[#1E1B4B]'
          }`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span>{lang === 'hi' ? 'मदद / बात' : 'Need Help'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('solution');
            setSubmittedMode(null);
          }}
          className={`min-h-[48px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
            mode === 'solution'
              ? 'bg-[#16A34A] text-white shadow-xs'
              : 'text-[#4B4766] hover:text-[#1E1B4B]'
          }`}
        >
          <Trophy className="w-4 h-4 shrink-0" />
          <span>{lang === 'hi' ? 'मैंने हल किया!' : 'I solved this!'}</span>
        </button>
      </div>

      {/* Main Composer Card */}
      <form
        id="speak-composer-form"
        onSubmit={handleSubmit}
        className={`rounded-3xl border p-4 shadow-sm transition-colors space-y-3.5 ${
          isSolution
            ? 'bg-gradient-to-b from-[#F0FDF4] via-white to-white border-[#BBF7D0]'
            : 'bg-gradient-to-b from-[#F5F0FF] via-white to-white border-[#DDD6FE]'
        }`}
      >
        {/* 1. Plan Picker (44px+ touch pills) */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-extrabold text-[#5B5775]">
              {lang === 'hi' ? '1. कौन-सा प्लान चुनें?' : '1. Pick a plan'}
            </span>
            <button
              type="button"
              onClick={() => setShowAllTopics((prev) => !prev)}
              className="min-h-[44px] px-2.5 -mr-2 rounded-xl text-xs font-extrabold text-[#7C3AED] hover:bg-[#F3EEFF] inline-flex items-center gap-1"
            >
              <span>
                {showAllTopics
                  ? lang === 'hi'
                    ? 'कम दिखाएं'
                    : 'Show fewer'
                  : lang === 'hi'
                  ? `सभी ${THEMES.length} प्लान`
                  : `All ${THEMES.length} plans`}
              </span>
              {showAllTopics ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>

          <div
            className={
              showAllTopics
                ? 'flex flex-wrap gap-2'
                : 'flex overflow-x-auto gap-2 pb-1 -mx-1 px-1 snap-x'
            }
          >
            {visibleThemes.map((t) => {
              const active = t.id === selectedThemeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedThemeId(t.id)}
                  style={
                    active
                      ? { backgroundColor: t.color, borderColor: t.color, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all active:scale-95 text-left snap-start ${
                    showAllTopics ? '' : 'shrink-0 max-w-[230px]'
                  } ${
                    active
                      ? 'shadow-xs'
                      : 'bg-white border-[#E6E3F3] text-[#1E1B4B] hover:border-[#C4B5FD]'
                  }`}
                >
                  <span className={showAllTopics ? '' : 'line-clamp-1'}>{t.title[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Quick Voice Starters (44px+ touch chips) */}
        <div
          data-tour-target="tour-speak-starters"
          className="pt-3 border-t border-[#E6E3F3]"
        >
          <p className="text-xs font-extrabold text-[#5B5775] mb-2">
            {lang === 'hi'
              ? '2. झटपट शुरू करने के लिए दबाएं या नीचे बोलें/लिखें:'
              : '2. Tap a quick starter, or speak / type below:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {VOICE_STARTERS[mode][lang].map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => handleUseStarter(starter)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F3EEFF] border border-[#DDD6FE] text-left text-xs font-bold text-[#4B4766] transition-colors active:scale-[0.98]"
              >
                + {starter}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Unified Chat + Voice Input & Send Unit (Proximity + Common Region) */}
        <div
          className={`rounded-2xl border-2 bg-white overflow-hidden shadow-xs transition-colors ${
            isRecording
              ? 'border-[#E11D48]'
              : isSolution
              ? 'border-[#86EFAC] focus-within:border-[#16A34A]'
              : 'border-[#DDD6FE] focus-within:border-[#7C3AED]'
          }`}
        >
          <div className="p-3.5 space-y-2">
            <textarea
              id="speak-fallback-text"
              rows={3}
              maxLength={600}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (submittedMode) setSubmittedMode(null);
              }}
              placeholder={
                isSolution
                  ? lang === 'hi'
                    ? 'यहाँ बोलें या लिखें… जैसे: मैंने 4 कार्ड बनाकर बच्चों के 3 समूह बनाए…'
                    : 'Speak or type here… Example: I made 4 reading cards for 3 buddy groups…'
                  : lang === 'hi'
                  ? 'यहाँ बोलें या लिखें… जैसे: मेरी क्लास में बाहर से आए बच्चों को जोड़ने के तरीके…'
                  : 'Speak or type here… Example: Looking for easy ideas for returning kids…'
              }
              className="scroll-mt-20 w-full bg-transparent text-sm font-medium text-[#1E1B4B] placeholder:text-[#7B7696] focus:outline-none leading-relaxed resize-none"
            />

            {speechNotice ? (
              <p className="text-xs font-semibold text-[#B45309] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3 py-2">
                {speechNotice}
              </p>
            ) : null}

            {text.trim() ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <ReadAloudButton
                  text={text}
                  lang={lang}
                  screen="speak_preview"
                  variant="purple"
                  label={lang === 'hi' ? 'अपनी बात सुनें' : 'Listen back'}
                />
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="min-h-[44px] px-3 rounded-xl text-xs font-bold text-[#5B5775] hover:bg-[#F8F7FC] border border-[#E6E3F3] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'साफ़ करें' : 'Clear'}</span>
                </button>
              </div>
            ) : null}
          </div>

          {/* Directly Attached Voice Mic + Send Controls */}
          <div
            data-tour-target="tour-speak-composer-actions"
            className={`px-3 py-2.5 border-t ${
              isSolution
                ? 'bg-[#F0FDF4]/70 border-[#DCFCE7]'
                : 'bg-[#FAF8FF] border-[#EDE9FE]'
            }`}
          >
            <p className="text-[11px] font-bold text-[#5B5775] mb-2 text-center" aria-live="polite">
              {isRecording
                ? lang === 'hi'
                  ? '🎙️ सुन रहे हैं… बोलकर फिर माइक दबाएं'
                  : '🎙️ Listening… tap mic again to stop'
                : lang === 'hi'
                ? 'अंगूठे से माइक दबाएं और बोलें'
                : 'Tap mic with your thumb to speak'}
            </p>

            <div className="flex items-center gap-2">
              {/* Giant Thumb-Friendly Mic Button (64x64px) */}
              <div className="relative shrink-0">
                {isRecording ? (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1.5 rounded-2xl bg-[#E11D48]/30 animate-mic-ring pointer-events-none"
                  />
                ) : null}
                <button
                  type="button"
                  onClick={handleMicToggle}
                  aria-label={isRecording ? 'Stop recording' : 'Start speaking'}
                  className={`relative z-10 w-16 h-16 rounded-2xl flex flex-col items-center justify-center text-white shadow-md transition-transform active:scale-95 ${
                    isRecording
                      ? 'bg-[#E11D48]'
                      : isSolution
                      ? 'bg-[#16A34A] hover:bg-[#15803D]'
                      : 'bg-[#7C3AED] hover:bg-[#6D28D9]'
                  }`}
                >
                  {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                  <span className="mt-0.5 text-[10px] font-extrabold leading-none">
                    {isRecording
                      ? lang === 'hi'
                        ? 'रोकें'
                        : 'Stop'
                      : lang === 'hi'
                      ? 'बोलें'
                      : 'Speak'}
                  </span>
                </button>
              </div>

              {/* Primary Submit CTA (64px tall to match mic) */}
              <button
                type="submit"
                disabled={!text.trim()}
                className={`flex-1 min-h-[64px] px-4 rounded-2xl font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-md disabled:bg-[#CBD5E1] disabled:shadow-none text-white ${
                  isSolution
                    ? 'bg-[#16A34A] hover:bg-[#15803D]'
                    : 'bg-[#7C3AED] hover:bg-[#6D28D9]'
                }`}
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>
                  {isSolution
                    ? lang === 'hi'
                      ? 'समाधान भेजें (+25 ⭐)'
                      : 'Send (+25 ⭐)'
                    : lang === 'hi'
                    ? 'बात भेजें (+25 ⭐)'
                    : 'Send (+25 ⭐)'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Celebration Confirmation Banner */}
        {submittedMode ? (
          <div className="rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] p-4 animate-sheet-up">
            <div className="flex items-start gap-3">
              <SaathiMascot size={46} mood="cheer" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <p className="text-sm font-black text-[#14532D]">
                    {submittedMode === 'solution'
                      ? lang === 'hi'
                        ? 'शाबाश! +25 ⭐ अंक मिले 🎉'
                        : 'Bravo! Earned +25 ⭐ 🎉'
                      : lang === 'hi'
                      ? 'धन्यवाद! +25 ⭐ अंक मिले'
                      : 'Thank you! Earned +25 ⭐'}
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#166534] mt-0.5 leading-relaxed">
                  {submittedMode === 'solution'
                    ? lang === 'hi'
                      ? 'आपका तरीका "शिक्षकों की कहानियाँ" में जुड़ गया है — दूसरे शिक्षक इससे सीखेंगे।'
                      : 'Your solution has been shared in Teachers’ Stories to inspire others.'
                    : lang === 'hi'
                    ? 'आपकी बात "शिक्षकों की कहानियाँ" में जुड़ गई है।'
                    : 'Your note has been added to Teachers’ Stories.'}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onGoToFeed}
                    className="min-h-[48px] px-4 rounded-xl bg-[#16A34A] text-white text-xs font-extrabold"
                  >
                    {lang === 'hi' ? 'कहानियाँ देखें →' : 'See in Stories →'}
                  </button>

                  {lastSubmittedText ? (
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        lang === 'hi'
                          ? `मैंने साथी ऐप पर अपना स्कूल अनुभव साझा किया: "${lastSubmittedText}"`
                          : `I shared my classroom experience on Saathi: "${lastSubmittedText}"`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        logEvent(
                          'win_shared_whatsapp',
                          { source: `speak_${submittedMode}`, theme_id: selectedThemeId },
                          lang
                        )
                      }
                      className="min-h-[48px] px-4 rounded-xl bg-white border border-[#86EFAC] text-[#15803D] text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>{lang === 'hi' ? 'WhatsApp पर भेजें' : 'Share on WhatsApp'}</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        ) : null}

      </form>

      {/* Collapsible Peer Examples (keeps initial screen ultra-minimal & voice-first) */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowInspiration((prev) => !prev)}
          aria-expanded={showInspiration}
          className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F8F7FC]"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#7C3AED] shrink-0" />
            <span className="text-xs font-extrabold text-[#1E1B4B] truncate">
              {lang === 'hi'
                ? `दूसरे शिक्षकों के उदाहरण (${peerStories.length})`
                : `Teacher examples (${peerStories.length})`}
            </span>
          </div>
          {showInspiration ? (
            <ChevronUp className="w-4 h-4 text-[#7C3AED] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#7C3AED] shrink-0" />
          )}
        </button>

        {showInspiration ? (
          <div className="px-4 pb-4 pt-2 border-t border-[#F1EEF9] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {peerStories.map((st) => (
              <div
                key={st.id}
                className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#5B5775] mb-1">
                    <span className="font-extrabold text-[#1E1B4B]">{st.teacher[lang]}</span>
                    <span>{st.district[lang]}</span>
                  </div>
                  <p className="text-xs text-[#332E54] leading-relaxed">{st.story[lang]}</p>
                </div>
                <div className="flex justify-end">
                  <ReadAloudButton
                    text={`${st.teacher[lang]}: ${st.story[lang]}`}
                    lang={lang}
                    screen={`speak_inspiration_${st.id}`}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
