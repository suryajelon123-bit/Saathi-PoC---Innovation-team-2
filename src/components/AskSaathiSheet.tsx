import React, { useEffect, useRef, useState } from 'react';
import { Mic, Send, X, Bot, Loader2 } from 'lucide-react';
import type { Lang, ThemeItem } from '../data';
import { ReadAloudButton } from './SaathiMascot';
import { logEvent } from '../utils/telemetry';

interface AskSaathiSheetProps {
  theme: ThemeItem;
  weekAction?: string;
  lang: Lang;
  onClose: () => void;
  previewMode?: boolean;
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function AskSaathiSheet({
  theme,
  weekAction,
  lang,
  onClose,
  previewMode = false,
}: AskSaathiSheetProps) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const recognitionRef = useRef<SpeechRecLike | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const askQuestion = async (qText: string, quickIdx?: number) => {
    const trimmed = qText.trim();
    if (!trimmed) return;

    setQuestion(trimmed);
    setLoading(true);
    setUsedFallback(false);

    if (typeof navigator === 'undefined' || navigator.onLine) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const res = await fetch('/api/ask-saathi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: trimmed,
            themeTitle: theme.title[lang],
            weekAction,
            lang,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { answer?: string };
          if (data.answer) {
            setAnswer(data.answer);
            setLoading(false);
            return;
          }
        }
      } catch {
        // fall through to offline/pre-written answer
      } finally {
        clearTimeout(timer);
      }
    }

    const fallbackList = theme.fallbackAnswers[lang];
    const idx =
      typeof quickIdx === 'number'
        ? quickIdx % fallbackList.length
        : Math.abs(trimmed.length) % fallbackList.length;
    setAnswer(fallbackList[idx]);
    setUsedFallback(true);
    setLoading(false);
  };

  const handleVoiceInput = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      const inputEl = document.getElementById('ask-saathi-input');
      inputEl?.focus();
      return;
    }

    logEvent('voice_started', { source: 'ask_saathi_sheet' }, lang);
    try {
      const rec = new Rec();
      rec.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;
      setListening(true);

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          logEvent('voice_completed', { source: 'ask_saathi_sheet' }, lang);
          askQuestion(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div
      className={`${previewMode ? 'absolute' : 'fixed'} inset-0 z-50 bg-[#1E1B4B]/55 backdrop-blur-xs flex items-end justify-center`}
      role={previewMode ? undefined : 'dialog'}
      aria-modal={previewMode ? undefined : true}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-3xl p-5 pb-7 shadow-2xl border-t border-[#E6E3F3] animate-sheet-up max-h-[84vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DDD6FE] rounded-full mx-auto mb-3" />

        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#1E1B4B]">
                {lang === 'hi' ? 'साथी से पूछें' : 'Ask Saathi'}
              </h2>
              <p className="text-xs text-[#5B5775] truncate max-w-[220px]">
                {theme.title[lang]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
            className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center text-[#5B5775] hover:bg-[#F8F7FC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs font-bold text-[#5B5775] mb-2">
          {lang === 'hi' ? 'ये सवाल सीधे दबाकर पूछें:' : 'Tap a quick question:'}
        </p>
        <div className="flex flex-col gap-2 mb-4">
          {theme.quickQuestions[lang].map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => askQuestion(q, idx)}
              className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[#F8F7FC] hover:bg-[#F3EEFF] border border-[#E6E3F3] text-left text-sm font-semibold text-[#1E1B4B] transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mb-4 rounded-2xl bg-[#F3EEFF] p-4 flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9]">
            <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            <span>{lang === 'hi' ? 'साथी जवाब ढूँढ रहा है…' : 'Saathi is thinking…'}</span>
          </div>
        ) : answer ? (
          <div className="mb-4 rounded-2xl bg-[#F3EEFF] border border-[#DDD6FE] p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm sm:text-base font-medium text-[#1E1B4B] leading-relaxed">
                {answer}
              </p>
              <ReadAloudButton text={answer} lang={lang} screen="ask_saathi_answer" />
            </div>
            {usedFallback ? (
              <p className="mt-2 text-[11px] text-[#5B5775]">
                {lang === 'hi'
                  ? 'बिना नेट वाला तुरंत सुझाव दिखाया गया'
                  : 'Shown from offline quick guide'}
              </p>
            ) : null}
          </div>
        ) : null}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(question);
          }}
          className="flex items-center gap-2 rounded-full border-2 border-[#8B5CF6] bg-white pl-4 pr-1.5 py-1.5 shadow-xs"
        >
          <input
            id="ask-saathi-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              lang === 'hi' ? 'अपना सवाल बोलें या लिखें…' : 'Speak or type your question…'
            }
            className="flex-1 min-w-0 bg-transparent text-sm text-[#1E1B4B] placeholder:text-[#7B7696] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            aria-label={lang === 'hi' ? 'बोलकर पूछें' : 'Voice input'}
            className={`min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center transition-colors ${
              listening
                ? 'bg-[#E11D48] text-white'
                : 'bg-[#F3EEFF] text-[#6D28D9] hover:bg-[#EDE9FE]'
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>
          <button
            type="submit"
            aria-label={lang === 'hi' ? 'भेजें' : 'Send'}
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white flex items-center justify-center transition-transform active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
