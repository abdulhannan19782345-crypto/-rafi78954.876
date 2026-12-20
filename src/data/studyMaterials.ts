import type {
  ClassLevel,
  GrammarTopic,
  MathFormula,
  PracticeQuestion,
  VocabCard,
  WritingGuide,
} from '../types/academy';

export const MATH_FORMULAS: Record<ClassLevel, MathFormula[]> = {
  5: [
    {
      id: 'c5-f-1',
      titleBn: 'ভাজ্য, ভাজক ও ভাগশেষের সম্পর্ক',
      expression: 'ভাজ্য = (ভাজক × ভাগফল) + ভাগশেষ',
      usageNoteBn: 'ভাগের উত্তর সঠিক হয়েছে কিনা যাচাই করতে বা অজানা ভাজ্য বের করতে ব্যবহৃত হয়।',
      workedExample: {
        problemBn: 'কোনো সংখ্যাকে ১২ দিয়ে ভাগ করলে ভাগফল ৮ ও ভাগশেষ ৫ হয়। সংখ্যাটি কত?',
        stepsBn: [
          'সূত্র লিখি: ভাজ্য = (ভাজক × ভাগফল) + ভাগশেষ',
          'মান বসাই: (১২ × ৮) + ৫ = ৯৬ + ৫',
          'যোগফল নির্ণয় করি: ১০১',
        ],
        answerBn: '১০১',
      },
    },
    {
      id: 'c5-f-2',
      titleBn: 'গড় নির্ণয়ের সূত্র',
      expression: 'গড় = রাশিগুলোর যোগফল ÷ রাশিগুলোর সংখ্যা',
      usageNoteBn: 'একাধিক নম্বর, বয়স বা পরিমাপের সমমান বের করতে এই সূত্র ব্যবহার করা হয়।',
      workedExample: {
        problemBn: 'চারটি বিষয়ে প্রাপ্ত নম্বর ৭২, ৮০, ৮৪ এবং ৮৮ হলে গড় নম্বর কত?',
        stepsBn: [
          'যোগফল = ৭২ + ৮০ + ৮৪ + ৮৮ = ৩২৪',
          'রাশির সংখ্যা = ৪',
          'গড় = ৩২৪ ÷ ৪ = ৮১',
        ],
        answerBn: '৮১',
      },
    },
  ],
  6: [
    {
      id: 'c6-f-1',
      titleBn: 'অনুপাত থেকে শতকরা রূপান্তর',
      expression: 'শতকরা (%) = (অংশ ÷ মোট ভাগ) × ১০০%',
      usageNoteBn: 'মোট পরিমাণের মধ্যে কোনো নির্দিষ্ট অংশ শতকরা কত ভাগ তা বের করতে ব্যবহৃত হয়।',
      workedExample: {
        problemBn: 'একটি শ্রেণিতে ছেলে ও মেয়ের অনুপাত ৩ : ২ হলে শতকরা কত জন ছেলে?',
        stepsBn: [
          'মোট ভাগ = ৩ + ২ = ৫',
          'ছেলের অংশ = ৩ ÷ ৫',
          'শতকরা হার = (৩ ÷ ৫) × ১০০% = ৬০%',
        ],
        answerBn: '৬০%',
      },
    },
    {
      id: 'c6-f-2',
      titleBn: 'আয়তক্ষেত্রের পরিসীমা ও ক্ষেত্রফল',
      expression: 'পরিসীমা = ২(দৈর্ঘ্য + প্রস্থ),  ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ',
      usageNoteBn: 'মাঠ, কক্ষ বা কাগজের চারপাশের দূরত্ব ও ভেতরের জায়গা হিসাব করতে ব্যবহৃত হয়।',
      workedExample: {
        problemBn: 'একটি টেবিলের দৈর্ঘ্য ১২ সে.মি. এবং প্রস্থ ৭ সে.মি.। ক্ষেত্রফল ও পরিসীমা কত?',
        stepsBn: [
          'ক্ষেত্রফল = ১২ × ৭ = ৮৪ বর্গ সে.মি.',
          'পরিসীমা = ২ × (১২ + ৭) = ২ × ১৯ = ৩৮ সে.মি.',
        ],
        answerBn: 'ক্ষেত্রফল ৮৪ বর্গ সে.মি., পরিসীমা ৩৮ সে.মি.',
      },
    },
  ],
  7: [
    {
      id: 'c7-f-1',
      titleBn: 'বর্গের মূল বীজগাণিতিক সূত্র',
      expression: '(a + b)² = a² + 2ab + b²  |  (a − b)² = a² − 2ab + b²',
      usageNoteBn: 'দুইটি পদের যোগফল বা বিয়োগফলের বর্গ নির্ণয় এবং দ্রুত গুণফল বের করতে ব্যবহৃত হয়।',
      workedExample: {
        problemBn: 'সূত্রের সাহায্যে (2x + 3)² এর মান নির্ণয় করো।',
        stepsBn: [
          'এখানে a = 2x এবং b = 3',
          '(2x)² + 2(2x)(3) + (3)²',
          '= 4x² + 12x + 9',
        ],
        answerBn: '4x² + 12x + 9',
      },
    },
    {
      id: 'c7-f-2',
      titleBn: 'বর্গের অন্তর সূত্র',
      expression: 'a² − b² = (a + b)(a − b)',
      usageNoteBn: 'উৎপাদকে বিশ্লেষণ ও মান নির্ণয়ের অঙ্কে এটি অত্যন্ত কার্যকর একটি সূত্র।',
      workedExample: {
        problemBn: '49x² − 16 কে উৎপাদকে বিশ্লেষণ করো।',
        stepsBn: [
          'রাশিটিকে বর্গের অন্তর আকারে লিখি: (7x)² − (4)²',
          'সূত্র প্রয়োগ করি: (7x + 4)(7x − 4)',
        ],
        answerBn: '(7x + 4)(7x − 4)',
      },
    },
  ],
  8: [
    {
      id: 'c8-f-1',
      titleBn: 'সরল ও চক্রবৃদ্ধি মুনাফার সূত্র',
      expression: 'I = Pnr  |  C = P(1 + r)ⁿ',
      usageNoteBn: 'আসল (P), সময় (n বছর) ও মুনাফার হার (r) জানা থাকলে মোট মুনাফা ও সবৃদ্ধিমূল বের করা যায়।',
      workedExample: {
        problemBn: 'বার্ষিক ১০% হারে ৫,০০০ টাকার ২ বছরের সরল মুনাফা কত?',
        stepsBn: [
          'P = ৫০০০, n = ২, r = ১০/১০০ = ০.১',
          'I = Pnr = ৫০০০ × ২ × ০.১ = ১,০০০ টাকা',
        ],
        answerBn: '১,০০০ টাকা',
      },
    },
    {
      id: 'c8-f-2',
      titleBn: 'পিথাগোরাসের উপপাদ্য',
      expression: '(অতিভুজ)² = (লম্ব)² + (ভূমি)²  (c² = a² + b²)',
      usageNoteBn: 'সমকোণী ত্রিভুজের যেকোনো দুইটি বাহু জানা থাকলে তৃতীয় বাহুর দৈর্ঘ্য নির্ণয় করা যায়।',
      workedExample: {
        problemBn: 'একটি সমকোণী ত্রিভুজের লম্ব ৬ সে.মি. ও ভূমি ৮ সে.মি. হলে অতিভুজ কত?',
        stepsBn: [
          'c² = 6² + 8² = 36 + 64 = 100',
          'c = √100 = 10 সে.মি.',
        ],
        answerBn: '১০ সে.মি.',
      },
    },
  ],
};

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'c5-g-1',
    classLevel: 5,
    titleEn: 'Present Simple Tense',
    titleBn: 'সাধারণ বর্তমান কাল (দৈনন্দিন কাজ)',
    ruleSummaryBn:
      'প্রতিদিনের অভ্যাস বা চিরন্তন সত্য বোঝাতে Present Simple ব্যবহৃত হয়। কর্তা he, she, it বা একবচন নাম হলে verb-এর শেষে s বা es যুক্ত হয়।',
    structureFormula: 'Subject + Verb (s/es) + Object',
    examples: [
      { en: 'Rafi wakes up at 6 a.m. every day.', bn: 'রাফি প্রতিদিন সকাল ৬টায় ঘুম থেকে ওঠে।' },
      { en: 'We play football in the afternoon.', bn: 'আমরা বিকেলে ফুটবল খেলি।' },
    ],
  },
  {
    id: 'c5-g-2',
    classLevel: 5,
    titleEn: 'WH-Questions',
    titleBn: 'WH-প্রশ্ন তৈরি করার নিয়ম',
    ruleSummaryBn:
      'তথ্য জানতে বাক্যের শুরুতে What, Who, Where, When, Why বা How বসিয়ে তারপরে সাহায্যকারী ক্রিয়া (do/does/is/are) ব্যবহার করা হয়।',
    structureFormula: 'WH-word + Auxiliary Verb + Subject + Main Verb?',
    examples: [
      { en: 'Where do you live?', bn: 'তুমি কোথায় থাকো?' },
      { en: 'When does the school start?', bn: 'বিদ্যালয় কখন শুরু হয়?' },
    ],
  },
  {
    id: 'c6-g-1',
    classLevel: 6,
    titleEn: 'Articles (A, An, The)',
    titleBn: 'Article বা পদাশ্রিত নির্দেশকের ব্যবহার',
    ruleSummaryBn:
      'অনির্দিষ্ট একবচন শব্দের আগে consonant ধ্বনি থাকলে A এবং vowel ধ্বনি (a, e, i, o, u) থাকলে An বসে। নির্দিষ্ট ব্যক্তি, বস্তু বা পরিচিত নামের আগে The বসে।',
    structureFormula: 'A + consonant sound | An + vowel sound | The + specific noun',
    examples: [
      { en: 'She is an honest student.', bn: 'সে একজন সৎ শিক্ষার্থী।' },
      { en: 'The Padma is a mighty river.', bn: 'পদ্মা একটি বড় নদী।' },
    ],
  },
  {
    id: 'c6-g-2',
    classLevel: 6,
    titleEn: 'Present Continuous Tense',
    titleBn: 'ঘটমান বর্তমান কাল',
    ruleSummaryBn:
      'এই মুহূর্তে কোনো কাজ চলছে বোঝাতে Present Continuous ব্যবহার করা হয়। Subject অনুযায়ী am, is বা are বসে এবং মূল verb-এর সাথে ing যুক্ত হয়।',
    structureFormula: 'Subject + am/is/are + Verb-ing + Object',
    examples: [
      { en: 'I am solving a math problem now.', bn: 'আমি এখন একটি গণিত সমস্যা সমাধান করছি।' },
      { en: 'They are reading in the library.', bn: 'তারা গ্রন্থাগারে পড়ছে।' },
    ],
  },
  {
    id: 'c7-g-1',
    classLevel: 7,
    titleEn: 'Subject-Verb Agreement',
    titleBn: 'কর্তা ও ক্রিয়ার সঠিক সামঞ্জস্য',
    ruleSummaryBn:
      'বাক্যের Subject একবচন হলে Verb একবচন হয়, আর বহুবচন হলে Verb বহুবচন হয়। Every, Each, Neither-এর পরে সাধারণত একবচন Verb ব্যবহৃত হয়।',
    structureFormula: 'Singular Subject + Singular Verb | Plural Subject + Plural Verb',
    examples: [
      { en: 'Each of the students has a notebook.', bn: 'প্রত্যেক শিক্ষার্থীর একটি খাতা আছে।' },
      { en: 'The players are practicing on the field.', bn: 'খেলোয়াড়রা মাঠে অনুশীলন করছে।' },
    ],
  },
  {
    id: 'c7-g-2',
    classLevel: 7,
    titleEn: 'Active to Passive Voice',
    titleBn: 'বাচ্য পরিবর্তন (Active থেকে Passive)',
    ruleSummaryBn:
      'Passive বাক্যে কাজটি যে বস্তু বা ব্যক্তির ওপর করা হয় তা সামনে চলে আসে, এরপর Tense অনুযায়ী be-verb এবং মূল verb-এর Past Participle (V3) বসে।',
    structureFormula: 'Object + be-verb (am/is/are/was/were) + V3 + by + Subject',
    examples: [
      { en: 'English is spoken all over the world.', bn: 'সারা বিশ্বে ইংরেজি বলা হয়।' },
      { en: 'The letter was written by Mina.', bn: 'চিঠিটি মিনা কর্তৃক লেখা হয়েছিল।' },
    ],
  },
  {
    id: 'c8-g-1',
    classLevel: 8,
    titleEn: 'Narration (Direct to Indirect)',
    titleBn: 'উক্তি পরিবর্তন (Assertive Sentence)',
    ruleSummaryBn:
      'Reporting verb Past tense-এ থাকলে Indirect করার সময় Present tense পরিবর্তিত হয়ে Past tense হয় এবং ‘said to’ পরিবর্তিত হয়ে ‘told’ বসে।',
    structureFormula: 'Subject + told + Object + that + Clause (shifted tense)',
    examples: [
      {
        en: 'He told me that he was preparing for the exam.',
        bn: 'সে আমাকে বলল যে সে পরীক্ষার প্রস্তুতি নিচ্ছিল।',
      },
      {
        en: 'The teacher said that honesty is the best policy.',
        bn: 'শিক্ষক বললেন যে সততাই সর্বোৎকৃষ্ট পন্থা।',
      },
    ],
  },
  {
    id: 'c8-g-2',
    classLevel: 8,
    titleEn: 'First & Second Conditionals',
    titleBn: 'শর্তমূলক বাক্য (Conditionals)',
    ruleSummaryBn:
      'ভবিষ্যতে বাস্তবায়নযোগ্য শর্তের জন্য First Conditional এবং কাল্পনিক অবস্থার জন্য Second Conditional ব্যবহৃত হয়।',
    structureFormula: 'If + V1, Sub + will + V1  |  If + V2, Sub + would + V1',
    examples: [
      {
        en: 'If you practice daily, you will improve quickly.',
        bn: 'তুমি প্রতিদিন অনুশীলন করলে দ্রুত উন্নতি করবে।',
      },
      {
        en: 'If I had more time, I would learn coding.',
        bn: 'আমার আরও সময় থাকলে আমি কোডিং শিখতাম।',
      },
    ],
  },
];

