import type {
  ClassLevel,
  CurriculumChapter,
  DailyStudyGoal,
  InquiryFormData,
  InquiryValidationResult,
  PomodoroPhase,
  PomodoroPreset,
  PomodoroSessionLog,
  PracticeQuestion,
  SubjectId,
} from '../types/academy';

export const POMODORO_PRESETS: PomodoroPreset[] = [
  {
    id: 'classic-25-5',
    labelBn: '২৫/৫ ক্লাসিক',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
  },
  {
    id: 'deep-50-10',
    labelBn: '৫০/১০ গভীর অনুশীলন',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    sessionsBeforeLongBreak: 2,
  },
  {
    id: 'sprint-15-3',
    labelBn: '১৫/৩ কুইক রিভিশন',
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
    sessionsBeforeLongBreak: 4,
  },
];

export const CLASS_LABELS: Record<ClassLevel, string> = {
  5: '৫ম শ্রেণি',
  6: '৬ষ্ঠ শ্রেণি',
  7: '৭ম শ্রেণি',
  8: '৮ম শ্রেণি',
};

export const SUBJECT_LABELS: Record<SubjectId, string> = {
  math: 'গণিত (Math)',
  english: 'ইংরেজি (English)',
};

export function filterChapters(
  chapters: CurriculumChapter[],
  classLevel: ClassLevel,
  subjectFilter: SubjectId | 'all',
): CurriculumChapter[] {
  return chapters.filter((ch) => {
    if (ch.classLevel !== classLevel) return false;
    if (subjectFilter !== 'all' && ch.subject !== subjectFilter) return false;
    return true;
  });
}

export function calculateCurriculumProgress(
  chapters: CurriculumChapter[],
  completedIds: string[],
  classLevel?: ClassLevel,
  subject?: SubjectId,
): { completedCount: number; totalCount: number; percentage: number } {
  const scoped = chapters.filter((ch) => {
    if (classLevel !== undefined && ch.classLevel !== classLevel) return false;
    if (subject !== undefined && ch.subject !== subject) return false;
    return true;
  });
  const totalCount = scoped.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }
  const completedSet = new Set(completedIds);
  const completedCount = scoped.filter((ch) => completedSet.has(ch.id)).length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getPhaseDurationSeconds(
  preset: PomodoroPreset,
  phase: PomodoroPhase,
): number {
  if (phase === 'focus') return preset.focusMinutes * 60;
  if (phase === 'shortBreak') return preset.shortBreakMinutes * 60;
  return preset.longBreakMinutes * 60;
}

export function getNextPomodoroPhase(
  currentPhase: PomodoroPhase,
  completedFocusInCycle: number,
  preset: PomodoroPreset,
): { nextPhase: PomodoroPhase; nextCycleCount: number } {
  if (currentPhase === 'focus') {
    const updatedCycle = completedFocusInCycle + 1;
    if (updatedCycle >= preset.sessionsBeforeLongBreak) {
      return { nextPhase: 'longBreak', nextCycleCount: 0 };
    }
    return { nextPhase: 'shortBreak', nextCycleCount: updatedCycle };
  }
  return { nextPhase: 'focus', nextCycleCount: completedFocusInCycle };
}

export function calculateTodayFocusMinutes(
  logs: PomodoroSessionLog[],
  todayDateIsoPrefix: string,
): number {
  return logs
    .filter((item) => item.completedAtIso.startsWith(todayDateIsoPrefix))
    .reduce((sum, item) => sum + item.focusMinutes, 0);
}

export function evaluateQuizAnswers(
  questions: PracticeQuestion[],
  selectedAnswers: Record<string, number>,
): { answeredCount: number; correctCount: number; totalCount: number; accuracyPct: number } {
  const totalCount = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    const selected = selectedAnswers[q.id];
    if (selected !== undefined) {
      answeredCount += 1;
      if (selected === q.correctIndex) {
        correctCount += 1;
      }
    }
  }

  const accuracyPct =
    answeredCount === 0 ? 0 : Math.round((correctCount / answeredCount) * 100);

  return { answeredCount, correctCount, totalCount, accuracyPct };
}

export function validateInquiryForm(data: InquiryFormData): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormData, string>> = {};
  const trimmedName = data.studentName.trim();
  const normalizedPhone = data.guardianPhone.replace(/[\s-]/g, '');
  const trimmedFather = data.fatherName.trim();
  const trimmedMother = data.motherName.trim();

  if (trimmedName.length < 2) {
    errors.studentName = 'শিক্ষার্থীর নাম কমপক্ষে ২ অক্ষরের হতে হবে।';
  }

  if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
    errors.guardianPhone = 'সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন (যেমন: 01817835353)।';
  }

  if (trimmedFather.length < 2) {
    errors.fatherName = 'বাবার নাম কমপক্ষে ২ অক্ষরের হতে হবে।';
  }

  if (trimmedMother.length < 2) {
    errors.motherName = 'মায়ের নাম কমপক্ষে ২ অক্ষরের হতে হবে।';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildPosterEmbedHtml(posterImageUrl: string, contactPhone: string): string {
  return `<section style="max-width:540px;margin:0 auto;text-align:center;">
  <img src="${posterImageUrl}" alt="ক্লাস ৫ থেকে ৮ গণিত ও ইংরেজি - কে এম জাকারিয়া" style="width:100%;border-radius:12px;border:1px solid #e2e8f0;" />
  <p style="margin-top:12px;font-weight:600;">ভর্তি ও তথ্যের জন্য কল করুন: ${contactPhone}</p>
</section>`;
}

export function calculateStudyGoalProgress(
  goal: DailyStudyGoal,
  todayFocusMinutes: number,
  todayCompletedChaptersCount: number,
): {
  currentValue: number;
  targetValue: number;
  percentage: number;
  remaining: number;
  isAchieved: boolean;
} {
  const safeTarget = Math.max(1, Math.floor(goal.targetValue));
  const rawCurrent =
    goal.goalType === 'minutes' ? todayFocusMinutes : todayCompletedChaptersCount;
  const currentValue = Math.max(0, Math.floor(rawCurrent));
  const percentage = Math.min(100, Math.round((currentValue / safeTarget) * 100));
  const remaining = Math.max(0, safeTarget - currentValue);
  return {
    currentValue,
    targetValue: safeTarget,
    percentage,
    remaining,
    isAchieved: currentValue >= safeTarget,
  };
}

export type ChapterCelebrationReason = 'dailyGoal' | 'curriculumComplete';

export function shouldTriggerChapterCelebration(params: {
  goal: DailyStudyGoal;
  prevTodayChapters: number;
  nextTodayChapters: number;
  prevClassCompleted: number;
  nextClassCompleted: number;
  classTotal: number;
}): { trigger: boolean; reason: ChapterCelebrationReason | null } {
  const {
    goal,
    prevTodayChapters,
    nextTodayChapters,
    prevClassCompleted,
    nextClassCompleted,
    classTotal,
  } = params;

  if (classTotal > 0 && prevClassCompleted < classTotal && nextClassCompleted === classTotal) {
    return { trigger: true, reason: 'curriculumComplete' };
  }

  const safeTarget = Math.max(1, Math.floor(goal.targetValue));
  if (
    goal.goalType === 'chapters' &&
    prevTodayChapters < safeTarget &&
    nextTodayChapters >= safeTarget
  ) {
    return { trigger: true, reason: 'dailyGoal' };
  }

  return { trigger: false, reason: null };
}

