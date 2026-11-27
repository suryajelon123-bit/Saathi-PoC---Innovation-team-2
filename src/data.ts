/**
 * ============================================================================
 * SAATHI — PROTOTYPE DATA FILE (उदाहरण डेटा / डेमो)
 * ============================================================================
 * HOW TO SWAP IN REAL DATA:
 * 1. Replace `THEMES` array below with themes fetched from your Shikshagraha /
 *    ShikshaLokam API or CMS JSON. Keep `id`, `title`, `why`, `weeks`, and
 *    `quickQuestions` structure intact.
 * 2. Update `evidencePercent` only with verified survey/challenge percentages.
 *    Keep `tag: 'hypothesis'` for unverified classroom hypotheses.
 * 3. Replace `LEADERBOARD_SAMPLE` and `COMMUNITY_FEED_SAMPLE` with live backend
 *    endpoints once school authentication/block sync is connected.
 * 4. Remove `prototype_data: true` in `src/utils/telemetry.ts` when deploying
 *    to production Firebase Analytics.
 * ============================================================================
 */

export type Lang = 'hi' | 'en';
export type AudienceRole = 'all' | 'teacher' | 'hm';
export type Persona = 'teacher' | 'hm';

export interface BilingualText {
  hi: string;
  en: string;
}

export interface SampleStory {
  id: string;
  teacher: BilingualText;
  district: BilingualText;
  story: BilingualText;
}

export interface WeekPlan {
  weekNumber: 1 | 2 | 3 | 4;
  title: BilingualText;
  action: BilingualText;
  stories: [SampleStory, SampleStory];
}

export interface ThemeItem {
  id: string;
  color: string;
  treemapSpan: 'hero' | 'major' | 'medium' | 'compact';
  audience: 'teacher' | 'hm' | 'both';
  tag: 'evidence' | 'insight' | 'hypothesis';
  evidencePercent?: string;
  liveStat: BilingualText;
  title: BilingualText;
  subNote?: BilingualText;
  why: BilingualText;
  weeks: [WeekPlan, WeekPlan, WeekPlan, WeekPlan];
  quickQuestions: {
    hi: [string, string, string];
    en: [string, string, string];
  };
  fallbackAnswers: {
    hi: string[];
    en: string[];
  };
}