export const VOCAB_CARDS: VocabCard[] = [
  {
    id: 'c5-v-1',
    classLevel: 5,
    word: 'Punctual',
    phonetic: '/ˈpʌŋktʃuəl/',
    partOfSpeech: 'Adjective',
    meaningBn: 'সময়নিষ্ঠ',
    synonym: 'On time',
    exampleSentence: 'A punctual student always arrives before the bell rings.',
  },
  {
    id: 'c5-v-2',
    classLevel: 5,
    word: 'Healthy',
    phonetic: '/ˈhelθi/',
    partOfSpeech: 'Adjective',
    meaningBn: 'স্বাস্থ্যকর / সুস্থ',
    synonym: 'Fit',
    exampleSentence: 'Fresh fruits and vegetables keep us healthy and active.',
  },
  {
    id: 'c6-v-1',
    classLevel: 6,
    word: 'Polite',
    phonetic: '/pəˈlaɪt/',
    partOfSpeech: 'Adjective',
    meaningBn: 'ভদ্র / বিনয়ী',
    synonym: 'Courteous',
    exampleSentence: 'Using "please" and "thank you" shows polite behavior.',
  },
  {
    id: 'c6-v-2',
    classLevel: 6,
    word: 'Curious',
    phonetic: '/ˈkjʊəriəs/',
    partOfSpeech: 'Adjective',
    meaningBn: 'কৌতূহলী / জানতে আগ্রহী',
    synonym: 'Inquisitive',
    exampleSentence: 'Curious learners ask thoughtful questions in class.',
  },
  {
    id: 'c7-v-1',
    classLevel: 7,
    word: 'Diligent',
    phonetic: '/ˈdɪlɪdʒənt/',
    partOfSpeech: 'Adjective',
    meaningBn: 'পরিশ্রমী ও মনোযোগী',
    synonym: 'Hardworking',
    exampleSentence: 'Diligent practice helped her master English grammar.',
  },
  {
    id: 'c7-v-2',
    classLevel: 7,
    word: 'Appreciate',
    phonetic: '/əˈpriːʃieɪt/',
    partOfSpeech: 'Verb',
    meaningBn: 'প্রশংসা করা / মূল্যায়ন করা',
    synonym: 'Value',
    exampleSentence: 'We should appreciate our parents and teachers.',
  },
  {
    id: 'c8-v-1',
    classLevel: 8,
    word: 'Perseverance',
    phonetic: '/ˌpɜːsɪˈvɪərəns/',
    partOfSpeech: 'Noun',
    meaningBn: 'অধ্যবসায় / নিরলস চেষ্টা',
    synonym: 'Determination',
    exampleSentence: 'Success in mathematics comes from steady perseverance.',
  },
  {
    id: 'c8-v-2',
    classLevel: 8,
    word: 'Significant',
    phonetic: '/sɪɡˈnɪfɪkənt/',
    partOfSpeech: 'Adjective',
    meaningBn: 'তাৎপর্যপূর্ণ / গুরুত্বপূর্ণ',
    synonym: 'Important',
    exampleSentence: 'Reading daily makes a significant difference in vocabulary.',
  },
];

