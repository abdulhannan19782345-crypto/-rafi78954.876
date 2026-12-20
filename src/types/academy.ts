export type ClassLevel = 5 | 6 | 7 | 8;

export type SubjectId = 'math' | 'english';

export type WorkspaceTab = 'curriculum' | 'materials' | 'pomodoro' | 'enroll' | 'admin';

export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface PomodoroPreset {
  id: string;
  labelBn: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
}

export interface PomodoroSessionLog {
  id: string;
  completedAtIso: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  topicTitle: string;
  focusMinutes: number;
}

export type StudyGoalType = 'minutes' | 'chapters';

export interface DailyStudyGoal {
  dateIso: string;
  goalType: StudyGoalType;
  targetValue: number;
}

export interface CurriculumChapter {
  id: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  chapterNumber: number;
  titleBn: string;
  titleEn: string;
  competencyUnit: string;
  learningOutcomes: string[];
  estimatedSessions: number;
}

export interface MathFormula {
  id: string;
  titleBn: string;
  expression: string;
  usageNoteBn: string;
  workedExample: {
    problemBn: string;
    stepsBn: string[];
    answerBn: string;
  };
}

export interface PracticeQuestion {
  id: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanationBn: string;
}

export interface GrammarTopic {
  id: string;
  classLevel: ClassLevel;
  titleEn: string;
  titleBn: string;
  ruleSummaryBn: string;
  structureFormula: string;
  examples: {
    en: string;
    bn: string;
  }[];
}

export interface VocabCard {
  id: string;
  classLevel: ClassLevel;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningBn: string;
  synonym: string;
  exampleSentence: string;
}

export interface WritingGuide {
  id: string;
  classLevel: ClassLevel;
  typeBn: string;
  topicEn: string;
  outlineStepsBn: string[];
  sampleOpening: string;
}

export interface InquiryFormData {
  studentName: string;
  guardianPhone: string;
  fatherName: string;
  motherName: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormData, string>>;
}

export type ApplicationStatus = 'pending' | 'contacted' | 'enrolled';

export interface ApplicationRecord extends InquiryFormData {
  id: string;
  submittedAtIso: string;
  status: ApplicationStatus;
  deletedAtIso?: string | null;
  adminNote?: string;
  // Optional legacy fields for backward compatibility with older stored records
  classLevel?: ClassLevel;
  tuitionMode?: 'home' | 'batch';
  subjectPreference?: 'both' | 'math' | 'english';
  notes?: string;
}

export type PosterTemplateId =
  | 'royal-classic'
  | 'midnight-prestige'
  | 'emerald-modern'
  | 'urgent-batch';

export type PosterAspectRatio = 'portrait' | 'square' | 'story';

export type PosterPaletteId =
  | 'royal-gold'
  | 'midnight-amber'
  | 'emerald-mint'
  | 'crimson-slate';

export interface PosterDesignConfig {
  designName: string;
  templateId: PosterTemplateId;
  aspectRatio: PosterAspectRatio;
  paletteId: PosterPaletteId;
  promoHook: string;
  offerBadge: string;
  mainHeadline: string;
  subjectBanner: string;
  tagline: string;
  mathTitle: string;
  mathBullets: string[];
  mathMotto: string;
  englishTitle: string;
  englishBullets: string[];
  englishMotto: string;
  highlights: string[];
  batchOfferNote: string;
  teacherName: string;
  teacherRole: string;
  teacherEducation: string;
  contactPhone: string;
  footerCallout: string;
  showAcademicCrest: boolean;
  showQrLinkBadge: boolean;
}

export interface SavedPosterRecord {
  id: string;
  updatedAtIso: string;
  config: PosterDesignConfig;
}
