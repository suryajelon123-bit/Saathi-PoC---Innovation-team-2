import React from 'react';
import { HelpCircle, Home, Languages, Mic, Trophy } from 'lucide-react';
import { COMMUNITY_FEED_SAMPLE, THEMES } from '../data';
import { SaathiSparkle } from './SaathiMascot';
import { ProblemsHome } from './ProblemsHome';
import { ThemePathView, WeekCardView, WinModal } from './ThemeAndWeek';
import { SpeakTab } from './SpeakTab';
import { WinsTab } from './WinsTab';
import { FirstRunWalkthrough } from './SplashAndWalkthrough';
import { AskSaathiSheet } from './AskSaathiSheet';

const noop = () => {};

const SAMPLE_THEME = THEMES[0];
const SAMPLE_WEEK = SAMPLE_THEME.weeks[0];

export function ScreenSnapshotPreview({ screenId }: { screenId: string }) {
  const activeNav: 'problems' | 'speak' | 'wins' =
    screenId === 'speak'
      ? 'speak'
      : screenId === 'wins_leaderboard' || screenId === 'wins_stories'
      ? 'wins'
      : 'problems';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative overflow-hidden"
      style={{ width: 270, height: 480 }}
    >
      <div
        className="relative bg-[#F8F7FC] text-[#1E1B4B] flex flex-col overflow-hidden"
        style={{
          width: 390,
          height: 693,
          transform: 'scale(0.6923077)',
          transformOrigin: 'top left',
        }}
      >
        {/* Actual Top Header */}
        <header className="h-12 bg-white border-b border-[#E6E3F3] px-3 flex items-center justify-between gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5">
            <span className="text-xl font-black tracking-tight saathi-brand-gradient">
              Saathi
            </span>
            <SaathiSparkle className="w-5 h-5" />
          </div>

          <div className="px-2 inline-flex items-center gap-1 text-xs font-extrabold tabular-nums text-[#7C3AED]">
            <span>⭐ 105 XP</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="h-9 w-9 rounded-full bg-[#F8F7FC] border border-[#E6E3F3] text-[#6D28D9] inline-flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </span>
            <span className="h-9 px-2.5 rounded-full bg-[#F8F7FC] border border-[#DDD6FE] text-xs font-extrabold text-[#1E1B4B] inline-flex items-center gap-1">
              <Languages className="w-4 h-4 text-[#7C3AED]" />
              <span>EN / हिं</span>
            </span>
          </div>
        </header>

        {/* Actual Screen Body */}
        <div className="flex-1 overflow-hidden relative">
          {screenId === 'plan_levels' || screenId === 'win_modal' || screenId === 'ask_saathi' ? (
            <ThemePathView
              theme={SAMPLE_THEME}
              lang="en"
              points={105}
              completedWeeks={[1]}
              checkedSteps={{}}
              onToggleStep={noop}
              onCompleteWeek={noop}
              onBack={noop}
              onOpenWeek={noop}
              onOpenAskSaathi={noop}
            />
          ) : screenId === 'level_detail' ? (
            <WeekCardView
              theme={SAMPLE_THEME}
              week={SAMPLE_WEEK}
              lang="en"
              isCompleted={false}
              checkedSteps={{}}
              onToggleStep={noop}
              onBack={noop}
              onCompleteWeek={noop}
              onOpenAskSaathi={noop}
              previewMode
            />
          ) : screenId === 'speak' ? (
            <SpeakTab lang="en" onAddPost={noop} onGoToFeed={noop} />
          ) : screenId === 'wins_leaderboard' ? (
            <WinsTab
              lang="en"
              points={105}
              unlockedBadges={['first-step']}
              feedPosts={COMMUNITY_FEED_SAMPLE}
              initialSegment="leaderboard"
              previewMode
              onClapPost={noop}
            />
          ) : screenId === 'wins_stories' ? (
            <WinsTab
              lang="en"
              points={105}
              unlockedBadges={['first-step']}
              feedPosts={COMMUNITY_FEED_SAMPLE}
              initialSegment="feed"
              previewMode
              onClapPost={noop}
            />
          ) : (
            <ProblemsHome
              lang="en"
              progress={{ [SAMPLE_THEME.id]: [1] }}
              onSelectTheme={noop}
            />
          )}
        </div>

        {/* Actual Bottom 3-Tab Navigation */}
        <nav className="h-14 bg-white border-t border-[#E6E3F3] grid grid-cols-3 items-center shrink-0">
          <div
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
              activeNav === 'problems' ? 'text-[#7C3AED]' : 'text-[#5B5775]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="leading-none">Plans</span>
          </div>

          <div
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${
              activeNav === 'speak' ? 'text-[#7C3AED]' : 'text-[#4B4766]'
            }`}
          >
            <span
              className={`w-10 h-7 rounded-full flex items-center justify-center ${
                activeNav === 'speak'
                  ? 'bg-[#7C3AED] text-white shadow-sm'
                  : 'bg-[#F3EEFF] text-[#7C3AED]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </span>
            <span className="leading-none">Speak</span>
          </div>

          <div
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
              activeNav === 'wins' ? 'text-[#7C3AED]' : 'text-[#5B5775]'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="leading-none">Wins</span>
          </div>
        </nav>

        {/* Modal / Sheet Overlays */}
        {screenId === 'walkthrough' ? (
          <FirstRunWalkthrough
            lang="en"
            onChangeLang={noop}
            onClose={noop}
            previewMode
          />
        ) : null}

        {screenId === 'win_modal' ? (
          <WinModal
            theme={SAMPLE_THEME}
            weekNumber={1}
            lang="en"
            points={105}
            lineIndex={0}
            onNext={noop}
            onClose={noop}
            previewMode
          />
        ) : null}

        {screenId === 'ask_saathi' ? (
          <AskSaathiSheet
            theme={SAMPLE_THEME}
            weekAction={SAMPLE_WEEK.action.en}
            lang="en"
            onClose={noop}
            previewMode
          />
        ) : null}
      </div>
    </div>
  );
}