export const WRITING_GUIDES: WritingGuide[] = [
  {
    id: 'c5-w-1',
    classLevel: 5,
    typeBn: 'Paragraph লিখন',
    topicEn: 'My Favorite Hobby',
    outlineStepsBn: [
      '১. সূচনা: তোমার প্রিয় শখ কী এবং কেন এটি তোমার ভালো লাগে।',
      '২. বিবরণ: সপ্তাহে কখন ও কীভাবে তুমি এই কাজটি করো।',
      '৩. উপকারিতা: এই শখটি কীভাবে তোমাকে নতুন কিছু শিখতে সাহায্য করে।',
      '৪. উপসংহার: ভবিষ্যতে শখটি নিয়ে তোমার পরিকল্পনা।',
    ],
    sampleOpening:
      'Gardening is my favorite hobby because it brings me close to nature and refreshes my mind.',
  },
  {
    id: 'c6-w-1',
    classLevel: 6,
    typeBn: 'Informal Letter লিখন',
    topicEn: 'A Letter to Your Friend About Your Study Routine',
    outlineStepsBn: [
      '১. তারিখ ও ঠিকানা: ডান কোণে বা বাম মার্জিন ঘেঁষে স্পষ্টভাবে লেখো।',
      '২. শুভেচ্ছা: Dear [Friend’s Name], দিয়ে কুশল বিনিময় শুরু করো।',
      '৩. মূল বক্তব্য: সকাল ও বিকেলের পড়ার সময় এবং Pomodoro কৌশল বর্ণনা করো।',
      '৪. সমাপ্তি: Your loving friend, লিখে নিজের নাম দাও।',
    ],
    sampleOpening:
      'I hope you are doing well. Today I am writing to share my new daily study routine for math and English.',
  },
  {
    id: 'c7-w-1',
    classLevel: 7,
    typeBn: 'Formal Application লিখন',
    topicEn: 'Application for Permission to Join a Study Club',
    outlineStepsBn: [
      '১. তারিখ ও প্রাপক: The Headmaster এবং বিদ্যালয়ের নাম ও ঠিকানা।',
      '২. বিষয় (Subject): সংক্ষিপ্ত ও সুনির্দিষ্ট একটি লাইনে আবেদনের উদ্দেশ্য।',
      '৩. মূল অংশ: ভদ্র ভাষায় পড়াশোনার উন্নতির জন্য ক্লাবের প্রয়োজনীয়তা লেখো।',
      '৪. বিদায় সম্ভাষণ: Yours obediently, নাম, শ্রেণি ও রোল নম্বর।',
    ],
    sampleOpening:
      'With due respect, I would like to inform you that I am a regular student of Class 7 and eager to join the English & Math Club.',
  },
  {
    id: 'c8-w-1',
    classLevel: 8,
    typeBn: 'Composition লিখন',
    topicEn: 'The Importance of Time Management for Students',
    outlineStepsBn: [
      '১. Introduction: সময়ের মূল্য এবং শিক্ষার্থীদের জীবনে এর গুরুত্ব তুলে ধরো।',
      '২. Body Paragraph 1: রুটিন তৈরি ও অগ্রাধিকার নির্ধারণের কৌশল আলোচনা করো।',
      '৩. Body Paragraph 2: সময়ের অপচয় এড়াতে ফোকাস সেশন ও বিরতির ভূমিকা লেখো।',
      '৪. Conclusion: সুশৃঙ্খল জীবন গঠনে সংক্ষিপ্ত ও শক্তিশালী উপসংহার টানো।',
    ],
    sampleOpening:
      'Time is the most valuable resource in a student’s life, and wise time management turns daily effort into lasting achievement.',
  },
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'c5-mq-1',
    classLevel: 5,
    subject: 'math',
    questionText: '১৪, ১৮ এবং ২২ এর গড় কত?',
    options: ['১৬', '১৮', '২০', '১৯'],
    correctIndex: 1,
    explanationBn: 'যোগফল = ১৪ + ১৮ + ২২ = ৫৪। গড় = ৫৪ ÷ ৩ = ১৮।',
  },
  {
    id: 'c5-mq-2',
    classLevel: 5,
    subject: 'math',
    questionText: 'কোনো সংখ্যাকে ৯ দিয়ে ভাগ করলে ভাগফল ৬ ও ভাগশেষ ৪ হয়। সংখ্যাটি কত?',
    options: ['৫৪', '৫৬', '৫৮', '৬০'],
    correctIndex: 2,
    explanationBn: 'ভাজ্য = (৯ × ৬) + ৪ = ৫৪ + ৪ = ৫৮।',
  },
  {
    id: 'c5-eq-1',
    classLevel: 5,
    subject: 'english',
    questionText: 'Choose the correct sentence in Present Simple Tense:',
    options: [
      'She go to school early.',
      'She goes to school early.',
      'She going to school early.',
      'She gone to school early.',
    ],
    correctIndex: 1,
    explanationBn: 'Third-person singular subject (She)-এর পরে verb-এর সাথে es যুক্ত হয়ে goes হয়।',
  },
  {
    id: 'c5-eq-2',
    classLevel: 5,
    subject: 'english',
    questionText: 'Which WH-word asks about a place?',
    options: ['When', 'Why', 'Where', 'Who'],
    correctIndex: 2,
    explanationBn: 'স্থান বা জায়গা সম্পর্কে জানতে “Where” ব্যবহার করা হয়।',
  },
  {
    id: 'c6-mq-1',
    classLevel: 6,
    subject: 'math',
    questionText: '৩ : ৫ অনুপাতটিকে শতকরায় প্রকাশ করলে কত হবে?',
    options: ['৩০%', '৫০%', '৬০%', '৭৫%'],
    correctIndex: 2,
    explanationBn: '(৩ ÷ ৫) × ১০০% = ০.৬ × ১০০% = ৬০%।',
  },
  {
    id: 'c6-mq-2',
    classLevel: 6,
    subject: 'math',
    questionText: '2x + 5 = 17 হলে x এর মান কত?',
    options: ['5', '6', '7', '11'],
    correctIndex: 1,
    explanationBn: '2x = 17 − 5 = 12, তাই x = 12 ÷ 2 = 6।',
  },
  {
    id: 'c6-eq-1',
    classLevel: 6,
    subject: 'english',
    questionText: 'Fill in the blank: He is ___ honest man.',
    options: ['a', 'an', 'the', 'no article'],
    correctIndex: 1,
    explanationBn: '“honest” শব্দে ‘h’ অনুচ্চারিত থাকে এবং vowel ধ্বনি ‘o’ দিয়ে উচ্চারণ শুরু হয়, তাই “an” বসে।',
  },
  {
    id: 'c6-eq-2',
    classLevel: 6,
    subject: 'english',
    questionText: 'Choose the Present Continuous sentence:',
    options: [
      'They play chess daily.',
      'They played chess yesterday.',
      'They are playing chess now.',
      'They will play chess tomorrow.',
    ],
    correctIndex: 2,
    explanationBn: 'বর্তমানে চলমান কাজ বোঝাতে are + playing ব্যবহৃত হয়েছে।',
  },
  {
    id: 'c7-mq-1',
    classLevel: 7,
    subject: 'math',
    questionText: 'a = 4 এবং b = 2 হলে (a + b)² এর মান কত?',
    options: ['20', '24', '36', '16'],
    correctIndex: 2,
    explanationBn: '(a + b)² = (4 + 2)² = 6² = 36।',
  },
  {
    id: 'c7-mq-2',
    classLevel: 7,
    subject: 'math',
    questionText: 'x² − 25 এর সঠিক উৎপাদকে বিশ্লেষণ কোনটি?',
    options: ['(x − 5)²', '(x + 5)(x − 5)', '(x + 25)(x − 1)', '(x + 5)²'],
    correctIndex: 1,
    explanationBn: 'a² − b² = (a + b)(a − b) সূত্র অনুযায়ী x² − 5² = (x + 5)(x − 5)।',
  },
  {
    id: 'c7-eq-1',
    classLevel: 7,
    subject: 'english',
    questionText: 'Choose the grammatically correct sentence:',
    options: [
      'Each of the boys have a pen.',
      'Each of the boys has a pen.',
      'Each of the boy have a pen.',
      'Each of the boys having a pen.',
    ],
    correctIndex: 1,
    explanationBn: '“Each of + plural noun” এর পরে সর্বদা singular verb “has” ব্যবহৃত হয়।',
  },
  {
    id: 'c7-eq-2',
    classLevel: 7,
    subject: 'english',
    questionText: 'Passive form of "Rina reads a book":',
    options: [
      'A book was read by Rina.',
      'A book is reading by Rina.',
      'A book is read by Rina.',
      'A book has read by Rina.',
    ],
    correctIndex: 2,
    explanationBn: 'Present Simple বাক্যের Passive গঠন হলো: Object + is + V3 + by + Subject।',
  },
  {
    id: 'c8-mq-1',
    classLevel: 8,
    subject: 'math',
    questionText: 'একটি সমকোণী ত্রিভুজের লম্ব ৯ সে.মি. ও ভূমি ১২ সে.মি. হলে অতিভুজ কত?',
    options: ['১৪ সে.মি.', '১৫ সে.মি.', '১৭ সে.মি.', '২১ সে.মি.'],
    correctIndex: 1,
    explanationBn: 'পিথাগোরাসের সূত্র: √(9² + 12²) = √(81 + 144) = √225 = 15 সে.মি.।',
  },
  {
    id: 'c8-mq-2',
    classLevel: 8,
    subject: 'math',
    questionText: 'বার্ষিক ৮% হারে ৫,০০০ টাকার ৩ বছরের সরল মুনাফা কত?',
    options: ['১,০০০ টাকা', '১,২০০ টাকা', '১,৫০০ টাকা', '৯০০ টাকা'],
    correctIndex: 1,
    explanationBn: 'I = Pnr = ৫০০০ × ৩ × (৮/১০০) = ১,২০০ টাকা।',
  },
  {
    id: 'c8-eq-1',
    classLevel: 8,
    subject: 'english',
    questionText: 'Indirect speech of: He said, "I am busy."',
    options: [
      'He said that I am busy.',
      'He said that he is busy.',
      'He said that he was busy.',
      'He told that he was busy.',
    ],
    correctIndex: 2,
    explanationBn: 'Reporting verb Past tense (“said”) থাকায় “am” পরিবর্তিত হয়ে “was” এবং “I” পরিবর্তিত হয়ে “he” হয়েছে।',
  },
  {
    id: 'c8-eq-2',
    classLevel: 8,
    subject: 'english',
    questionText: 'Complete the sentence: If you study regularly, you ___ well in the exam.',
    options: ['do', 'did', 'will do', 'would done'],
    correctIndex: 2,
    explanationBn: 'First Conditional (If + Present Simple, ... will + V1) অনুযায়ী সঠিক উত্তর “will do”।',
  },
];
