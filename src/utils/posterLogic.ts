import type {
  PosterAspectRatio,
  PosterDesignConfig,
  PosterPaletteId,
  PosterTemplateId,
} from '../types/academy.ts';

export interface PosterPaletteSpec {
  id: PosterPaletteId;
  labelBn: string;
  primary: string;
  secondary: string;
  accent: string;
  emerald: string;
  surface: string;
  darkSurface: string;
  textOnPrimary: string;
  textOnAccent: string;
}

export const POSTER_PALETTES: Record<PosterPaletteId, PosterPaletteSpec> = {
  'royal-gold': {
    id: 'royal-gold',
    labelBn: 'রয়্যাল নেভি ও গোল্ড',
    primary: '#0f172a',
    secondary: '#1d4ed8',
    accent: '#fbbf24',
    emerald: '#047857',
    surface: '#f8fafc',
    darkSurface: '#0f172a',
    textOnPrimary: '#ffffff',
    textOnAccent: '#0f172a',
  },
  'midnight-amber': {
    id: 'midnight-amber',
    labelBn: 'মিডনাইট গোল্ড প্রিমিয়াম',
    primary: '#090d16',
    secondary: '#2563eb',
    accent: '#f59e0b',
    emerald: '#059669',
    surface: '#0f172a',
    darkSurface: '#020617',
    textOnPrimary: '#f8fafc',
    textOnAccent: '#090d16',
  },
  'emerald-mint': {
    id: 'emerald-mint',
    labelBn: 'এমারেল্ড ও সায়ান',
    primary: '#064e3b',
    secondary: '#0f766e',
    accent: '#fde047',
    emerald: '#047857',
    surface: '#f0fdf4',
    darkSurface: '#064e3b',
    textOnPrimary: '#ffffff',
    textOnAccent: '#064e3b',
  },
  'crimson-slate': {
    id: 'crimson-slate',
    labelBn: 'ভর্তি অ্যালার্ট ক্রিমসন',
    primary: '#1e293b',
    secondary: '#be123c',
    accent: '#facc15',
    emerald: '#047857',
    surface: '#fff1f2',
    darkSurface: '#0f172a',
    textOnPrimary: '#ffffff',
    textOnAccent: '#0f172a',
  },
};

export const POSTER_TEMPLATES: {
  id: PosterTemplateId;
  labelBn: string;
  subtitleBn: string;
}[] = [
  {
    id: 'royal-classic',
    labelBn: 'ক্লাসিক একাডেমি',
    subtitleBn: 'সুষম ২-কলাম ফ্লায়ার',
  },
  {
    id: 'midnight-prestige',
    labelBn: 'মিডনাইট প্রিমিয়াম',
    subtitleBn: 'ডার্ক গোল্ড এডিটোরিয়াল',
  },
  {
    id: 'emerald-modern',
    labelBn: 'মডার্ন এমারেল্ড',
    subtitleBn: 'ক্লিন সোশ্যাল ফিড অ্যাড',
  },
  {
    id: 'urgent-batch',
    labelBn: 'ব্যাচ ভর্তি অ্যালার্ট',
    subtitleBn: 'বোল্ড অফার ও কলআউট',
  },
];

export const POSTER_ASPECT_SPECS: Record<
  PosterAspectRatio,
  { id: PosterAspectRatio; labelBn: string; ratioLabel: string; width: number; height: number }
> = {
  portrait: {
    id: 'portrait',
    labelBn: 'পোর্ট্রেট ফ্লায়ার',
    ratioLabel: '4:5 (1080×1350)',
    width: 1080,
    height: 1350,
  },
  square: {
    id: 'square',
    labelBn: 'ফেসবুক স্কয়ার',
    ratioLabel: '1:1 (1080×1080)',
    width: 1080,
    height: 1080,
  },
  story: {
    id: 'story',
    labelBn: 'স্টোরি / হোয়াটসঅ্যাপ',
    ratioLabel: '9:16 (1080×1920)',
    width: 1080,
    height: 1920,
  },
};

