import type { BilingualText, ThemeItem, WeekPlan } from '../data';

export interface TeacherLevel {
  id: string;
  icon: string;
  minPoints: number;
  title: BilingualText;
  encouragement: BilingualText;
  color: string;
}

export const TEACHER_LEVELS: TeacherLevel[] = [
  {
    id: 'starter',
    icon: '🌱',
    minPoints: 0,
    title: { hi: 'नई शुरुआत', en: 'Fresh Start' },
    encouragement: {
      hi: 'पहला छोटा कदम ही सबसे बड़ा बदलाव लाता है',
      en: 'Every big change starts with one small step',
    },
    color: '#16A34A',
  },
  {
    id: 'active',
    icon: '⭐',
    minPoints: 50,
    title: { hi: 'सक्रिय साथी', en: 'Active Saathi' },
    encouragement: {
      hi: 'आप क्लास में नई ऊर्जा और भरोसा ला रहे हैं',
      en: 'You are bringing fresh energy to your classroom',
    },
    color: '#7C3AED',
  },
  {
    id: 'changemaker',
    icon: '🔥',
    minPoints: 150,
    title: { hi: 'बदलाव नायक', en: 'Change Maker' },
    encouragement: {
      hi: 'आस-पास के शिक्षक भी आपसे प्रेरणा ले रहे हैं',
      en: 'Nearby teachers are getting inspired by your steps',
    },
    color: '#EA580C',
  },
  {
    id: 'hero',
    icon: '🏆',
    minPoints: 300,
    title: { hi: 'स्कूल हीरो', en: 'School Hero' },
    encouragement: {
      hi: 'पूरे ब्लॉक के बच्चों और शिक्षकों के लिए आप मिसाल हैं',
      en: 'You are a role model across your block',
    },
    color: '#D97706',
  },
];

export function getTeacherLevelProgress(points: number): {
  current: TeacherLevel;
  next: TeacherLevel | null;
  progressPct: number;
  pointsToNext: number;
} {
  let idx = 0;
  for (let i = 0; i < TEACHER_LEVELS.length; i += 1) {
    if (points >= TEACHER_LEVELS[i].minPoints) {
      idx = i;
    }
  }
  const current = TEACHER_LEVELS[idx];
  const next = TEACHER_LEVELS[idx + 1] || null;
  if (!next) {
    return { current, next: null, progressPct: 100, pointsToNext: 0 };
  }
  const span = Math.max(1, next.minPoints - current.minPoints);
  const gained = Math.max(0, points - current.minPoints);
  const progressPct = Math.min(100, Math.max(points > 0 ? 8 : 0, Math.round((gained / span) * 100)));
  return {
    current,
    next,
    progressPct,
    pointsToNext: Math.max(0, next.minPoints - points),
  };
}

export interface WeekMicroStep {
  stepNumber: 1 | 2 | 3;
  duration: BilingualText;
  label: BilingualText;
  detail: BilingualText;
  xp: number;
}

/**
 * Breaks any week into 3 simple, bite-sized steps grounded in teacher micro-habit research:
 * 1) 2-minute prep (low cognitive load)
 * 2) 10-minute classroom/school action (core week action)
 * 3) 2-minute reflection on one child's win (purpose & intrinsic reward)
 */
export function getWeekMicroSteps(theme: ThemeItem, week: WeekPlan): WeekMicroStep[] {
  const isHmFocused = theme.audience === 'hm';
  const prepDetail: BilingualText = isHmFocused
    ? {
        hi: 'सुबह 2 मिनट सोचें कि आज किस शिक्षक या अभिभावक से बात करनी है।',
        en: 'Take 2 minutes before school to decide which teacher or parent to speak with.',
      }
    : {
        hi: 'पीरियड शुरू होने से 2 मिनट पहले बस बोर्ड या कॉपी-कार्ड तैयार रखें।',
        en: 'Take 2 minutes before class to keep the board or simple cards ready.',
      };

  const reflectDetail: BilingualText = isHmFocused
    ? {
        hi: 'दिन के अंत में 1 छोटी अच्छी बात याद करें जो आज स्कूल में दिखी, फिर नीचे बटन दबाएं।',
        en: 'Notice 1 small win in school today before wrapping up, then tap done below.',
      }
    : {
        hi: 'किसी 1 शांत या झिझकने वाले बच्चे की मुस्कान या कोशिश देखें, फिर नीचे बटन दबाएं।',
        en: 'Notice 1 quiet child smiling or trying today, then tap done below.',
      };

  return [
    {
      stepNumber: 1,
      duration: { hi: '2 मिनट', en: '2 min' },
      label: { hi: 'कदम 1: छोटी तैयारी', en: 'Step 1: Quick prep' },
      detail: prepDetail,
      xp: 5,
    },
    {
      stepNumber: 2,
      duration: { hi: '10 मिनट', en: '10 min' },
      label: {
        hi: isHmFocused ? 'कदम 2: स्कूल में आज़माएं' : 'कदम 2: क्लास में आज़माएं',
        en: isHmFocused ? 'Step 2: Try in school' : 'Step 2: Try in class',
      },
      detail: week.action,
      xp: 5,
    },
    {
      stepNumber: 3,
      duration: { hi: '2 मिनट', en: '2 min' },
      label: { hi: 'कदम 3: 1 अच्छा बदलाव देखें', en: 'Step 3: Spot 1 win' },
      detail: reflectDetail,
      xp: 5,
    },
  ];
}

export function stepStorageKey(themeId: string, weekNum: number, stepNum: number): string {
  return `${themeId}:w${weekNum}:s${stepNum}`;
}