export const THEMES: ThemeItem[] = [
  {
    id: 'learning-levels',
    color: '#6D28D9',
    treemapSpan: 'hero',
    audience: 'teacher',
    tag: 'evidence',
    evidencePercent: '52.5%',
    liveStat: {
      hi: '18 स्कूलों ने आज़माया (उदाहरण)',
      en: '18 schools tried this (sample)',
    },
    title: {
      hi: 'कोई बच्चा पीछे न छूटे (अलग-अलग स्तर)',
      en: 'Help kids at different levels',
    },
    subNote: {
      hi: 'बच्चों का स्तर देखना, बीच में छूटी पढ़ाई व बाहर से आए बच्चे',
      en: 'Check levels, missed classes & returning migrant kids',
    },
    why: {
      hi: 'हर बच्चा अलग गति से सीखता है; सही जगह से शुरू करने पर डर खत्म होता है।',
      en: 'Every child learns at their own pace; starting right removes fear.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: 10 मिनट में स्तर जानें', en: 'Week 1: Quick 10-min check' },
        action: {
          hi: 'किताब के 4 आसान वाक्य पढ़वाकर बच्चों के 3 छोटे समूह बनाएं।',
          en: 'Have kids read 4 simple lines to make 3 friendly groups.',
        },
        stories: [
          {
            id: 'll-w1-1',
            teacher: { hi: 'सुनीता मैडम', en: 'Sunita Ma’am' },
            district: { hi: 'सीतापुर (उदाहरण)', en: 'Sitapur (sample)' },
            story: {
              hi: 'मैंने 15 मिनट में 4 कार्ड से देखा कौन कितना पढ़ पाता है। बिना डांटे बच्चों को तीन खेल-समूहों में बिठा दिया।',
              en: 'In 15 minutes I checked reading with 4 cards. I made 3 friendly groups without scolding anyone.',
            },
          },
          {
            id: 'll-w1-2',
            teacher: { hi: 'राकेश सर', en: 'Rakesh Sir' },
            district: { hi: 'अलवर (उदाहरण)', en: 'Alwar (sample)' },
            story: {
              hi: 'गांव लौटकर आए बच्चों से पहले चित्र बनवाकर जाना वे क्या जानते हैं। वे पहले दिन ही खुश होकर बैठ गए।',
              en: 'I asked returning kids to draw first so I saw what they knew. They felt at home from day one.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: दोस्त-जोड़ी में अभ्यास', en: 'Week 2: Buddy pairs' },
        action: {
          hi: 'तेज़ और धीरे सीखने वाले बच्चों की जोड़ी बनाकर रोज़ 15 मिनट साथ पढ़ाएं।',
          en: 'Pair confident and shy learners together for 15 minutes daily.',
        },
        stories: [
          {
            id: 'll-w2-1',
            teacher: { hi: 'मीना मैडम', en: 'Meena Ma’am' },
            district: { hi: 'धार (उदाहरण)', en: 'Dhar (sample)' },
            story: {
              hi: 'दोस्त के साथ बैठकर चुप रहने वाले बच्चे भी बोलने लगे। मुझे भी कमज़ोर बच्चों को देखने का समय मिला।',
              en: 'Sitting with a buddy helped quiet kids speak up. It gave me time to help kids who missed school.',
            },
          },
          {
            id: 'll-w2-2',
            teacher: { hi: 'अमित सर', en: 'Amit Sir' },
            district: { hi: 'गया (उदाहरण)', en: 'Gaya (sample)' },
            story: {
              hi: 'हमने रोज़ दोपहर 15 मिनट "साथी कोना" चलाया। जो बच्चे कक्षा कूदकर आए थे, उन्होंने भी जोड़-घटाना सीख लिया।',
              en: 'We ran a 15-minute "buddy corner" daily. Kids who skipped grades caught up on basic sums.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: बोर्ड पर दो तरह के सवाल', en: 'Week 3: Two levels on board' },
        action: {
          hi: 'एक ही पाठ से बोर्ड पर 2 आसान और 1 थोड़ा कठिन सवाल लिखें।',
          en: 'Write 2 easy and 1 bigger question from the same lesson on the board.',
        },
        stories: [
          {
            id: 'll-w3-1',
            teacher: { hi: 'कविता मैडम', en: 'Kavita Ma’am' },
            district: { hi: 'बस्ती (उदाहरण)', en: 'Basti (sample)' },
            story: {
              hi: 'बोर्ड को दो हिस्सों में बांटने से सभी बच्चे अपने काम में लगे रहे। कोई खाली नहीं बैठा और शोर भी कम हुआ।',
              en: 'Splitting the board kept every child busy at their level. Nobody sat idle and noise dropped.',
            },
          },
          {
            id: 'll-w3-2',
            teacher: { hi: 'संदीप सर', en: 'Sandeep Sir' },
            district: { hi: 'कोटा (उदाहरण)', en: 'Kota (sample)' },
            story: {
              hi: 'कटाई के बाद लौटे बच्चे ने पहले आसान सवाल किए। सही जवाब निकलते ही उसका हौसला दोगुना हो गया।',
              en: 'A boy returning after harvest tried the easy sums first. Getting them right doubled his confidence.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: हर बच्चे के लिए ताली', en: 'Week 4: Clap for progress' },
        action: {
          hi: 'महीने के अंत में हर बच्चे ने जो 1 नई चीज़ सीखी, उस पर सब ताली बजाएं।',
          en: 'Clap together in class for 1 new thing each child learned this month.',
        },
        stories: [
          {
            id: 'll-w4-1',
            teacher: { hi: 'अनीता मैडम', en: 'Anita Ma’am' },
            district: { hi: 'सागर (उदाहरण)', en: 'Sagar (sample)' },
            story: {
              hi: 'सब बच्चों ने अपनी कॉपी दिखाई और पूरी क्लास ने ताली बजाई। अब बच्चे खुद आगे की कहानी मांगते हैं।',
              en: 'Every child showed one notebook page to big claps. Kids now ask for the next story card themselves.',
            },
          },
          {
            id: 'll-w4-2',
            teacher: { hi: 'विकास सर', en: 'Vikas Sir' },
            district: { hi: 'नागौर (उदाहरण)', en: 'Nagaur (sample)' },
            story: {
              hi: '4 हफ़्तों में 8 बच्चे आसानी से पढ़ने लगे। इसमें एक भी रुपया खर्च नहीं हुआ—सिर्फ चॉक और पुरानी किताबें लगीं।',
              en: 'Eight kids moved up a reading level in four weeks—at zero cost, using only chalk and old books.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        '40 बच्चों की क्लास में बिना डराए स्तर कैसे देखें?',
        'जो बच्चे बीच में स्कूल छोड़ आए, उन्हें जल्दी कैसे सिखाएं?',
        'बिना नई किताबों के 3 समूह कैसे पढ़ाएं?',
      ],
      en: [
        'How to check levels gently in a 40-kid class?',
        'How to help returning kids catch up fast?',
        'How to teach 3 groups using only the blackboard?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'सुबह के 10 मिनट खेल-खेल में 4 शब्द पढ़वाएं। बच्चों के समूह का नाम "कमल, गुलाब, सूरज" रखें, किसी को कमज़ोर न बोलें।',
        'पुराने पाठ की 5 ज़रूरी बातें छोटे कागज़ पर लिखकर एक तेज़ दोस्त के साथ रोज़ 15 मिनट अभ्यास कराएं।',
        'ब्लैकबोर्ड पर 3 हिस्से बनाएं: अक्षर, शब्द और छोटे वाक्य। हर समूह अपनी लाइन का काम कॉपी में करे।',
      ],
      en: [
        'Spend 10 minutes reading 4 words like a game. Name groups after flowers or colours so no child feels labelled.',
        'Put 5 core basics on paper slips and pair the returning child with a friendly buddy for 15 minutes daily.',
        'Split the blackboard into 3 columns: letters, words, sentences. Each group works on their column.',
      ],
    },
  },
  {
    id: 'student-interest',
    color: '#E11D48',
    treemapSpan: 'major',
    audience: 'teacher',
    tag: 'evidence',
    evidencePercent: '32.0%',
    liveStat: {
      hi: '14 स्कूलों ने आज़माया (उदाहरण)',
      en: '14 schools tried this (sample)',
    },
    title: {
      hi: 'बच्चों का पढ़ाई में मन लगे',
      en: 'Keep students interested',
    },
    why: {
      hi: 'जब बच्चे खेलते, पूछते और हाथ उठाते हैं, तो वे बात जल्दी पकड़ते हैं।',
      en: 'When children play and ask questions, lessons stick much faster.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: सुबह 5 मिनट का खेल', en: 'Week 1: 5-min morning game' },
        action: {
          hi: 'क्लास शुरू होने से पहले 5 मिनट एक पहेली या ताली वाला खेल खेलें।',
          en: 'Start class with a 5-minute riddle or clap game linked to the topic.',
        },
        stories: [
          {
            id: 'si-w1-1',
            teacher: { hi: 'पूजा मैडम', en: 'Pooja Ma’am' },
            district: { hi: 'इंदौर (उदाहरण)', en: 'Indore (sample)' },
            story: {
              hi: 'मैंने गणित से पहले 5 मिनट गिनती-ताली का खेल शुरू किया। अब घंटी बजते ही बच्चे खुद दौड़कर बैठ जाते हैं।',
              en: 'I started math with a 5-min number clap game. Now kids sit ready before the bell even stops.',
            },
          },
          {
            id: 'si-w1-2',
            teacher: { hi: 'दीपक सर', en: 'Deepak Sir' },
            district: { hi: 'पटना (उदाहरण)', en: 'Patna (sample)' },
            story: {
              hi: 'रोज़ बोर्ड के कोने में एक मज़ेदार पहेली लिखता हूँ। पीछे बैठने वाले बच्चे भी सबसे पहले हाथ उठाने लगे।',
              en: 'I write one fun riddle in the board corner daily. Even backbenchers raise their hands first now.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: हर बच्चे की बारी आए', en: 'Week 2: Turn for every child' },
        action: {
          hi: 'नाम की पर्चियों से बारी-बारी हर बच्चे को बोलने का मौका दें।',
          en: 'Pick name slips from a box so every child gets a turn to speak.',
        },
        stories: [
          {
            id: 'si-w2-1',
            teacher: { hi: 'रेखा मैडम', en: 'Rekha Ma’am' },
            district: { hi: 'झाँसी (उदाहरण)', en: 'Jhansi (sample)' },
            story: {
              hi: 'नाम वाली डंडियाँ निकालने से चुप रहने वाली बच्चियों को भी बोलने का मौका मिला। सब खुश दिखीं।',
              en: 'Drawing name sticks gave quiet girls a fair turn. Everyone smiled and joined in.',
            },
          },
          {
            id: 'si-w2-2',
            teacher: { hi: 'मनोज सर', en: 'Manoj Sir' },
            district: { hi: 'रांची (उदाहरण)', en: 'Ranchi (sample)' },
            story: {
              hi: 'जवाब देने से पहले पास बैठे दोस्त से 30 सेकंड बात करने का नियम बनाया। गलत बोलने का डर खत्म हो गया।',
              en: 'Letting kids whisper to a bench partner for 30 seconds removed the fear of being wrong.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: आस-पास की चीज़ों से सीखें', en: 'Week 3: Use local things' },
        action: {
          hi: 'पत्ते, कंकड़, बीज या खाली डिब्बों से पाठ की 1 मज़ेदार गतिविधि कराएं।',
          en: 'Do 1 hands-on activity using leaves, pebbles, seeds, or empty boxes.',
        },
        stories: [
          {
            id: 'si-w3-1',
            teacher: { hi: 'सरिता मैडम', en: 'Sarita Ma’am' },
            district: { hi: 'उदयपुर (उदाहरण)', en: 'Udaipur (sample)' },
            story: {
              hi: 'इमली के दानों से हिस्से (भिन्न) सिखाने पर बच्चे तुरंत समझ गए। पूरा पीरियड बिना उबासी के बीता।',
              en: 'Teaching fractions with tamarind seeds clicked at once. The whole period went by with zero boredom.',
            },
          },
          {
            id: 'si-w3-2',
            teacher: { hi: 'हरीश सर', en: 'Harish Sir' },
            district: { hi: 'रीवा (उदाहरण)', en: 'Rewa (sample)' },
            story: {
              hi: 'स्कूल के आंगन के पत्तों से विज्ञान पढ़ाया। अगले दिन बच्चे घर से 5 नए पत्ते लेकर आए।',
              en: 'Taught plant parts using courtyard leaves. Kids brought five new leaves from home next morning.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: शुक्रवार का बाल मंच', en: 'Week 4: Friday kids stage' },
        action: {
          hi: 'शुक्रवार को 20 मिनट बच्चों से कोई कहानी, नाटक या गीत कराएं।',
          en: 'Spend 20 minutes on Friday letting students share a skit, story, or song.',
        },
        stories: [
          {
            id: 'si-w4-1',
            teacher: { hi: 'निर्मला मैडम', en: 'Nirmala Ma’am' },
            district: { hi: 'बिलासपुर (उदाहरण)', en: 'Bilaspur (sample)' },
            story: {
              hi: 'शुक्रवार के बाल मंच का बच्चों को इंतज़ार रहता है। उस दिन एक भी बच्चा छुट्टी नहीं मारता।',
              en: 'Kids look forward to Friday showcase time. Nobody skips school on Fridays now.',
            },
          },
          {
            id: 'si-w4-2',
            teacher: { hi: 'प्रमोद सर', en: 'Pramod Sir' },
            district: { hi: 'मुरैना (उदाहरण)', en: 'Morena (sample)' },
            story: {
              hi: 'बच्चों ने इतिहास के पाठ पर 3 मिनट का छोटा नाटक किया। रटने की ज़रूरत ही नहीं पड़ी।',
              en: 'Students acted out a 3-minute history scene. Nobody needed to cram afterward.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'पीछे बैठने वाले शांत बच्चों को कैसे जोड़ें?',
        'बिना किसी सामान के 5 मिनट का कौन-सा खेल कराएं?',
        'बड़ी क्लास में शोर के बिना खेल कैसे कराएं?',
      ],
      en: [
        'How to include quiet backbenchers gently?',
        'What 5-minute game needs zero items?',
        'How to run games calmly in a large class?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'सवाल पूछकर पहले 30 सेकंड अपने दोस्त से कान में बात करने कहें, फिर किसी भी जोड़ी से जवाब पूछें।',
        '"शब्द बनाओ" या "गिनती पर ताली" खेल कराएं—इसमें किसी चीज़ की ज़रूरत नहीं और 5 मिनट लगते हैं।',
        'पहले नियम तय करें: "जब मैं 2 ताली बजाऊं, सब हाथ ऊपर करके चुप हो जाएं।" बच्चे इसे खेल मानते हैं।',
      ],
      en: [
        'Give 30 seconds to whisper the answer to a bench friend first, then ask any pair to share.',
        'Play word-chain or number-clap—needs zero props and takes just 5 minutes.',
        'Set a playful freeze signal first: "Two claps means hands up and quiet!" Kids love following it.',
      ],
    },
  },
  {
    id: 'tech-effectively',
    color: '#0F766E',
    treemapSpan: 'major',
    audience: 'teacher',
    tag: 'evidence',
    evidencePercent: '24.4%',
    liveStat: {
      hi: '9 स्कूलों ने आज़माया (उदाहरण)',
      en: '9 schools tried this (sample)',
    },
    title: {
      hi: 'फोन या टीवी से आसान पढ़ाई',
      en: 'Use phone or TV well',
    },
    why: {
      hi: 'फोन या स्मार्ट बोर्ड तभी काम का है जब बच्चे उसे देखकर सोचें और बोलें।',
      en: 'Phones and screens work best when kids think and talk, not just watch.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: वीडियो रोककर सवाल पूछें', en: 'Week 1: Pause & ask why' },
        action: {
          hi: 'वीडियो दिखाते समय बीच में 2 बार रोकें और पूछें "अब आगे क्या होगा?"',
          en: 'Pause any short video twice and ask students "What happens next?"',
        },
        stories: [
          {
            id: 'te-w1-1',
            teacher: { hi: 'अशोक सर', en: 'Ashok Sir' },
            district: { hi: 'वाराणसी (उदाहरण)', en: 'Varanasi (sample)' },
            story: {
              hi: '6 मिनट की कहानी को 3 बार रोककर सवाल पूछे। बच्चे टी.वी. की तरह चुप बैठने के बजाय चर्चा करने लगे।',
              en: 'I paused a 6-minute story three times to ask why. Kids debated answers instead of zoning out.',
            },
          },
          {
            id: 'te-w1-2',
            teacher: { hi: 'शालिनी मैडम', en: 'Shalini Ma’am' },
            district: { hi: 'पुणे (उदाहरण)', en: 'Pune (sample)' },
            story: {
              hi: 'स्कूल में नेट कम चलता है, इसलिए घर से 1 छोटा वीडियो सेव करके लाई। रोककर पूछने से पूरा पाठ बन गया।',
              en: 'Saved one short clip at home for offline use. Pausing turned a 3-min clip into a full lesson.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: एक फोन, 5-5 के समूह', en: 'Week 2: One phone, small groups' },
        action: {
          hi: 'केवल 1 फोन पर चित्र या ऑडियो बारी-बारी 5-5 बच्चों के समूह को सुनाएं।',
          en: 'Share one phone clip or picture by turns with groups of 5 students.',
        },
        stories: [
          {
            id: 'te-w2-1',
            teacher: { hi: 'कमलेश सर', en: 'Kamlesh Sir' },
            district: { hi: 'देवास (उदाहरण)', en: 'Dewas (sample)' },
            story: {
              hi: 'पहले सबको साथ में कविता सुनाई, फिर 5-5 बच्चों को चित्र दिखाए। एक ही फोन से पूरी क्लास पढ़ ली।',
              en: 'Played the poem aloud first, then showed the picture to 5 kids at a time. One phone was enough.',
            },
          },
          {
            id: 'te-w2-2',
            teacher: { hi: 'प्रियंका मैडम', en: 'Priyanka Ma’am' },
            district: { hi: 'लखनऊ (उदाहरण)', en: 'Lucknow (sample)' },
            story: {
              hi: 'एक बच्चे को फोन संभालने का ज़िम्मा दिया, बाकी 4 ने सुनकर कॉपी में लिखा। मिलकर काम करना आ गया।',
              en: 'One child held the phone steady while four noted words. It built teamwork along with learning.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: बच्चों की आवाज़ रिकॉर्ड करें', en: 'Week 3: Record kids reading' },
        action: {
          hi: 'फोन में बच्चों की कहानी या पहाड़ा रिकॉर्ड करके वापस उन्हीं को सुनवाएं।',
          en: 'Record a student reading aloud on your phone and play it back.',
        },
        stories: [
          {
            id: 'te-w3-1',
            teacher: { hi: 'गीता मैडम', en: 'Geeta Ma’am' },
            district: { hi: 'अजमेर (उदाहरण)', en: 'Ajmer (sample)' },
            story: {
              hi: 'अपनी ही आवाज़ सुनकर बच्चों ने खुद अपनी गलती पकड़ी। अगले दिन सबने पहले से साफ पढ़ा।',
              en: 'Hearing their own voice helped kids spot slips themselves. Reading improved the next day.',
            },
          },
          {
            id: 'te-w3-2',
            teacher: { hi: 'विजय सर', en: 'Vijay Sir' },
            district: { hi: 'जबलपुर (उदाहरण)', en: 'Jabalpur (sample)' },
            story: {
              hi: 'बच्चों के पहाड़े की आवाज़ उनके माता-पिता को WhatsApp पर भेजी। घर पर भी बच्चे अभ्यास करने लगे।',
              en: 'Sent an audio clip of kids chanting tables to parents on WhatsApp. Practice continued at home.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: बिना नेट वाला फ़ोल्डर', en: 'Week 4: Offline-ready clips' },
        action: {
          hi: 'रविवार को ही 3 छोटे ऑडियो या चित्र फोन में सेव कर लें ताकि नेट न रुके।',
          en: 'Save 3 short audio clips or pictures offline on Sunday for the week.',
        },
        stories: [
          {
            id: 'te-w4-1',
            teacher: { hi: 'रूपा मैडम', en: 'Roopa Ma’am' },
            district: { hi: 'भुवनेश्वर (उदाहरण)', en: 'Bhubaneswar (sample)' },
            story: {
              hi: 'पहले से 3 क्लिप सेव रखने से स्कूल में गोल घूमते नेटवर्क की चिंता खत्म हो गई। समय बचता है।',
              en: 'Saving 3 clips beforehand ended buffering delays in class. Zero lesson time is wasted.',
            },
          },
          {
            id: 'te-w4-2',
            teacher: { hi: 'अरुण सर', en: 'Arun Sir' },
            district: { hi: 'सोनीपत (उदाहरण)', en: 'Sonipat (sample)' },
            story: {
              hi: 'हम 3 शिक्षकों ने अपने फोन में एक जैसा ऑफ़लाइन फ़ोल्डर बना लिया। सभी का काम आसान हो गया।',
              en: 'Three of us built a shared offline folder of clips. Everyone saves prep time now.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'स्कूल में इंटरनेट न चले तो क्या करें?',
        'सिर्फ 1 फोन से 35 बच्चों को कैसे पढ़ाएं?',
        'बच्चे फोन देखकर भटकें नहीं, इसके लिए क्या करें?',
      ],
      en: [
        'What works when school internet is down?',
        'How to teach 35 kids with just 1 phone?',
        'How to keep screens from distracting kids?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'जहाँ नेट अच्छा आए, वहाँ 2-3 मिनट के छोटे ऑडियो या चित्र फोन में डाउनलोड कर लें। क्लास में बिना नेट चलाएं।',
        'ऑडियो स्पीकर पर सबको सुनाएं, या 5-5 बच्चों को चित्र दिखाएं जब बाकी बच्चे कॉपी पर लिख रहे हों।',
        'वीडियो 3 मिनट से छोटा रखें और चलाने से पहले 1 सवाल बोर्ड पर लिख दें ताकि बच्चे ध्यान से देखें।',
      ],
      en: [
        'Download 2-3 minute audio or pictures where signal is good, then play them offline in class.',
        'Use speaker audio for the room or rotate the screen among 5-kid groups during notebook work.',
        'Keep clips under 3 minutes and write one guiding question on the board before pressing play.',
      ],
    },
  },
  {
    id: 'enrolment-drift',
    color: '#C2410C',
    treemapSpan: 'medium',
    audience: 'hm',
    tag: 'insight',
    liveStat: {
      hi: '7 स्कूलों ने आज़माया (उदाहरण)',
      en: '7 schools tried this (sample)',
    },
    title: {
      hi: 'बच्चे प्राइवेट स्कूल न जाएं (भरोसा)',
      en: 'Build trust (stop enrolment drift)',
    },
    subNote: {
      hi: 'माता-पिता का सरकारी स्कूल पर भरोसा बढ़ाना',
      en: 'Help parents see strong learning at our school',
    },
    why: {
      hi: 'जब माता-पिता बच्चे की अच्छी कॉपी और तरक्की देखते हैं, तो वे स्कूल नहीं बदलते।',
      en: 'When parents see real progress at school, they choose to stay.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: तारीफ़ वाला फोन कॉल', en: 'Week 1: Good-news call' },
        action: {
          hi: 'इस हफ़्ते 5 माता-पिता को फोन करके बच्चे की 1 अच्छी बात बताएं।',
          en: 'Call 5 parents this week just to share 1 good thing their child did.',
        },
        stories: [
          {
            id: 'ed-w1-1',
            teacher: { hi: 'वंदना (हेड मैडम)', en: 'Vandana (HM)' },
            district: { hi: 'प्रयागराज (उदाहरण)', en: 'Prayagraj (sample)' },
            story: {
              hi: 'पहली बार शिकायत के बजाय तारीफ़ का फोन सुनकर माता-पिता बहुत खुश हुए। अगले हफ़्ते दो नए दाखिले आए।',
              en: 'Parents were amazed to get a praise call instead of a complaint. Two new families visited for admission.',
            },
          },
          {
            id: 'ed-w1-2',
            teacher: { hi: 'सुरेश (हेड सर)', en: 'Suresh (HM)' },
            district: { hi: 'सीकर (उदाहरण)', en: 'Sikar (sample)' },
            story: {
              hi: 'हमने नियम बनाया हर शुक्रवार 5 घरों में अच्छी खबर देंगे। पूरे गांव में स्कूल की अच्छी चर्चा होने लगी।',
              en: 'Every Friday we call 5 homes with good news. The village talk about our school changed fast.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: साफ़ कॉपी घर भेजें', en: 'Week 2: Send proud work home' },
        action: {
          hi: 'हर बच्चे की 1 साफ़ लिखावट या चित्र पर स्टार लगाकर घर दिखाने भेजें।',
          en: 'Put a star on 1 neat page or drawing so kids show it at home.',
        },
        stories: [
          {
            id: 'ed-w2-1',
            teacher: { hi: 'लता मैडम', en: 'Lata Ma’am' },
            district: { hi: 'हमीरपुर (उदाहरण)', en: 'Hamirpur (sample)' },
            story: {
              hi: 'बच्चे की साफ़ कॉपी देखकर एक पिता खुद स्कूल आकर धन्यवाद दे गए। दिखने वाले काम से भरोसा बनता है।',
              en: 'Seeing neat notebook work, a father walked in to thank us. Visible work builds real trust.',
            },
          },
          {
            id: 'ed-w2-2',
            teacher: { hi: 'योगेश सर', en: 'Yogesh Sir' },
            district: { hi: 'बुलंदशहर (उदाहरण)', en: 'Bulandshahr (sample)' },
            story: {
              hi: 'हमने हिंदी-अंग्रेज़ी के छोटे शब्द कार्ड घर भेजे। माता-पिता खुश हुए कि बच्चा बोलकर पढ़ रहा है।',
              en: 'We sent simple bilingual word cards home. Parents loved hearing their child read aloud.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: माता-पिता को क्लास दिखाएं', en: 'Week 3: Open class 30 mins' },
        action: {
          hi: 'माता-पिता को 30 मिनट स्कूल बुलाकर बच्चों की पढ़ाई और खेल दिखाएं।',
          en: 'Invite parents for 30 minutes to watch a lively class activity.',
        },
        stories: [
          {
            id: 'ed-w3-1',
            teacher: { hi: 'शशि (हेड मैडम)', en: 'Shashi (HM)' },
            district: { hi: 'बागपत (उदाहरण)', en: 'Baghpat (sample)' },
            story: {
              hi: '12 माताएं आईं और बच्चों की कविता सुनी। उन्होंने कहा प्राइवेट स्कूल से भी अच्छा माहौल यहाँ है।',
              en: 'Twelve mothers came and heard students recite poems. They said our warmth beats private schools.',
            },
          },
          {
            id: 'ed-w3-2',
            teacher: { hi: 'प्रदीप सर', en: 'Pradeep Sir' },
            district: { hi: 'सतना (उदाहरण)', en: 'Satna (sample)' },
            story: {
              hi: 'प्रार्थना के बाद 20 मिनट का छोटा विज्ञान खेल दिखाया। मोहल्ले के कई लोग देखकर प्रभावित हुए।',
              en: 'We ran a 20-minute science demo right after assembly. Neighbours stayed and praised the teachers.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: परिवारों से मिलने जाएं', en: 'Week 4: Warm family check-in' },
        action: {
          hi: 'जो परिवार स्कूल बदलने की सोच रहे हों, उनसे प्यार से मिलकर पढ़ाई की बात करें।',
          en: 'Meet families thinking of transferring and share student progress warmly.',
        },
        stories: [
          {
            id: 'ed-w4-1',
            teacher: { hi: 'माया (हेड मैडम)', en: 'Maya (HM)' },
            district: { hi: 'देहरादून (उदाहरण)', en: 'Dehradun (sample)' },
            story: {
              hi: 'दो परिवार जो प्राइवेट स्कूल सोच रहे थे, अपने बच्चों की पठन कॉपी देखकर यहीं रुक गए।',
              en: 'Two families planning to leave decided to stay after seeing their child’s reading notebooks.',
            },
          },
          {
            id: 'ed-w4-2',
            teacher: { hi: 'जितेंद्र (हेड सर)', en: 'Jitendra (HM)' },
            district: { hi: 'मेवात (उदाहरण)', en: 'Mewat (sample)' },
            story: {
              hi: 'एस.एम.सी. (SMC) साथियों के साथ मोहल्ले में छोटी बैठक की। नए सत्र में 6 नए बच्चे जुड़े।',
              en: 'Held a short neighbourhood chat with SMC members. Six new children enrolled for the term.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'माता-पिता को सरकारी स्कूल पर भरोसा कैसे दिलाएं?',
        'प्राइवेट स्कूल की बात करने वाले परिवार से क्या कहें?',
        'बच्चों की अंग्रेज़ी व गणित की तरक्की कैसे दिखाएं?',
      ],
      en: [
        'How to build parent trust in our school?',
        'What to say to families eyeing private schools?',
        'How to show English & math progress simply?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'हर महीने 1 साफ़ कॉपी घर भेजें और 1 तारीफ़ का फोन करें। माता-पिता दिखने वाले काम पर भरोसा करते हैं।',
        'उन्हें 20 मिनट क्लास देखने बुलाएं ताकि वे खुद शिक्षकों की मेहनत और बच्चों का हौसला देख सकें।',
        'महीने में एक दिन माता-पिता के सामने बच्चे 2 मिनट कविता या पहाड़ा सुनाएं।',
      ],
      en: [
        'Send one neat notebook page and make one praise call monthly. Visible work builds lasting trust.',
        'Invite parents for 20 minutes to watch a live class rather than trying to convince with speeches.',
        'Let students read 4 lines or solve 2 sums in front of visiting parents once a month.',
      ],
    },
  },
  {
    id: 'dbt-benefits',
    color: '#4338CA',
    treemapSpan: 'medium',
    audience: 'hm',
    tag: 'insight',
    liveStat: {
      hi: '11 स्कूलों ने आज़माया (उदाहरण)',
      en: '11 schools tried this (sample)',
    },
    title: {
      hi: 'डी.बी.टी. (DBT) पैसा समय पर मिले',
      en: 'Track DBT money & benefits',
    },
    subNote: {
      hi: 'बच्चों की वर्दी, जूते व छात्रवृत्ति का पैसा न अटके',
      en: 'Make sure every child gets uniform & stipend money',
    },
    why: {
      hi: 'वर्दी और किताबों का पैसा समय पर मिलने से बच्चे खुशी से स्कूल आते हैं।',
      en: 'Timely uniform and book money helps every child come to school happily.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: अटके नाम की आसान सूची', en: 'Week 1: Spot pending names' },
        action: {
          hi: '20 मिनट में रजिस्टर देखकर उन बच्चों के नाम लिखें जिनका DBT खाता अटका है।',
          en: 'Spend 20 minutes listing students whose DBT or bank link is still pending.',
        },
        stories: [
          {
            id: 'db-w1-1',
            teacher: { hi: 'मनीषा (हेड मैडम)', en: 'Manisha (HM)' },
            district: { hi: 'रायबरेली (उदाहरण)', en: 'Rae Bareli (sample)' },
            story: {
              hi: '20 मिनट रजिस्टर मिलाने से 6 बच्चों के अटके नाम मिल गए। पहले किसी को पता नहीं था कि किसकी क्या कमी है।',
              en: 'A 20-minute register check spotted 6 pending names. Earlier nobody knew which step was stuck.',
            },
          },
          {
            id: 'db-w1-2',
            teacher: { hi: 'नरेश सर', en: 'Naresh Sir' },
            district: { hi: 'चतरा (उदाहरण)', en: 'Chatra (sample)' },
            story: {
              hi: 'नाम के आगे आधार लिंक और बैंक स्थिति का एक निशान लगा दिया। पूरा रिकॉर्ड तुरंत साफ हो गया।',
              en: 'Put simple checkmarks for Aadhaar seeding and bank status next to names. Everything became clear.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: 1 छोटी पर्ची घर भेजें', en: 'Week 2: Send 1-line slip' },
        action: {
          hi: 'जिनका खाता अटका है, उनके घर 1 छोटी पर्ची भेजकर सही कागज़ मंगाएं।',
          en: 'Send a simple slip home listing the exact 1-2 papers parents need.',
        },
        stories: [
          {
            id: 'db-w2-1',
            teacher: { hi: 'सीमा मैडम', en: 'Seema Ma’am' },
            district: { hi: 'बहराइच (उदाहरण)', en: 'Bahraich (sample)' },
            story: {
              hi: 'साफ़ हिंदी में पर्ची भेजने से माता-पिता सही कागज़ लेकर आए। बैंक के बार-बार चक्कर बंद हो गए।',
              en: 'Sending a clear slip stopped parents from making wasted trips to the bank.',
            },
          },
          {
            id: 'db-w2-2',
            teacher: { hi: 'धर्मेंद्र (हेड सर)', en: 'Dharmendra (HM)' },
            district: { hi: 'नालंदा (उदाहरण)', en: 'Nalanda (sample)' },
            story: {
              hi: 'पर्ची पर पास के जन-सेवा केंद्र (CSC) का समय भी लिख दिया। 4 परिवारों का काम उसी दिन हो गया।',
              en: 'We wrote the local CSC timings on the slip too. Four families finished KYC the same day.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: स्कूल में 1 घंटे मदद डेस्क', en: 'Week 3: 1-hour help desk' },
        action: {
          hi: 'माता-पिता की पासबुक व कागज़ देखने के लिए स्कूल में 1 घंटे का समय रखें।',
          en: 'Sit for 1 hour at school to check parent passbooks and update DBT status.',
        },
        stories: [
          {
            id: 'db-w3-1',
            teacher: { hi: 'नीलम (हेड मैडम)', en: 'Neelam (HM)' },
            district: { hi: 'हरदोई (उदाहरण)', en: 'Hardoi (sample)' },
            story: {
              hi: 'हेड सर और दो शिक्षकों ने 1 घंटे बैठकर सबकी पासबुक जांच दी। सभी अटके खाते आगे बढ़ गए।',
              en: 'The HM and two teachers checked passbooks for one hour. All pending cases moved forward.',
            },
          },
          {
            id: 'db-w3-2',
            teacher: { hi: 'ओमप्रकाश सर', en: 'Omprakash Sir' },
            district: { hi: 'दमोह (उदाहरण)', en: 'Damoh (sample)' },
            story: {
              hi: 'साथ बैठकर समझाने से माता-पिता को पूरा तरीका समझ आ गया। वे अपने पड़ोसियों की भी मदद करने लगे।',
              en: 'Sitting together helped parents understand the steps. They began guiding neighbours too.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: पक्का करें पैसा मिला', en: 'Week 4: Confirm money arrived' },
        action: {
          hi: 'जिन बच्चों के खाते में पैसा आ गया, उनसे पूछकर सूची पर सही का निशान लगाएं।',
          en: 'Check with families who received funds and mark your list complete.',
        },
        stories: [
          {
            id: 'db-w4-1',
            teacher: { hi: 'अंजलि मैडम', en: 'Anjali Ma’am' },
            district: { hi: 'करौली (उदाहरण)', en: 'Karauli (sample)' },
            story: {
              hi: 'महीने के अंत में सभी 6 अटके बच्चों का पैसा आ गया। बच्चों को नई वर्दी में देखकर बहुत अच्छा लगा।',
              en: 'By month-end all 6 pending students got their money. Seeing them in neat uniforms felt great.',
            },
          },
          {
            id: 'db-w4-2',
            teacher: { hi: 'बृजेश (हेड सर)', en: 'Brijesh (HM)' },
            district: { hi: 'गोंडा (उदाहरण)', en: 'Gonda (sample)' },
            story: {
              hi: 'सिर्फ 2 कठिन मामले बचे थे जिन्हें समय पर ब्लॉक (BRC) में भेज दिया। कोई बच्चा छूटा नहीं।',
              en: 'Only 2 tricky bank cases remained, which we passed neatly to the block office.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'बैंक में आधार लिंक अटका हो तो माता-पिता को क्या बताएं?',
        'बिना ज़्यादा लिखा-पढ़ी के DBT कैसे ट्रैक करें?',
        'जो माता-पिता पढ़ नहीं सकते, उन्हें कैसे समझाएं?',
      ],
      en: [
        'What should parents do if Aadhaar seeding is stuck?',
        'How to track DBT without extra paperwork?',
        'How to guide parents who cannot read forms?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'माता-पिता से कहें बैंक या डाकघर (IPPB) में जाकर "NPCI आधार लिंक" करवाएं—यह 5 मिनट में हो जाता है।',
        'रजिस्टर के आखिरी पन्ने पर सिर्फ 3 निशान लगाएं: कागज़ पूरे, आधार लिंक, पैसा आया।',
        'स्कूल छुट्टी के समय 1 मिनट में मुंह से समझा दें या WhatsApp पर छोटा वॉइस मैसेज भेजें।',
      ],
      en: [
        'Ask parents to request "NPCI Aadhaar seeding" at their bank or post office bank—takes 5 minutes.',
        'Put 3 simple tick columns on the back page of your register: Docs, Seeded, Received.',
        'Explain verbally during pickup time or send a 20-second voice note on WhatsApp.',
      ],
    },
  },
  {
    id: 'multilingual-class',
    color: '#A21CAF',
    treemapSpan: 'compact',
    audience: 'teacher',
    tag: 'hypothesis',
    liveStat: {
      hi: '6 स्कूलों ने आज़माया (उदाहरण)',
      en: '6 schools tried this (sample)',
    },
    title: {
      hi: 'अलग-अलग बोली बोलने वाले बच्चे',
      en: 'Multilingual classrooms',
    },
    why: {
      hi: 'बच्चे की घर की बोली को जोड़ने से हिंदी या अंग्रेज़ी जल्दी समझ आती है।',
      en: 'Bridging from a child’s home language helps school words click faster.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: घर की बोली के 5 शब्द', en: 'Week 1: 5 home words' },
        action: {
          hi: 'पाठ के 5 मुख्य शब्दों को बच्चों से उनकी घर की बोली में पूछकर बोर्ड पर लिखें।',
          en: 'Ask students for the home-language word for 5 lesson words.',
        },
        stories: [
          {
            id: 'ml-w1-1',
            teacher: { hi: 'तनुजा मैडम', en: 'Tanuja Ma’am' },
            district: { hi: 'बस्तर (उदाहरण)', en: 'Bastar (sample)' },
            story: {
              hi: 'गोंडी और हिंदी शब्द साथ लिखते ही बच्चे हंसकर बोलने लगे। झिझक तुरंत खत्म हो गई।',
              en: 'Writing Gondi and Hindi words side by side lit up the room. Hesitation vanished.',
            },
          },
          {
            id: 'ml-w1-2',
            teacher: { hi: 'सलीम सर', en: 'Salim Sir' },
            district: { hi: 'किशनगंज (उदाहरण)', en: 'Kishanganj (sample)' },
            story: {
              hi: 'बच्चों ने मुझे अपनी बोली के शब्द सिखाए। इससे बच्चों का मुझ पर भरोसा बहुत बढ़ गया।',
              en: 'Kids loved teaching me words from their home dialect. Our bond grew much closer.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: चित्र पर दोनों नाम लिखें', en: 'Week 2: Picture word wall' },
        action: {
          hi: 'दीवार पर 10 आसान चित्रों के नीचे घर की बोली और स्कूल भाषा दोनों में नाम लिखें।',
          en: 'Label 10 everyday drawings on the wall in both home and school languages.',
        },
        stories: [
          {
            id: 'ml-w2-1',
            teacher: { hi: 'कंचन मैडम', en: 'Kanchan Ma’am' },
            district: { hi: 'डूंगरपुर (उदाहरण)', en: 'Dungarpur (sample)' },
            story: {
              hi: 'पानी, पेड़, सूरज के चित्रों के नीचे दोनों नाम लिखे। बच्चे खुद देखकर नए शब्द पढ़ने लगे।',
              en: 'Labelled sun, tree, and water drawings in both tongues. Kids read the wall themselves.',
            },
          },
          {
            id: 'ml-w2-2',
            teacher: { hi: 'रवि सर', en: 'Ravi Sir' },
            district: { hi: 'कोरापुट (उदाहरण)', en: 'Koraput (sample)' },
            story: {
              hi: 'कागज की पर्ची से बना शब्द-कोना हर हफ़्ते बदलता हूँ। बच्चों को नए शब्द जल्दी याद होने लगे।',
              en: 'Changing 10 paper word slips weekly doubled their school vocabulary in a month.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: अपनी बोली में कहानी', en: 'Week 3: Story in home tongue' },
        action: {
          hi: 'बच्चों को पहले अपनी बोली में बात करने दें, फिर 2 लाइन हिंदी में बनवाएं।',
          en: 'Let kids tell a story in their home tongue first, then 2 lines in school language.',
        },
        stories: [
          {
            id: 'ml-w3-1',
            teacher: { hi: 'ज्योति मैडम', en: 'Jyoti Ma’am' },
            district: { hi: 'नंदुरबार (उदाहरण)', en: 'Nandurbar (sample)' },
            story: {
              hi: 'अपनी बोली में कहानी सुनाते समय हर बच्चे के पास ढेरों बातें थीं। फिर 2 वाक्य बनाना आसान लगा।',
              en: 'In their home dialect every child had great ideas. Translating two lines felt easy.',
            },
          },
          {
            id: 'ml-w3-2',
            teacher: { hi: 'भूपेंद्र सर', en: 'Bhupendra Sir' },
            district: { hi: 'सोनभद्र (उदाहरण)', en: 'Sonbhadra (sample)' },
            story: {
              hi: 'दादी-नानी की कहानियाँ सुनकर पूरी क्लास जुड़ी रही। अब बच्चे वाक्य बोलने से नहीं घबराते।',
              en: 'Stories from grandparents hooked the class. Kids no longer freeze when forming sentences.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: मिली-जुली कविता गाएं', en: 'Week 4: Two-language rhyme' },
        action: {
          hi: 'दोनों भाषा के शब्दों को मिलाकर एक छोटी कविता या गीत साथ मिलकर गाएं।',
          en: 'Sing one short rhyme mixing familiar home words and new school words.',
        },
        stories: [
          {
            id: 'ml-w4-1',
            teacher: { hi: 'आशा मैडम', en: 'Asha Ma’am' },
            district: { hi: 'झाबुआ (उदाहरण)', en: 'Jhabua (sample)' },
            story: {
              hi: 'मिली-जुली कविता पर बच्चे झूमकर गाते हैं। कक्षा 1 के बच्चे भी तुरंत शब्द पकड़ लेते हैं।',
              en: 'Kids sway while singing the mixed-language rhyme. Even Class 1 learners pick up words fast.',
            },
          },
          {
            id: 'ml-w4-2',
            teacher: { hi: 'पंकज सर', en: 'Pankaj Sir' },
            district: { hi: 'सिमडेगा (उदाहरण)', en: 'Simdega (sample)' },
            story: {
              hi: 'माता-पिता ने घर पर यही गीत सुना तो बहुत खुश हुए। स्कूल अब उन्हें अपना लगता है।',
              en: 'Parents heard the rhyme at home and smiled. The school feels truly welcoming to them.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'अगर क्लास में 2-3 अलग बोलियाँ हों तो क्या करें?',
        'मुझे बच्चों की बोली न आती हो तो कैसे पढ़ाएं?',
        'घर की बोली से हिंदी/अंग्रेज़ी पर कैसे लाएं?',
      ],
      en: [
        'What if kids speak 2-3 different dialects?',
        'How to teach if I don’t know their dialect?',
        'How to move gently to the school language?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'बच्चों को एक शब्द अपनी बोली में और एक स्कूल भाषा में बोलने दें—बच्चे खुद एक-दूसरे से सीख लेते हैं।',
        'बच्चों को अपना शिक्षक बना लें! पूछें "तुम्हारे घर पर इसे क्या कहते हैं?" और चित्र के पास लिख दें।',
        'चित्र और इशारों से दोनों शब्द जोड़ें, फिर धीरे-धीरे 3 शब्दों के छोटे वाक्य बनवाएं।',
      ],
      en: [
        'Let kids share the word in their dialect—children naturally learn across dialects together.',
        'Make students your "word teachers"! Ask "What do you call this at home?" and write it next to the drawing.',
        'Pair gestures and drawings with both words first, then build simple 3-word phrases.',
      ],
    },
  },
  {
    id: 'multigrade-groups',
    color: '#B45309',
    treemapSpan: 'compact',
    audience: 'both',
    tag: 'hypothesis',
    liveStat: {
      hi: '8 स्कूलों ने आज़माया (उदाहरण)',
      en: '8 schools tried this (sample)',
    },
    title: {
      hi: 'एक साथ 2-3 कक्षाएं पढ़ाना',
      en: 'Multi-age (multigrade) groups',
    },
    why: {
      hi: 'एक ही पाठ को आसान और बड़े काम में बांटने से एक शिक्षक भी दो कक्षाएं संभाल सकता है।',
      en: 'Splitting one topic by level helps one teacher guide multiple grades smoothly.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: एक विषय, दो अलग काम', en: 'Week 1: One topic, two tasks' },
        action: {
          hi: 'दोनों कक्षाओं को एक ही विषय दें, बस छोटे व बड़े बच्चों का काम अलग रखें।',
          en: 'Give two grades one shared topic with different level tasks.',
        },
        stories: [
          {
            id: 'mg-w1-1',
            teacher: { hi: 'दिनेश सर', en: 'Dinesh Sir' },
            district: { hi: 'चमोली (उदाहरण)', en: 'Chamoli (sample)' },
            story: {
              hi: 'कक्षा 3 व 4 को एक साथ "पानी" पढ़ाया—छोटों ने चित्र बनाए, बड़ों ने 5 वाक्य लिखे।',
              en: 'Taught "Water" to Classes 3 & 4 together—younger kids drew sources while older kids wrote 5 lines.',
            },
          },
          {
            id: 'mg-w1-2',
            teacher: { hi: 'मधु मैडम', en: 'Madhu Ma’am' },
            district: { hi: 'बांका (उदाहरण)', en: 'Banka (sample)' },
            story: {
              hi: 'दो अलग किताबें साथ चलाने का तनाव कम हुआ। दोनों कक्षाएं एक समय में काम करती रहीं।',
              en: 'Less stress from juggling two books. Both grades stayed meaningfully busy together.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: 15-15 मिनट की बारी', en: 'Week 2: 15-min turn rule' },
        action: {
          hi: 'पहले 15 मिनट एक समूह को पढ़ाएं, तब दूसरा समूह कार्ड से खुद अभ्यास करे।',
          en: 'Teach Group A for 15 minutes while Group B does practice cards, then swap.',
        },
        stories: [
          {
            id: 'mg-w2-1',
            teacher: { hi: 'हरी सर', en: 'Hari Sir' },
            district: { hi: 'जालौन (उदाहरण)', en: 'Jalaun (sample)' },
            story: {
              hi: '15-15 मिनट बांटने से किसी बच्चे को नहीं लगा कि उसे छोड़ दिया गया। क्लास आराम से चलती है।',
              en: 'Using a 15-minute rhythm ensured neither group felt left out. Class runs calmly now.',
            },
          },
          {
            id: 'mg-w2-2',
            teacher: { hi: 'स्नेहा मैडम', en: 'Sneha Ma’am' },
            district: { hi: 'शहडोल (उदाहरण)', en: 'Shahdol (sample)' },
            story: {
              hi: 'अभ्यास कार्ड के पीछे जवाब लिख दिए ताकि बड़े बच्चे खुद अपना काम जांच सकें।',
              en: 'Wrote answers on the back of practice cards so older kids could check their own work.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: बड़े बच्चे बनें मददगार', en: 'Week 3: Older helpers' },
        action: {
          hi: 'बड़ी कक्षा के 3 बच्चों को छोटे बच्चों की पढ़ाई में मदद करने का काम दें।',
          en: 'Pick 3 older students to help younger groups practice reading.',
        },
        stories: [
          {
            id: 'mg-w3-1',
            teacher: { hi: 'रमेश सर', en: 'Ramesh Sir' },
            district: { hi: 'पन्ना (उदाहरण)', en: 'Panna (sample)' },
            story: {
              hi: 'कक्षा 5 के बच्चों ने कक्षा 2 को अक्षर पढ़वाए। इससे बड़े बच्चों का अपना अभ्यास भी पक्का हो गया।',
              en: 'Class 5 helpers guided Class 2 with letters. Teaching others helped the older kids too.',
            },
          },
          {
            id: 'mg-w3-2',
            teacher: { hi: 'ऊषा मैडम', en: 'Usha Ma’am' },
            district: { hi: 'सिरोही (उदाहरण)', en: 'Sirohi (sample)' },
            story: {
              hi: 'हर हफ़्ते मददगार बदलने से सभी बच्चों में ज़िम्मेदारी और दोस्ती बढ़ी।',
              en: 'Changing helpers weekly built leadership and care across the whole multi-grade room.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: अंत में सबका खेल', en: 'Week 4: All-class game' },
        action: {
          hi: 'आखिरी 10 मिनट सभी कक्षाओं को एक घेरे में बैठाकर साझा सवाल-जवाब करें।',
          en: 'Sit all grades in one circle for a fun 10-minute wrap-up quiz.',
        },
        stories: [
          {
            id: 'mg-w4-1',
            teacher: { hi: 'विवेक सर', en: 'Vivek Sir' },
            district: { hi: 'अल्मोड़ा (उदाहरण)', en: 'Almora (sample)' },
            story: {
              hi: 'छुट्टी से पहले एक साथ बैठने से पूरी क्लास एक टीम बन जाती है। छोटे बच्चे बड़ों से सीखते हैं।',
              en: 'The closing circle unites all ages as one team. Younger kids look up to older peers.',
            },
          },
          {
            id: 'mg-w4-2',
            teacher: { hi: 'पार्वती मैडम', en: 'Parvati Ma’am' },
            district: { hi: 'गिरिडीह (उदाहरण)', en: 'Giridih (sample)' },
            story: {
              hi: 'एक आसान और एक बड़ा सवाल बारी-बारी पूछने से हर बच्चा खुश होकर घर जाता है।',
              en: 'Alternating easy and bigger questions lets every child leave school feeling proud.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'एक कमरे में 3 कक्षाएं कैसे बिठाएं?',
        'जब मैं एक समूह को पढ़ाऊं, दूसरा समूह शोर न करे कैसे?',
        'बिना प्रिंट कराए खुद करने वाले कार्ड कैसे बनाएं?',
      ],
      en: [
        'How to seat 3 grades in one room?',
        'How to keep the second group calm during seatwork?',
        'How to make practice cards without printing?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'दीवार के तीन कोनों में छोटे गोले बनाएं ताकि एक कक्षा का चेहरा दूसरी से अलग तरफ रहे।',
        'दूसरे समूह को छोटा काम दें—"10 मिनट में 5 शब्द लिखो"—और एक शांत लीडर तय करें।',
        'पुराने गत्ते या कार्ड पर आगे सवाल और पीछे उत्तर लिख लें—ये पूरे साल चलते हैं।',
      ],
      en: [
        'Seat groups in three small semi-circles facing different walls so they don’t distract each other.',
        'Give the other group a clear 10-minute target ("write 5 words") with one quiet student lead.',
        'Write questions on cardboard strips with answers on the back—reusable all year without printing.',
      ],
    },
  },
  {
    id: 'parent-engagement',
    color: '#0369A1',
    treemapSpan: 'compact',
    audience: 'both',
    tag: 'hypothesis',
    liveStat: {
      hi: '10 स्कूलों ने आज़माया (उदाहरण)',
      en: '10 schools tried this (sample)',
    },
    title: {
      hi: 'माता-पिता से जुड़ाव और बात',
      en: 'Parent engagement',
    },
    why: {
      hi: 'जब घर और स्कूल मिलकर चलते हैं, तो बच्चा रोज़ और खुशी से सीखता है।',
      en: 'When home and school work warmly together, children thrive.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: घर से 1 बात पूछकर आएं', en: 'Week 1: Ask 1 thing at home' },
        action: {
          hi: 'बच्चों से कहें घर जाकर माता-पिता से काम से जुड़ा 1 छोटा सवाल पूछकर आएं।',
          en: 'Ask kids to ask parents 1 simple question about daily life at home.',
        },
        stories: [
          {
            id: 'pe-w1-1',
            teacher: { hi: 'अर्चना मैडम', en: 'Archana Ma’am' },
            district: { hi: 'मिर्ज़ापुर (उदाहरण)', en: 'Mirzapur (sample)' },
            story: {
              hi: 'बच्चों ने घर जाकर पूछा "अनाज कैसे नापते हैं?" अनपढ़ माता-पिता भी गर्व से बच्चों को बता पाए।',
              en: 'Kids asked "How do we weigh grain at home?" Even non-literate parents felt proud teaching them.',
            },
          },
          {
            id: 'pe-w1-2',
            teacher: { hi: 'कपिल सर', en: 'Kapil Sir' },
            district: { hi: 'टोंक (उदाहरण)', en: 'Tonk (sample)' },
            story: {
              hi: 'माता-पिता को पहली बार लगा कि उनकी रोज़ की जानकारी भी स्कूल की पढ़ाई का हिस्सा है।',
              en: 'Parents felt for the first time that their everyday wisdom matters at school.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: 30 सेकंड का वॉइस संदेश', en: 'Week 2: 30-sec voice note' },
        action: {
          hi: 'हफ़्ते में 1 बार माता-पिता को 30 सेकंड का सरल बोलता हुआ संदेश भेजें।',
          en: 'Send one 30-second friendly voice note to parents this week.',
        },
        stories: [
          {
            id: 'pe-w2-1',
            teacher: { hi: 'सपना मैडम', en: 'Sapna Ma’am' },
            district: { hi: 'नासिक (उदाहरण)', en: 'Nashik (sample)' },
            story: {
              hi: 'लंबे लिखे संदेश के बजाय 30 सेकंड की आवाज़ सब माता-पिता ने सुनी और खुशी से जवाब दिया।',
              en: 'Parents skipped long typed texts, but listened to a 30-second voice note and replied warmly.',
            },
          },
          {
            id: 'pe-w2-2',
            teacher: { hi: 'अजय सर', en: 'Ajay Sir' },
            district: { hi: 'मुज़फ्फरपुर (उदाहरण)', en: 'Muzaffarpur (sample)' },
            story: {
              hi: 'वॉइस संदेश में बच्चों के अच्छे काम की तारीफ़ की। अगले दिन कई माताएं मिलकर गईं।',
              en: 'Praising class effort in a voice note brought several mothers to school next morning.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: छुट्टी या सुबह छोटी बात', en: 'Week 3: Quick pickup chat' },
        action: {
          hi: 'सुबह छोड़ते या छुट्टी के समय माता-पिता से 15 मिनट की आसान बातचीत रखें।',
          en: 'Hold a quick 15-minute parent chat at morning drop-off or pickup time.',
        },
        stories: [
          {
            id: 'pe-w3-1',
            teacher: { hi: 'भारती (हेड मैडम)', en: 'Bharti (HM)' },
            district: { hi: 'जालंधर (उदाहरण)', en: 'Jalandhar (sample)' },
            story: {
              hi: 'दोपहर की मज़दूरी के बजाय सुबह 8 बजे 15 मिनट मिलने से कामकाजी पिता भी आ सके।',
              en: 'Meeting for 15 minutes at 8 AM before farm work allowed working fathers to join.',
            },
          },
          {
            id: 'pe-w3-2',
            teacher: { hi: 'राजेश सर', en: 'Rajesh Sir' },
            district: { hi: 'दतिया (उदाहरण)', en: 'Datia (sample)' },
            story: {
              hi: 'कुर्सी-मेज़ छोड़कर दरी पर साथ बैठने से माता-पिता ने बिना डर अपनी बात कही।',
              en: 'Sitting together on a mat instead of behind a desk helped parents speak freely.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: रात में 10 मिनट की बात', en: 'Week 4: 10-min home chat' },
        action: {
          hi: 'माता-पिता से कहें कि रोज़ रात 10 मिनट बच्चे से सुनें आज स्कूल में क्या हुआ।',
          en: 'Ask parents to listen for 10 minutes each evening as their child shares school stories.',
        },
        stories: [
          {
            id: 'pe-w4-1',
            teacher: { hi: 'श्वेता मैडम', en: 'Shweta Ma’am' },
            district: { hi: 'एटा (उदाहरण)', en: 'Etah (sample)' },
            story: {
              hi: 'माताओं ने बताया कि खाना बनाते समय 10 मिनट सुनने से बच्चे खुद किताब निकालने लगे।',
              en: 'Mothers shared that listening while cooking made kids eager to open their books.',
            },
          },
          {
            id: 'pe-w4-2',
            teacher: { hi: 'कुलदीप सर', en: 'Kuldeep Sir' },
            district: { hi: 'भिवानी (उदाहरण)', en: 'Bhiwani (sample)' },
            story: {
              hi: 'बिना होमवर्क के दबाव के यह 10 मिनट की बातचीत घर और स्कूल को जोड़ गई।',
              en: 'This no-pressure 10-minute chat connected families and school naturally.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'जो माता-पिता मीटिंग में नहीं आ पाते, उनसे कैसे जुड़ें?',
        'जिनके पास बड़ा फोन नहीं है, उन तक बात कैसे पहुंचे?',
        'मीटिंग में शिकायत के बजाय अच्छी बात कैसे हो?',
      ],
      en: [
        'How to reach parents who miss meetings?',
        'How to connect with families without smartphones?',
        'How to keep parent chats positive?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'मीटिंग सुबह बच्चों को छोड़ते समय बस 15 मिनट रखें ताकि उनकी दिन की मज़दूरी न छूटे।',
        'मोहल्ले के किसी पड़ोसी या बड़े बच्चे को "खबर साथी" बनाएं जो 2-3 घरों तक बात बता दे।',
        'बात की शुरुआत हमेशा बच्चे की 2 अच्छी आदतों से करें, फिर केवल 1 मदद की बात रखें।',
      ],
      en: [
        'Keep huddles to 15 minutes right at drop-off so working parents don’t lose daily wages.',
        'Pair neighbouring families or older siblings to pass messages to homes without smartphones.',
        'Start every chat with 2 things the child did well before mentioning 1 thing to practice.',
      ],
    },
  },
  {
    id: 'student-attendance',
    color: '#15803D',
    treemapSpan: 'compact',
    audience: 'hm',
    tag: 'hypothesis',
    liveStat: {
      hi: '13 स्कूलों ने आज़माया (उदाहरण)',
      en: '13 schools tried this (sample)',
    },
    title: {
      hi: 'बच्चे रोज़ स्कूल आएं (उपस्थिति)',
      en: 'Help kids attend daily',
    },
    why: {
      hi: 'रोज़ आने से बच्चे की पढ़ाई की कड़ी नहीं टूटती और दोस्त बने रहते हैं।',
      en: 'Coming daily keeps learning steady and friendships strong.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: लौटने पर डांट नहीं, मुस्कान', en: 'Week 1: Smile, never scold' },
        action: {
          hi: 'छुट्टी के बाद आने वाले बच्चे को डांटने के बजाय मुस्कान से स्वागत करें।',
          en: 'Welcome any child returning after leave with a smile instead of scolding.',
        },
        stories: [
          {
            id: 'sa-w1-1',
            teacher: { hi: 'पूनम मैडम', en: 'Poonam Ma’am' },
            district: { hi: 'बांदा (उदाहरण)', en: 'Banda (sample)' },
            story: {
              hi: 'डांटना बंद करते ही बच्चों का अगले दिन आने का डर खत्म हो गया। हाज़िरी तुरंत बढ़ी।',
              en: 'Stopping scolding removed the fear of coming back after missing a day. Attendance rose fast.',
            },
          },
          {
            id: 'sa-w1-2',
            teacher: { hi: 'तरुण सर', en: 'Tarun Sir' },
            district: { hi: 'लातेहार (उदाहरण)', en: 'Latehar (sample)' },
            story: {
              hi: 'लौटने पर कहा "कल तुम्हारी याद आ रही थी"—वह बच्चा फिर पूरे महीने रोज़ आया।',
              en: 'Saying "We missed you yesterday" made one irregular student attend every day for a month.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: साथ आने वाले दोस्त', en: 'Week 2: Walking buddies' },
        action: {
          hi: 'पास-पड़ोस के 2-2 बच्चों की जोड़ी बनाएं जो सुबह साथ चलकर स्कूल आएं।',
          en: 'Pair neighbouring kids so they walk to school together each morning.',
        },
        stories: [
          {
            id: 'sa-w2-1',
            teacher: { hi: 'हेमा मैडम', en: 'Hema Ma’am' },
            district: { hi: 'बाड़मेर (उदाहरण)', en: 'Barmer (sample)' },
            story: {
              hi: 'सुबह दोस्त के आवाज़ देने से देर करने वाले बच्चे भी समय पर स्कूल पहुंचने लगे।',
              en: 'A friend calling at the doorstep each morning helped sleepy kids arrive on time.',
            },
          },
          {
            id: 'sa-w2-2',
            teacher: { hi: 'संजय सर', en: 'Sanjay Sir' },
            district: { hi: 'जमुई (उदाहरण)', en: 'Jamui (sample)' },
            story: {
              hi: 'कोई न आए तो दोस्त कारण बता देता है। अब कोई बच्चा बिना कारण गायब नहीं रहता।',
              en: 'Buddies also let us know why a friend is away, so we can support families early.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: क्लास का मज़ेदार काम दें', en: 'Week 3: Give a fun role' },
        action: {
          hi: 'कम आने वाले बच्चे को पौधे सींचने या चॉक-डस्टर रखने की ज़िम्मेदारी दें।',
          en: 'Give irregular kids a fun job like watering plants or keeping chalk ready.',
        },
        stories: [
          {
            id: 'sa-w3-1',
            teacher: { hi: 'रीना मैडम', en: 'Reena Ma’am' },
            district: { hi: 'देवरिया (उदाहरण)', en: 'Deoria (sample)' },
            story: {
              hi: 'प्रार्थना के बाद पौधों को पानी देने का काम मिलते ही राजू रोज़ सबसे पहले आने लगा।',
              en: 'Once Raju got the job of watering school plants, he started arriving first every morning.',
            },
          },
          {
            id: 'sa-w3-2',
            teacher: { hi: 'अतुल सर', en: 'Atul Sir' },
            district: { hi: 'खंडवा (उदाहरण)', en: 'Khandwa (sample)' },
            story: {
              hi: 'छोटी सी ज़िम्मेदारी से बच्चे को लगता है कि स्कूल में उसकी ज़रूरत है।',
              en: 'A small responsibility makes a child feel truly wanted at school.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: 2 दिन न आए तो हालचाल कॉल', en: 'Week 4: 2-day care call' },
        action: {
          hi: 'लगातार 2 दिन न आने पर घर फोन करके प्यार से बच्चे का हालचाल पूछें।',
          en: 'Make a warm check-in call home whenever a child misses 2 days in a row.',
        },
        stories: [
          {
            id: 'sa-w4-1',
            teacher: { hi: 'बबीता (हेड मैडम)', en: 'Babita (HM)' },
            district: { hi: 'उन्नाव (उदाहरण)', en: 'Unnao (sample)' },
            story: {
              hi: 'हालचाल पूछने पर पता चला कि चप्पल टूट गई थी। मदद होते ही बच्ची अगले दिन से आने लगी।',
              en: 'A caring call revealed broken sandals; a quick local fix brought the girl right back.',
            },
          },
          {
            id: 'sa-w4-2',
            teacher: { hi: 'मोहित सर', en: 'Mohit Sir' },
            district: { hi: 'पलामू (उदाहरण)', en: 'Palamu (sample)' },
            story: {
              hi: 'सिर्फ 2 मिनट के फोन से माता-पिता को भरोसा होता है कि शिक्षक बच्चे की परवाह करते हैं।',
              en: 'A 2-minute care call shows parents their child’s presence truly matters to us.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'फसल कटाई के समय बच्चों की हाज़िरी कैसे संभालें?',
        'बड़ी लड़कियों की छुट्टियाँ कम कैसे करें?',
        'देर से आने वाले बच्चों से कैसे बात करें?',
      ],
      en: [
        'How to manage attendance during harvest?',
        'How to help older girls attend regularly?',
        'How to handle latecomers kindly?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'सुबह के पहले घंटे में मज़ेदार खेल-दोहराव रखें और लौटकर आए बच्चों को 10 मिनट दोस्त के साथ बैठाएं।',
        'स्कूल के शौचालय साफ व सुरक्षित रखें और माताओं से हर महीने 15 मिनट की बात रखें।',
        'देर से आने पर बाहर न रोकें; मुस्कान से बैठाएं और आधी छुट्टी में आराम से कारण पूछें।',
      ],
      en: [
        'Run joyful revision in the first hour and pair returning harvest kids with a buddy for 10 minutes.',
        'Keep toilets clean and safe, and hold friendly monthly chats with mothers.',
        'Never lock latecomers out; welcome them quietly and check in warmly during break.',
      ],
    },
  },
  {
    id: 'school-community',
    color: '#475569',
    treemapSpan: 'compact',
    audience: 'hm',
    tag: 'hypothesis',
    liveStat: {
      hi: '5 स्कूलों ने आज़माया (उदाहरण)',
      en: '5 schools tried this (sample)',
    },
    title: {
      hi: 'गाँव और स्कूल का साथ',
      en: 'School-community connection',
    },
    why: {
      hi: 'जब गाँव वाले स्कूल को अपना मानते हैं, तो हर काम में सहयोग मिलने लगता है।',
      en: 'When neighbours feel the school is theirs, local help flows naturally.',
    },
    weeks: [
      {
        weekNumber: 1,
        title: { hi: 'हफ़्ता 1: गाँव के कारीगर को बुलाएं', en: 'Week 1: Invite a local elder' },
        action: {
          hi: 'गाँव के 1 किसान, कुम्हार या दादी को 15 मिनट बच्चों से बात करने बुलाएं।',
          en: 'Invite 1 local farmer, potter, or elder for a 15-minute chat in class.',
        },
        stories: [
          {
            id: 'sc-w1-1',
            teacher: { hi: 'सुमन (हेड मैडम)', en: 'Suman (HM)' },
            district: { hi: 'मंडला (उदाहरण)', en: 'Mandla (sample)' },
            story: {
              hi: 'गाँव के कुम्हार चाचा ने मिट्टी का दीया बनाना दिखाया। बच्चे और बुजुर्ग दोनों गर्व से भर गए।',
              en: 'A village potter showed how clay lamps are shaped. Both students and elders beamed with pride.',
            },
          },
          {
            id: 'sc-w1-2',
            teacher: { hi: 'नवीन सर', en: 'Naveen Sir' },
            district: { hi: 'बुलढाणा (उदाहरण)', en: 'Buldhana (sample)' },
            story: {
              hi: 'किसान भाई ने बीज और मौसम की बात बताई—विज्ञान का पाठ सबके सामने जीवंत हो गया।',
              en: 'A local farmer explained seeds and seasons—the science lesson came alive.',
            },
          },
        ],
      },
      {
        weekNumber: 2,
        title: { hi: 'हफ़्ता 2: पुरानी किताबों की टोकरी', en: 'Week 2: Shared book basket' },
        action: {
          hi: 'गाँव व पुराने छात्रों से कहानी की 5-10 किताबें दान में मांगकर कोना बनाएं।',
          en: 'Collect 5-10 spare storybooks from neighbours to start a reading basket.',
        },
        stories: [
          {
            id: 'sc-w2-1',
            teacher: { hi: 'राधिका मैडम', en: 'Radhika Ma’am' },
            district: { hi: 'चूरू (उदाहरण)', en: 'Churu (sample)' },
            story: {
              hi: 'सरपंच और पुराने छात्रों ने मिलकर 18 कहानी की किताबें दीं। अब रोज़ दोपहर पठन टोकरी खुलती है।',
              en: 'Alumni and neighbours gifted 18 storybooks. Now our reading basket opens every afternoon.',
            },
          },
          {
            id: 'sc-w2-2',
            teacher: { hi: 'आनंद सर', en: 'Anand Sir' },
            district: { hi: 'मधुबनी (उदाहरण)', en: 'Madhubani (sample)' },
            story: {
              hi: 'सिर्फ 10 किताबों की टोकरी से ही बच्चों में पढ़ने का शौक जाग गया।',
              en: 'Even one small basket of 10 books sparked daily reading curiosity.',
            },
          },
        ],
      },
      {
        weekNumber: 3,
        title: { hi: 'हफ़्ता 3: साथ मिलकर 2 पौधे लगाएं', en: 'Week 3: Plant 2 trees together' },
        action: {
          hi: 'गाँव के युवाओं व माता-पिता के साथ मिलकर स्कूल में 2 पौधे लगाएं।',
          en: 'Plant 2 saplings or tidy one courtyard corner together with local youth.',
        },
        stories: [
          {
            id: 'sc-w3-1',
            teacher: { hi: 'कल्पना (हेड मैडम)', en: 'Kalpana (HM)' },
            district: { hi: 'संबलपुर (उदाहरण)', en: 'Sambalpur (sample)' },
            story: {
              hi: 'गाँव के युवकों ने 1 घंटे में बगीचे की बाड़ ठीक कर दी। साथ बैठकर पानी पीने से रिश्ता मज़बूत हुआ।',
              en: 'Local youth fixed the garden fence in an hour. Sharing water afterward built lasting goodwill.',
            },
          },
          {
            id: 'sc-w3-2',
            teacher: { hi: 'हर्ष सर', en: 'Harsh Sir' },
            district: { hi: 'कन्नौज (उदाहरण)', en: 'Kannauj (sample)' },
            story: {
              hi: 'बच्चों के नाम के 4 पौधे लगाए—छुट्टियों में भी मोहल्ले के लोग उन्हें पानी दे जाते हैं।',
              en: 'Naming 4 saplings after kids inspired neighbours to water them over holidays too.',
            },
          },
        ],
      },
      {
        weekNumber: 4,
        title: { hi: 'हफ़्ता 4: बच्चों के हाथ से धन्यवाद कार्ड', en: 'Week 4: Kids thank-you cards' },
        action: {
          hi: 'स्कूल की मदद करने वाले गाँव के साथियों को बच्चों के बनाए धन्यवाद कार्ड दें।',
          en: 'Give student-made thank-you cards to helpful community members.',
        },
        stories: [
          {
            id: 'sc-w4-1',
            teacher: { hi: 'किरण मैडम', en: 'Kiran Ma’am' },
            district: { hi: 'अमरावती (उदाहरण)', en: 'Amravati (sample)' },
            story: {
              hi: 'बच्चों के हाथ का कार्ड पाकर गाँव के कारीगर और दुकानदार बहुत भावुक और खुश हुए।',
              en: 'Handmade thank-you cards from students delighted local artisans and shopkeepers.',
            },
          },
          {
            id: 'sc-w4-2',
            teacher: { hi: 'गौरव (हेड सर)', en: 'Gaurav (HM)' },
            district: { hi: 'हजारीबाग (उदाहरण)', en: 'Hazaribagh (sample)' },
            story: {
              hi: 'छोटे से धन्यवाद कार्यक्रम के बाद अब पूरा मोहल्ला स्कूल के हर काम में आगे आता है।',
              en: 'A small thank-you gathering turned the whole neighbourhood into active school champions.',
            },
          },
        ],
      },
    ],
    quickQuestions: {
      hi: [
        'गाँव के लोगों को पहली बार स्कूल में कैसे बुलाएं?',
        'एस.एम.सी. (SMC) मीटिंग को मज़ेदार व काम का कैसे बनाएं?',
        'बिना पैसों के गाँव से स्कूल को क्या मदद मिल सकती है?',
      ],
      en: [
        'How to invite villagers into school warmly?',
        'How to make SMC meetings lively and useful?',
        'What zero-cost help can neighbours offer?',
      ],
    },
    fallbackAnswers: {
      hi: [
        'बच्चों की कविता सुनने के लिए दादा-दादी और कारीगरों को सम्मान से बुलाएं—वे खुशी से आते हैं।',
        'SMC मीटिंग के पहले 10 मिनट बच्चों का काम दिखाएं, फिर केवल 1 छोटे काम पर सहमति बनाएं।',
        'कहानी सुनाना, पौधों की देखभाल, और पुरानी किताबें या मिट्टी-कागज़ जुटाना बिना पैसे के हो जाता है।',
      ],
      en: [
        'Invite elders and artisans as honoured guests to hear a 10-minute student poem—everyone loves cheering kids.',
        'Open SMC meetings with a 5-minute student demo, then agree on just 1 small action together.',
        'Storytelling, garden care, and sharing spare books or craft materials cost zero rupees.',
      ],
    },
  },
];

export const MOTIVATIONAL_LINES: BilingualText[] = [
  {
    hi: 'आपने एक बच्चे की मदद की—यही छोटा कदम बड़ा बदलाव लाता है।',
    en: 'You helped a child today—this small step creates big change.',
  },
  {
    hi: 'आपकी क्लास की हर छोटी कोशिश पूरे स्कूल को चमकाती है।',
    en: 'Every small effort in your classroom brightens the whole school.',
  },
  {
    hi: 'वाह! आपके प्यार और मेहनत से पढ़ाई आसान बन रही है।',
    en: 'Well done! Your patience and care make learning joyful.',
  },
  {
    hi: 'एक शिक्षक का भरोसा किसी बच्चे की पूरी ज़िंदगी बदल सकता है।',
    en: 'One teacher’s belief can change a child’s entire world.',
  },
  {
    hi: 'शाबाश! आपका यह काम दूसरे शिक्षकों और हेड सर को भी रास्ता दिखाएगा।',
    en: 'Bravo! Your step today will inspire fellow teachers and HMs too.',
  },
  {
    hi: 'साथ मिलकर हम हर मुश्किल काम को आसान बना सकते हैं।',
    en: 'Together we can make every tough school challenge simpler.',
  },
  {
    hi: 'रोज़ के छोटे कदम ही सबसे पक्का बदलाव लाते हैं।',
    en: 'Steady small steps bring the deepest lasting change.',
  },
  {
    hi: 'बच्चों की मुस्कान आपकी सबसे बड़ी जीत है—आगे बढ़ते रहें!',
    en: 'Your students’ smiles are your greatest win—keep going!',
  },
  {
    hi: 'शानदार! आपने दिखा दिया कि बिना बड़े खर्च के भी काम बनता है।',
    en: 'Wonderful! You proved low-cost, practical ideas really work.',
  },
];

export interface LeaderboardEntry {
  id: string;
  name: BilingualText;
  school: BilingualText;
  points: number;
  streak: number;
  isSample: true;
}

export const LEADERBOARD_SAMPLE: Record<'school' | 'block' | 'district', LeaderboardEntry[]> = {
  school: [
    {
      id: 's1',
      name: { hi: 'सुनीता शर्मा (उदाहरण)', en: 'Sunita Sharma (sample)' },
      school: { hi: 'प्रा. वि. रामपुर', en: 'PS Rampur' },
      points: 240,
      streak: 4,
      isSample: true,
    },
    {
      id: 's2',
      name: { hi: 'राकेश वर्मा (उदाहरण)', en: 'Rakesh Verma (sample)' },
      school: { hi: 'प्रा. वि. रामपुर', en: 'PS Rampur' },
      points: 190,
      streak: 3,
      isSample: true,
    },
    {
      id: 's3',
      name: { hi: 'मीना कुमारी (उदाहरण)', en: 'Meena Kumari (sample)' },
      school: { hi: 'प्रा. वि. रामपुर', en: 'PS Rampur' },
      points: 160,
      streak: 3,
      isSample: true,
    },
    {
      id: 's4',
      name: { hi: 'अमित तिवारी (उदाहरण)', en: 'Amit Tiwari (sample)' },
      school: { hi: 'प्रा. वि. रामपुर', en: 'PS Rampur' },
      points: 110,
      streak: 2,
      isSample: true,
    },
    {
      id: 's5',
      name: { hi: 'पूजा यादव (उदाहरण)', en: 'Pooja Yadav (sample)' },
      school: { hi: 'प्रा. वि. रामपुर', en: 'PS Rampur' },
      points: 75,
      streak: 1,
      isSample: true,
    },
  ],
  block: [
    {
      id: 'b1',
      name: { hi: 'कविता देवी (हेड मैडम · उदाहरण)', en: 'Kavita Devi (HM · sample)' },
      school: { hi: 'उ. प्रा. वि. बेला', en: 'UPS Bela' },
      points: 340,
      streak: 6,
      isSample: true,
    },
    {
      id: 'b2',
      name: { hi: 'सुनीता शर्मा (उदाहरण)', en: 'Sunita Sharma (sample)' },
      school: { hi: 'प्रा. वि. रामपुर', en: 'PS Rampur' },
      points: 240,
      streak: 4,
      isSample: true,
    },
    {
      id: 'b3',
      name: { hi: 'मनोज सिंह (उदाहरण)', en: 'Manoj Singh (sample)' },
      school: { hi: 'प्रा. वि. चंदनपुर', en: 'PS Chandanpur' },
      points: 210,
      streak: 4,
      isSample: true,
    },
    {
      id: 'b4',
      name: { hi: 'रेखा पटेल (उदाहरण)', en: 'Rekha Patel (sample)' },
      school: { hi: 'प्रा. वि. नौरंगा', en: 'PS Nauranga' },
      points: 175,
      streak: 3,
      isSample: true,
    },
    {
      id: 'b5',
      name: { hi: 'दीपक गुप्ता (उदाहरण)', en: 'Deepak Gupta (sample)' },
      school: { hi: 'प्रा. वि. सुल्तानपुर', en: 'PS Sultanpur' },
      points: 120,
      streak: 2,
      isSample: true,
    },
  ],
  district: [
    {
      id: 'd1',
      name: { hi: 'सरिता मीणा (हेड मैडम · उदाहरण)', en: 'Sarita Meena (HM · sample)' },
      school: { hi: 'राजकीय वि. कोटला', en: 'Govt School Kotla' },
      points: 460,
      streak: 8,
      isSample: true,
    },
    {
      id: 'd2',
      name: { hi: 'अशोक कुमार (उदाहरण)', en: 'Ashok Kumar (sample)' },
      school: { hi: 'प्रा. वि. हरपुर', en: 'PS Harpur' },
      points: 390,
      streak: 7,
      isSample: true,
    },
    {
      id: 'd3',
      name: { hi: 'कविता देवी (उदाहरण)', en: 'Kavita Devi (sample)' },
      school: { hi: 'उ. प्रा. वि. बेला', en: 'UPS Bela' },
      points: 340,
      streak: 6,
      isSample: true,
    },
    {
      id: 'd4',
      name: { hi: 'प्रमोद जोशी (उदाहरण)', en: 'Pramod Joshi (sample)' },
      school: { hi: 'प्रा. वि. सराय', en: 'PS Sarai' },
      points: 260,
      streak: 5,
      isSample: true,
    },
    {
      id: 'd5',
      name: { hi: 'नीलम राय (उदाहरण)', en: 'Neelam Rai (sample)' },
      school: { hi: 'प्रा. वि. सोनपुर', en: 'PS Sonpur' },
      points: 195,
      streak: 3,
      isSample: true,
    },
  ],
};

export interface FeedPost {
  id: string;
  author: BilingualText;
  district: BilingualText;
  themeId: string;
  themeName: BilingualText;
  text: BilingualText;
  claps: number;
  kind: 'story' | 'draft' | 'solution';
  isUserPost?: boolean;
  timestampLabel: BilingualText;
}

export const COMMUNITY_FEED_SAMPLE: FeedPost[] = [
  {
    id: 'cf-1',
    author: { hi: 'सुनीता मैडम (उदाहरण)', en: 'Sunita Ma’am (sample)' },
    district: { hi: 'सीतापुर', en: 'Sitapur' },
    themeId: 'learning-levels',
    themeName: { hi: 'कोई बच्चा पीछे न छूटे', en: 'Different learning levels' },
    text: {
      hi: 'सीतापुर में सुनीता मैडम ने 4 वाक्य कार्ड से 3 दोस्त-समूह बनाए और 3 हफ़्तों में बच्चों की पढ़ाई तेज़ कर दी।',
      en: 'Teacher Sunita in Sitapur solved reading-level gaps by forming 3 buddy groups using 4 sentence cards.',
    },
    claps: 24,
    kind: 'story',
    timestampLabel: { hi: 'उदाहरण कहानी', en: 'sample story' },
  },
  {
    id: 'cf-2',
    author: { hi: 'पूजा मैडम (उदाहरण)', en: 'Pooja Ma’am (sample)' },
    district: { hi: 'इंदौर', en: 'Indore' },
    themeId: 'student-interest',
    themeName: { hi: 'बच्चों का मन लगे', en: 'Student engagement' },
    text: {
      hi: 'इंदौर में पूजा मैडम ने रोज़ सुबह 5 मिनट के ताली-गणित खेल से चुप बैठने वाले बच्चों को भी क्लास में जोड़ा।',
      en: 'Teacher Pooja in Indore solved quiet backbencher participation by starting class with a 5-min number clap game.',
    },
    claps: 19,
    kind: 'story',
    timestampLabel: { hi: 'उदाहरण कहानी', en: 'sample story' },
  },
  {
    id: 'cf-3',
    author: { hi: 'मनीषा हेड मैडम (उदाहरण)', en: 'Manisha HM (sample)' },
    district: { hi: 'रायबरेली', en: 'Rae Bareli' },
    themeId: 'dbt-benefits',
    themeName: { hi: 'DBT पैसा समय पर मिले', en: 'DBT tracking' },
    text: {
      hi: 'रायबरेली में मनीषा हेड मैडम ने स्कूल में 1 घंटे का मदद डेस्क लगाकर 6 बच्चों के अटके DBT खाते चालू कराए।',
      en: 'HM Manisha in Rae Bareli resolved 6 pending DBT accounts by running a 1-hour parent passbook desk.',
    },
    claps: 31,
    kind: 'story',
    timestampLabel: { hi: 'उदाहरण कहानी', en: 'sample story' },
  },
  {
    id: 'cf-4',
    author: { hi: 'अशोक सर (उदाहरण)', en: 'Ashok Sir (sample)' },
    district: { hi: 'वाराणसी', en: 'Varanasi' },
    themeId: 'tech-effectively',
    themeName: { hi: 'फोन से आसान पढ़ाई', en: 'Using phone/TV well' },
    text: {
      hi: 'वाराणसी में अशोक सर ने ऑफ़लाइन वीडियो को बीच में 2 बार रोककर सवाल पूछे, जिससे बच्चे ध्यान से सोचने लगे।',
      en: 'Teacher Ashok in Varanasi improved video lessons by pausing offline clips twice to ask "why?".',
    },
    claps: 15,
    kind: 'story',
    timestampLabel: { hi: 'उदाहरण कहानी', en: 'sample story' },
  },
];

export interface BadgeDef {
  id: string;
  icon: string;
  title: BilingualText;
  desc: BilingualText;
}

export const BADGES_DATA: BadgeDef[] = [
  {
    id: 'first-step',
    icon: '🌱',
    title: { hi: 'पहला कदम', en: 'First Step' },
    desc: { hi: 'पहला हफ़्ता पूरा करें', en: 'Complete your first week' },
  },
  {
    id: 'streak-4',
    icon: '🌟',
    title: { hi: '4 लेवल पूरे', en: '4 Levels Done' },
    desc: { hi: 'कोई भी 4 लेवल पूरे करें', en: 'Complete any 4 levels' },
  },
  {
    id: 'voice-sharer',
    icon: '🎤',
    title: { hi: 'आवाज़ साथी', en: 'Voice Sharer' },
    desc: { hi: 'बोलकर अपनी बात साझा करें', en: 'Share a voice note or solution' },
  },
  {
    id: 'district-leader',
    icon: '🏅',
    title: { hi: 'ज़िला स्टार', en: 'District Leader' },
    desc: { hi: '200+ अंक हासिल करें', en: 'Reach 200+ community points' },
  },
  {
    id: 'problem-solver',
    icon: '🎯',
    title: { hi: 'पक्के साथी', en: 'Problem Solver' },
    desc: { hi: 'किसी एक प्लान के सभी 4 लेवल पूरे करें', en: 'Complete all 4 levels of any plan' },
  },
];

export interface LeagueDef {
  id: 'bronze' | 'silver' | 'gold' | 'diamond';
  name: BilingualText;
  minPoints: number;
  nextPoints: number;
  color: string;
}

export const LEAGUES: LeagueDef[] = [
  { id: 'bronze', name: { hi: 'कांस्य स्तर', en: 'Bronze League' }, minPoints: 0, nextPoints: 100, color: '#B45309' },
  { id: 'silver', name: { hi: 'रजत स्तर', en: 'Silver League' }, minPoints: 100, nextPoints: 200, color: '#64748B' },
  { id: 'gold', name: { hi: 'स्वर्ण स्तर', en: 'Gold League' }, minPoints: 200, nextPoints: 350, color: '#D97706' },
  { id: 'diamond', name: { hi: 'हीरा स्तर', en: 'Diamond League' }, minPoints: 350, nextPoints: 500, color: '#7C3AED' },
];