export function createDefaultPosterConfig(): PosterDesignConfig {
  return {
    designName: 'ক্লাসিক একাডেমি মূল বিজ্ঞাপন',
    templateId: 'royal-classic',
    aspectRatio: 'portrait',
    paletteId: 'royal-gold',
    promoHook: 'ভালো ভবিষ্যতের জন্য আজই শুরু...',
    offerBadge: 'বাসায় ও ব্যাচে পড়ানো হয়',
    mainHeadline: 'ক্লাস ৫ থেকে ৮',
    subjectBanner: 'গণিত ও ইংরেজি',
    tagline: 'সঠিক দিকনির্দেশনায়, নিশ্চিত অগ্রগতি',
    mathTitle: 'গণিত (Mathematics)',
    mathBullets: [
      'বেসিক ধারণা পরিষ্কার',
      'নিয়মিত অনুশীলন',
      'সমস্যা সমাধান কৌশল',
      'পরীক্ষার পূর্ণ প্রস্তুতি',
    ],
    mathMotto: 'গণিতে ভয় নয়, আত্মবিশ্বাস!',
    englishTitle: 'ইংরেজি (English)',
    englishBullets: [
      'Grammar (ব্যাকরণ)',
      'Vocabulary (শব্দভান্ডার)',
      'Reading (পাঠ অনুশীলন)',
      'Writing (রচনা ও অনুচ্ছেদ)',
    ],
    englishMotto: 'ইংরেজি শিখুন, বিশ্বকে জানুন!',
    highlights: ['বাসায় পড়ানো (সুবিধাজনক পরিবেশ)', 'ছোট ব্যাচে ব্যক্তিগত যত্ন', '৩+ বছরের শিক্ষকতার অভিজ্ঞতা'],
    batchOfferNote: 'নতুন ব্যাচে ভর্তি চলছে · সীমিত আসন',
    teacherName: 'কে এম জাকারিয়া',
    teacherRole: 'সহকারী শিক্ষক (সরকারি প্রাথমিক বিদ্যালয়) · প্রাক্তন: LGED',
    teacherEducation: 'জেনেটিক ইঞ্জিনিয়ারিং এন্ড বায়োটেকনোলজি (অনার্স, মাস্টার্স), রাজশাহী বিশ্ববিদ্যালয়',
    contactPhone: '01817835353',
    footerCallout: 'আপনার সন্তানের উজ্জ্বল ভবিষ্যতের জন্য আজই যোগাযোগ করুন',
    showAcademicCrest: true,
    showQrLinkBadge: true,
  };
}

export const AD_POSTER_PRESETS: {
  id: string;
  nameBn: string;
  descriptionBn: string;
  config: PosterDesignConfig;
}[] = [
  {
    id: 'preset-classic',
    nameBn: 'ক্লাসিক একাডেমি ফ্লায়ার',
    descriptionBn: '৪:৫ প্রিন্ট ও ফেসবুক মূল পোস্টার',
    config: createDefaultPosterConfig(),
  },
  {
    id: 'preset-urgent-batch',
    nameBn: 'নতুন ব্যাচ ভর্তি অ্যালার্ট',
    descriptionBn: '১:১ স্কয়ার ভর্তি ঘোষণা বিজ্ঞাপন',
    config: {
      ...createDefaultPosterConfig(),
      designName: 'নতুন ব্যাচ ভর্তি অ্যালার্ট (স্কয়ার)',
      templateId: 'urgent-batch',
      aspectRatio: 'square',
      paletteId: 'crimson-slate',
      promoHook: 'ভর্তি চলছে · সীমিত সংখ্যক আসন!',
      offerBadge: 'নতুন ব্যাচ শুরু',
      mainHeadline: 'ক্লাস ৫–৮ স্পেশাল ব্যাচ',
      subjectBanner: 'গণিত ও ইংরেজি কেয়ার',
      tagline: 'দুর্বলতা কাটিয়ে বোর্ড পরীক্ষায় সেরা প্রস্তুতি',
      batchOfferNote: 'প্রথম ২টি ক্লাস সম্পূর্ণ ফ্রি ট্রায়াল!',
    },
  },
  {
    id: 'preset-midnight',
    nameBn: 'মিডনাইট গোল্ড প্রিমিয়াম',
    descriptionBn: 'ডার্ক এডিটোরিয়াল ফ্রি ট্রায়াল অ্যাড',
    config: {
      ...createDefaultPosterConfig(),
      designName: 'ফ্রি ট্রায়াল ক্লাস (মিডনাইট গোল্ড)',
      templateId: 'midnight-prestige',
      aspectRatio: 'portrait',
      paletteId: 'midnight-amber',
      promoHook: 'ফ্রি ট্রায়াল ক্লাসের সুযোগ!',
      offerBadge: 'হোম টিউশন ও ব্যাচ',
      mainHeadline: 'শ্রেণি ৫ম থেকে ৮ম',
      subjectBanner: 'গণিত ও ইংরেজি মেন্টরশিপ',
      tagline: 'এনসিটিবি পাঠ্যক্রম ভিত্তিক নিবিড় তত্ত্বাবধান',
      batchOfferNote: 'আগে যাচাই করুন · তারপর ভর্তি হোন',
    },
  },
  {
    id: 'preset-story',
    nameBn: 'হোয়াটসঅ্যাপ / স্টোরি অ্যাড',
    descriptionBn: '৯:১৬ মোবাইল স্ট্যাটাস ও রিলস পোস্টার',
    config: {
      ...createDefaultPosterConfig(),
      designName: 'হোয়াটসঅ্যাপ স্টোরি (এমারেল্ড)',
      templateId: 'emerald-modern',
      aspectRatio: 'story',
      paletteId: 'emerald-mint',
      promoHook: 'সন্তানের পড়াশোনায় আস্থার ঠিকানা',
      offerBadge: 'বাসায় ও ব্যাচে পড়ানো হয়',
      mainHeadline: 'ক্লাস ৫ থেকে ৮',
      subjectBanner: 'গণিত ও ইংরেজি',
      tagline: 'বেসিক শক্তিশালী করে পরীক্ষায় নিশ্চিত সাফল্য',
      batchOfferNote: 'সকাল ও বিকাল শিফটে নতুন ব্যাচ',
    },
  },
];

