import React, { useEffect, useRef, useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, Crown } from 'lucide-react';
import {
  BADGES_DATA,
  LEADERBOARD_SAMPLE,
  type FeedPost,
  type Lang,
} from '../data';
import { ReadAloudButton } from './SaathiMascot';
import { logEvent } from '../utils/telemetry';
import {
  getBadgeLevelProgress,
  getTeacherLevelProgress,
  TEACHER_LEVELS,
  type BadgeStats,
} from '../utils/gamification';

interface WinsTabProps {
  lang: Lang;
  points: number;
  unlockedBadges: string[];
  feedPosts: FeedPost[];
  progress?: Record<string, number[]>;
  checkedSteps?: Record<string, boolean>;
  initialSegment?: 'leaderboard' | 'feed';
  previewMode?: boolean;
  onSegmentChange?: (seg: 'leaderboard' | 'feed') => void;
  onClapPost: (postId: string) => void;
  onOpenDashboard?: () => void;
}

const AVATAR_TONES = ['#7C3AED', '#EA580C', '#0284C7', '#16A34A', '#DB2777', '#D97706'];

function getInitial(name: string): string {
  const clean = name.trim();
  return clean ? clean[0].toUpperCase() : 'S';
}

export function WinsTab({
  lang,
  points,
  unlockedBadges,
  feedPosts,
  progress = {},
  checkedSteps = {},
  initialSegment = 'leaderboard',
  previewMode = false,
  onSegmentChange,
  onClapPost,
  onOpenDashboard,
}: WinsTabProps) {
  const [segment, setSegment] = useState<'leaderboard' | 'feed'>(initialSegment);
  const [scope, setScope] = useState<'school' | 'block' | 'district'>('school');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(null);
  const [badgesOpen, setBadgesOpen] = useState<boolean>(true);

  const feedEnterTimeRef = useRef<number | null>(null);
  const maxScrollDepthRef = useRef<number>(0);

  useEffect(() => {
    setSegment(initialSegment);
  }, [initialSegment]);

  useEffect(() => {
    if (previewMode) return;
    if (segment === 'leaderboard') {
      logEvent('leaderboard_viewed', { scope }, lang);
    }
  }, [segment, scope, lang, previewMode]);

  useEffect(() => {
    if (previewMode || segment !== 'feed') return;
    feedEnterTimeRef.current = Date.now();
    maxScrollDepthRef.current = 0;

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.min(100, Math.round((window.scrollY / docHeight) * 100));
      const milestone = pct >= 90 ? 100 : pct >= 75 ? 75 : pct >= 50 ? 50 : pct >= 25 ? 25 : 0;
      if (milestone > maxScrollDepthRef.current) {
        maxScrollDepthRef.current = milestone;
        logEvent('scroll_depth', { screen: 'community_feed', depth_pct: milestone }, lang);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (feedEnterTimeRef.current) {
        const spentSec = Math.max(1, Math.round((Date.now() - feedEnterTimeRef.current) / 1000));
        logEvent('feed_time_spent', { duration_sec: spentSec }, lang);
      }
    };
  }, [segment, lang, previewMode]);

  const sampleRows = LEADERBOARD_SAMPLE[scope];
  const combined = [
    ...sampleRows.map((r) => ({
      id: r.id,
      name: r.name[lang],
      school: r.school[lang],
      points: r.points,
      isUser: false,
    })),
    {
      id: 'current-user',
      name: lang === 'hi' ? 'आप (मेरा स्कूल)' : 'You (My School)',
      school: lang === 'hi' ? 'सक्रिय साथी' : 'Active member',
      points,
      isUser: true,
    },
  ].sort((a, b) => b.points - a.points);

  const userRank = combined.findIndex((r) => r.isUser) + 1;
  const placesFromTop = Math.max(0, userRank - 1);
  const top3 = combined.slice(0, 3);

  const levelInfo = getTeacherLevelProgress(points);

  const badgeStats: BadgeStats = {
    points,
    totalCompletedLevels: Object.values(progress).reduce((sum, arr) => sum + arr.length, 0),
    checkedStepsCount: Object.values(checkedSteps).filter(Boolean).length,
    maxPlanWeeksDone: Object.values(progress).reduce(
      (max, arr) => Math.max(max, arr.length),
      0
    ),
    completedPlansCount: Object.values(progress).filter((arr) => arr.length >= 4).length,
    userPostsCount: feedPosts.filter((p) => p.isUserPost).length,
  };

  const winsReadText =
    segment === 'leaderboard'
      ? lang === 'hi'
        ? `आप अभी ${levelInfo.current.title.hi} स्तर पर हैं और आपके ${points} अंक हैं।${
            levelInfo.next
              ? ` अगला स्तर ${levelInfo.next.title.hi} बस ${levelInfo.pointsToNext} अंक दूर है।`
              : ''
          } आप सबसे ऊपर से ${placesFromTop} कदम दूर हैं।`
        : `You are at ${levelInfo.current.title.en} level with ${points} points.${
            levelInfo.next
              ? ` Next level ${levelInfo.next.title.en} is ${levelInfo.pointsToNext} points away.`
              : ''
          } You are ${placesFromTop} places from the top.`
      : lang === 'hi'
      ? `यहाँ ${feedPosts.length} शिक्षकों की कहानियाँ हैं।`
      : `There are ${feedPosts.length} teacher stories here.`;

  return (
    <div className="px-4 pt-3 pb-28 max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#1E1B4B]">
            {lang === 'hi' ? 'हमारी जीत और लीडरबोर्ड' : 'Leaderboard & Teacher Wins'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            <p className="text-xs text-[#5B5775]">
              {lang === 'hi' ? 'उदाहरण डेटा (डेमो)' : 'Sample demo data'}
            </p>
            {onOpenDashboard ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3EEFF] hover:bg-[#EDE9FE] border border-[#DDD6FE] text-[11px] font-extrabold text-[#6D28D9]"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'टीम डैशबोर्ड' : 'Team Telemetry'}</span>
              </button>
            ) : null}
          </div>
        </div>
        <ReadAloudButton text={winsReadText} lang={lang} screen={`wins_${segment}`} variant="purple" />
      </div>

      {/* Segment Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EDE9FE] rounded-2xl mb-4">
        <button
          type="button"
          data-track-id="wins_tab_leaderboard"
          onClick={() => {
            setSegment('leaderboard');
            onSegmentChange?.('leaderboard');
          }}
          className={`min-h-[48px] rounded-xl text-sm font-bold transition-colors ${
            segment === 'leaderboard'
              ? 'bg-white text-[#6D28D9] shadow-xs'
              : 'text-[#4B4766]'
          }`}
        >
          {lang === 'hi' ? 'लीडरबोर्ड' : 'Leaderboard'}
        </button>
        <button
          type="button"
          data-track-id="wins_tab_stories"
          onClick={() => {
            setSegment('feed');
            onSegmentChange?.('feed');
          }}
          className={`min-h-[48px] rounded-xl text-sm font-bold transition-colors ${
            segment === 'feed'
              ? 'bg-white text-[#6D28D9] shadow-xs'
              : 'text-[#4B4766]'
          }`}
        >
          {lang === 'hi' ? 'शिक्षकों की कहानियाँ' : 'Stories'}
        </button>
      </div>

      {segment === 'leaderboard' ? (
        <div className="space-y-4">
          {/* Unified Massive Teacher Level Card */}
          <div
            data-tour-target="tour-wins-card"
            className="rounded-3xl bg-gradient-to-br from-white via-[#FAF8FF] to-[#F3EEFF] border border-[#DDD6FE] p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-xs border border-white"
                  style={{ backgroundColor: `${levelInfo.current.color}1A` }}
                >
                  {levelInfo.current.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#7C3AED]">
                    {lang === 'hi' ? 'आपका साथी स्तर' : 'Your Saathi Level'}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black text-[#1E1B4B] leading-tight mt-0.5">
                    {levelInfo.current.title[lang]}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5B5775] mt-0.5 leading-snug">
                    {levelInfo.current.encouragement[lang]}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0 tabular-nums">
                <span className="text-sm font-black bg-[#7C3AED] text-white px-3 py-1.5 rounded-xl shadow-xs">
                  ⭐ {points} XP
                </span>
              </div>
            </div>

            {/* Unified Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5 tabular-nums">
                <span className="text-[#1E1B4B]">
                  {levelInfo.next
                    ? lang === 'hi'
                      ? `अगला स्तर: ${levelInfo.next.icon} ${levelInfo.next.title.hi}`
                      : `Next level: ${levelInfo.next.icon} ${levelInfo.next.title.en}`
                    : lang === 'hi'
                    ? 'सर्वोच्च स्तर हासिल! 🎉'
                    : 'Top level reached! 🎉'}
                </span>
                <span className="text-[#6D28D9] font-extrabold">
                  {levelInfo.next
                    ? `${points} / ${levelInfo.next.minPoints} ⭐`
                    : `${points} ⭐`}
                </span>
              </div>

              <div className="h-3.5 w-full rounded-full bg-[#EDE9FE] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(levelInfo.progressPct, points === 0 ? 4 : 8)}%`,
                    backgroundColor: levelInfo.current.color,
                  }}
                />
              </div>

              <p className="mt-2 text-xs font-bold text-[#5B5775] tabular-nums">
                {levelInfo.next
                  ? lang === 'hi'
                    ? `बस ${levelInfo.pointsToNext} ⭐ और — एक हफ़्ता पूरा करने पर +50 ⭐ मिलते हैं!`
                    : `Just ${levelInfo.pointsToNext} ⭐ to go — completing 1 week gives +50 ⭐!`
                  : lang === 'hi'
                  ? 'आप पूरे ब्लॉक के शिक्षकों के लिए प्रेरणा बन चुके हैं!'
                  : 'You are inspiring teachers across your entire block!'}
              </p>
            </div>

            {/* 4-Level Journey Milestones */}
            <div className="mt-4 pt-3.5 border-t border-[#E6E3F3] grid grid-cols-4 gap-2">
              {TEACHER_LEVELS.map((lvl) => {
                const isReached = points >= lvl.minPoints;
                const isCurrent = lvl.id === levelInfo.current.id;
                return (
                  <div
                    key={lvl.id}
                    className={`rounded-xl px-2 py-2 text-center border transition-colors ${
                      isCurrent
                        ? 'bg-white border-[#7C3AED] shadow-xs'
                        : isReached
                        ? 'bg-white/70 border-[#DDD6FE]'
                        : 'bg-[#F8F7FC]/80 border-[#E6E3F3] opacity-70'
                    }`}
                  >
                    <div className="text-lg leading-none">{lvl.icon}</div>
                    <p
                      className={`mt-1 text-[11px] font-extrabold leading-tight line-clamp-1 ${
                        isCurrent ? 'text-[#6D28D9]' : 'text-[#1E1B4B]'
                      }`}
                    >
                      {lvl.title[lang]}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold text-[#5B5775] tabular-nums">
                      {lvl.minPoints} ⭐
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scope Toggle */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-white border border-[#E6E3F3] rounded-2xl">
            {(['school', 'block', 'district'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScope(sc)}
                className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
                  scope === sc
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#4B4766] hover:bg-[#F8F7FC]'
                }`}
              >
                {sc === 'school'
                  ? lang === 'hi'
                    ? 'मेरा स्कूल'
                    : 'My School'
                  : sc === 'block'
                  ? lang === 'hi'
                    ? 'मेरा ब्लॉक'
                    : 'My Block'
                  : lang === 'hi'
                  ? 'मेरा ज़िला'
                  : 'My District'}
              </button>
            ))}
          </div>

          {/* Pretty Top-3 Podium Stage */}
          <div className="rounded-3xl bg-gradient-to-b from-[#F5F0FF] to-white border border-[#E6E3F3] pt-5 pb-0 px-4 shadow-sm overflow-hidden">
            <p className="text-center text-xs font-extrabold text-[#6D28D9] mb-4">
              {lang === 'hi' ? 'चैंपियन शिक्षक · शीर्ष 3 (उदाहरण)' : 'Top 3 Champions (Sample)'}
            </p>
            <div className="grid grid-cols-3 items-end gap-2.5 text-center">
              {[top3[1], top3[0], top3[2]].map((entry, colIdx) => {
                if (!entry) return <div key={colIdx} />;
                const rank = colIdx === 1 ? 1 : colIdx === 0 ? 2 : 3;
                const heightClass =
                  rank === 1
                    ? 'h-28 bg-gradient-to-b from-[#F59E0B] to-[#D97706]'
                    : rank === 2
                    ? 'h-20 bg-gradient-to-b from-[#94A3B8] to-[#64748B]'
                    : 'h-16 bg-gradient-to-b from-[#FB923C] to-[#C2410C]';
                const ringClass =
                  rank === 1
                    ? 'ring-4 ring-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
                    : rank === 2
                    ? 'ring-3 ring-[#E2E8F0] bg-[#F1F5F9] text-[#334155]'
                    : 'ring-3 ring-[#FED7AA] bg-[#FFEDD5] text-[#9A3412]';

                return (
                  <div
                    key={`${scope}-${entry.id}`}
                    style={{ animationDelay: `${colIdx * 90}ms` }}
                    className="flex flex-col items-center animate-podium-rise"
                  >
                    {rank === 1 ? (
                      <Crown className="w-5 h-5 text-[#D97706] fill-[#F59E0B] mb-1" />
                    ) : (
                      <span className="text-xs font-black text-[#5B5775] mb-1">
                        {rank === 2 ? '🥈' : '🥉'}
                      </span>
                    )}
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-base mb-1.5 ${ringClass}`}
                    >
                      {getInitial(entry.name)}
                    </div>
                    <p className="text-xs font-extrabold text-[#1E1B4B] line-clamp-1 px-1">
                      {entry.name.split(' ')[0]}
                    </p>
                    <p className="text-[11px] font-extrabold text-[#7C3AED] tabular-nums mb-2">
                      {entry.points} ⭐
                    </p>
                    <div
                      className={`w-full rounded-t-2xl flex items-center justify-center text-white font-black text-lg tabular-nums shadow-inner ${heightClass}`}
                    >
                      #{rank}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pretty Ranked Rows */}
          <div className="bg-white rounded-2xl border border-[#E6E3F3] divide-y divide-[#F1EEF9] overflow-hidden shadow-xs">
            {combined.map((entry, idx) => {
              const avatarColor = entry.isUser
                ? '#6D28D9'
                : AVATAR_TONES[idx % AVATAR_TONES.length];
              return (
                <div
                  key={entry.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 ${
                    entry.isUser ? 'bg-[#F3EEFF]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 text-sm font-black text-[#5B5775] tabular-nums shrink-0">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </span>
                    <span
                      style={{ backgroundColor: avatarColor }}
                      className="w-9 h-9 rounded-full text-white font-black text-sm flex items-center justify-center shrink-0"
                    >
                      {getInitial(entry.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1E1B4B] truncate">{entry.name}</p>
                      <p className="text-xs text-[#5B5775] truncate">{entry.school}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-extrabold text-[#7C3AED]">{entry.points} ⭐</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Badge Categories with Visual Next-Level Progress Bars */}
          <div className="bg-white rounded-2xl border border-[#E6E3F3] overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setBadgesOpen((prev) => !prev)}
              aria-expanded={badgesOpen}
              className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#F8F7FC]"
            >
              <div>
                <p className="text-sm font-extrabold text-[#1E1B4B]">
                  {(() => {
                    const earnedCount = BADGES_DATA.filter((b) =>
                      unlockedBadges.includes(b.id)
                    ).length;
                    return lang === 'hi'
                      ? `आपके सम्मान बैज (${earnedCount}/${BADGES_DATA.length})`
                      : `Your Badges (${earnedCount}/${BADGES_DATA.length})`;
                  })()}
                </p>
                <p className="text-xs text-[#5B5775]">
                  {lang === 'hi'
                    ? 'हर श्रेणी में अगले स्तर तक की प्रगति देखें'
                    : 'Track how close you are to the next level in each badge'}
                </p>
              </div>
              {badgesOpen ? (
                <ChevronUp className="w-5 h-5 text-[#7C3AED] shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#7C3AED] shrink-0" />
              )}
            </button>

            {badgesOpen ? (
              <div className="px-4 pb-4 pt-3 border-t border-[#F1EEF9]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BADGES_DATA.map((b, idx) => {
                    const isEarned = unlockedBadges.includes(b.id);
                    const info = getBadgeLevelProgress(b.id, badgeStats, isEarned);
                    const isSelected = selectedBadgeId === b.id;
                    const isWideLast =
                      idx === BADGES_DATA.length - 1 && BADGES_DATA.length % 2 === 1;

                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBadgeId(b.id);
                          logEvent(
                            'badge_viewed',
                            { badge_id: b.id, earned: isEarned },
                            lang
                          );
                        }}
                        className={`p-3.5 rounded-2xl border text-left flex flex-col gap-2.5 transition-all active:scale-[0.99] ${
                          isWideLast ? 'sm:col-span-2' : ''
                        } ${
                          isSelected
                            ? 'ring-2 ring-[#7C3AED]/30 bg-[#FAF8FF] border-[#7C3AED]'
                            : info.tier > 0
                            ? 'bg-[#FAF8FF] border-[#DDD6FE] text-[#1E1B4B]'
                            : 'bg-[#F8F7FC] border-[#E6E3F3] text-[#1E1B4B]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border ${
                                info.tier > 0
                                  ? 'bg-white border-[#DDD6FE] shadow-xs'
                                  : 'bg-white/80 border-[#E6E3F3] opacity-80'
                              }`}
                            >
                              {b.icon}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-[#1E1B4B] leading-tight truncate">
                                {b.title[lang]}
                              </p>
                              <p className="text-[11px] font-medium text-[#5B5775] leading-snug mt-0.5 line-clamp-1">
                                {b.desc[lang]}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums shrink-0 ${
                              info.tier > 0
                                ? 'bg-[#EDE9FE] text-[#6D28D9]'
                                : 'bg-[#E2E8F0]/70 text-[#475569]'
                            }`}
                          >
                            {info.tier > 0
                              ? lang === 'hi'
                                ? `स्तर ${info.tier}/${info.maxTier}`
                                : `Lvl ${info.tier}/${info.maxTier}`
                              : lang === 'hi'
                              ? `स्तर 0/${info.maxTier}`
                              : `Lvl 0/${info.maxTier}`}
                          </span>
                        </div>

                        {/* Visual Progress Bar Beneath Badge Category */}
                        <div className="w-full space-y-1.5">
                          <div
                            role="progressbar"
                            aria-label={`${b.title[lang]} progress`}
                            aria-valuenow={info.progressPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-2.5 w-full rounded-full bg-[#EDE9FE] overflow-hidden"
                          >
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${info.progressPct}%`,
                                backgroundColor: info.accentColor,
                              }}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
                            <span className="text-[#4B4766] truncate">
                              {info.nextGoalLabel[lang]}
                            </span>
                            <span
                              className="font-extrabold shrink-0"
                              style={{ color: info.accentColor }}
                            >
                              {info.counterLabel}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Sticky Highlighted Current User Row */}
          <div className="sticky bottom-16 z-20 rounded-2xl bg-[#6D28D9] text-white px-4 py-3 shadow-lg flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold leading-snug">
                {placesFromTop === 0
                  ? lang === 'hi'
                    ? 'आप नंबर 1 पर हैं! बहुत बढ़िया 🎉'
                    : 'You are #1 at the top! Amazing 🎉'
                  : lang === 'hi'
                  ? `आप सबसे ऊपर से ${placesFromTop} कदम दूर हैं—बस 1 एक्शन प्लान और!`
                  : `You are ${placesFromTop} places from the top—1 action plan to go!`}
              </p>
            </div>
            <span className="text-xs font-black bg-white/20 px-2.5 py-1 rounded-lg tabular-nums shrink-0">
              #{userRank} · {points}⭐
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {feedPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#5B5775] mb-1.5">
                <span className="font-extrabold text-[#1E1B4B]">{post.author[lang]}</span>
                <span>
                  {post.district[lang]} · {post.timestampLabel[lang]}
                </span>
              </div>

              <p className="text-xs font-bold text-[#7C3AED] mb-1.5">{post.themeName[lang]}</p>

              <p className="text-sm text-[#1E1B4B] leading-relaxed">{post.text[lang]}</p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onClapPost(post.id)}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-extrabold text-sm inline-flex items-center gap-1.5 transition-transform active:scale-95 tabular-nums"
                >
                  <span>👏</span>
                  <span>{post.claps}</span>
                </button>

                <ReadAloudButton
                  text={`${post.author[lang]}: ${post.text[lang]}`}
                  lang={lang}
                  screen={`feed_${post.id}`}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