export function buildAdSocialCaption(config: PosterDesignConfig): string {
  const mathLines = config.mathBullets.filter((b) => b.trim()).map((b) => `  ✓ ${b.trim()}`).join('\n');
  const engLines = config.englishBullets.filter((b) => b.trim()).map((b) => `  ✓ ${b.trim()}`).join('\n');
  const highlightLine = config.highlights.filter((h) => h.trim()).join(' | ');

  return `${config.promoHook}
${config.mainHeadline} — ${config.subjectBanner} (${config.offerBadge})
${config.tagline}

📘 ${config.mathTitle}:
${mathLines}

📗 ${config.englishTitle}:
${engLines}

✨ বৈশিষ্ট্য: ${highlightLine}
📢 ${config.batchOfferNote}

👨‍🏫 শিক্ষক: ${config.teacherName}
${config.teacherEducation}
${config.teacherRole}

📞 যোগাযোগ: ${config.contactPhone}
${config.footerCallout}`;
}

export function sanitizePosterPayload(
  raw: unknown,
): { ok: true; data: PosterDesignConfig } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'অবৈধ পোস্টার ডাটা।' };
  }

  const defaults = createDefaultPosterConfig();
  const obj = raw as Record<string, unknown>;

  const cleanStr = (val: unknown, fallback: string, maxLen = 120): string => {
    if (typeof val !== 'string') return fallback;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
  };

  const cleanList = (val: unknown, fallback: string[], count: number, maxLen = 70): string[] => {
    if (!Array.isArray(val)) return fallback;
    const result: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const item = val[i];
      result.push(typeof item === 'string' && item.trim() ? item.trim().slice(0, maxLen) : fallback[i] || '');
    }
    return result;
  };

  const allowedTemplates: PosterTemplateId[] = [
    'royal-classic',
    'midnight-prestige',
    'emerald-modern',
    'urgent-batch',
  ];
  const allowedRatios: PosterAspectRatio[] = ['portrait', 'square', 'story'];
  const allowedPalettes: PosterPaletteId[] = [
    'royal-gold',
    'midnight-amber',
    'emerald-mint',
    'crimson-slate',
  ];

  const templateId = allowedTemplates.includes(obj.templateId as PosterTemplateId)
    ? (obj.templateId as PosterTemplateId)
    : defaults.templateId;
  const aspectRatio = allowedRatios.includes(obj.aspectRatio as PosterAspectRatio)
    ? (obj.aspectRatio as PosterAspectRatio)
    : defaults.aspectRatio;
  const paletteId = allowedPalettes.includes(obj.paletteId as PosterPaletteId)
    ? (obj.paletteId as PosterPaletteId)
    : defaults.paletteId;

  const designName = cleanStr(obj.designName, '', 80);
  if (designName.length < 2) {
    return { ok: false, error: 'পোস্টারের নাম কমপক্ষে ২ অক্ষরের হতে হবে।' };
  }

  return {
    ok: true,
    data: {
      designName,
      templateId,
      aspectRatio,
      paletteId,
      promoHook: cleanStr(obj.promoHook, defaults.promoHook, 90),
      offerBadge: cleanStr(obj.offerBadge, defaults.offerBadge, 60),
      mainHeadline: cleanStr(obj.mainHeadline, defaults.mainHeadline, 70),
      subjectBanner: cleanStr(obj.subjectBanner, defaults.subjectBanner, 70),
      tagline: cleanStr(obj.tagline, defaults.tagline, 100),
      mathTitle: cleanStr(obj.mathTitle, defaults.mathTitle, 50),
      mathBullets: cleanList(obj.mathBullets, defaults.mathBullets, 4, 55),
      mathMotto: cleanStr(obj.mathMotto, defaults.mathMotto, 60),
      englishTitle: cleanStr(obj.englishTitle, defaults.englishTitle, 50),
      englishBullets: cleanList(obj.englishBullets, defaults.englishBullets, 4, 55),
      englishMotto: cleanStr(obj.englishMotto, defaults.englishMotto, 60),
      highlights: cleanList(obj.highlights, defaults.highlights, 3, 60),
      batchOfferNote: cleanStr(obj.batchOfferNote, defaults.batchOfferNote, 90),
      teacherName: cleanStr(obj.teacherName, defaults.teacherName, 60),
      teacherRole: cleanStr(obj.teacherRole, defaults.teacherRole, 120),
      teacherEducation: cleanStr(obj.teacherEducation, defaults.teacherEducation, 140),
      contactPhone: cleanStr(obj.contactPhone, defaults.contactPhone, 30),
      footerCallout: cleanStr(obj.footerCallout, defaults.footerCallout, 110),
      showAcademicCrest:
        typeof obj.showAcademicCrest === 'boolean'
          ? obj.showAcademicCrest
          : defaults.showAcademicCrest,
      showQrLinkBadge:
        typeof obj.showQrLinkBadge === 'boolean' ? obj.showQrLinkBadge : defaults.showQrLinkBadge,
    },
  };
}
