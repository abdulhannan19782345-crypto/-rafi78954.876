import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POMODORO_PRESETS,
  buildPosterEmbedHtml,
  calculateCurriculumProgress,
  calculateStudyGoalProgress,
  calculateTodayFocusMinutes,
  evaluateQuizAnswers,
  filterChapters,
  formatCountdown,
  getNextPomodoroPhase,
  getPhaseDurationSeconds,
  shouldTriggerChapterCelebration,
  validateInquiryForm,
} from './studyLogic';
import type { CurriculumChapter, PracticeQuestion } from '../types/academy';

const SAMPLE_CHAPTERS: CurriculumChapter[] = [
  {
    id: 'c5-m-1',
    classLevel: 5,
    subject: 'math',
    chapterNumber: 1,
    titleBn: 'গুণ ও ভাগ',
    titleEn: 'Multiplication & Division',
    competencyUnit: 'সংখ্যা ও হিসাব',
    learningOutcomes: ['চার অঙ্কের সংখ্যার গুণ ও ভাগ সমাধান'],
    estimatedSessions: 3,
  },
  {
    id: 'c5-e-1',
    classLevel: 5,
    subject: 'english',
    chapterNumber: 1,
    titleBn: 'হ্যালো! পরিচিতি ও শুভেচ্ছা',
    titleEn: 'Hello! Introductions & Greetings',
    competencyUnit: 'Speaking & Reading',
    learningOutcomes: ['নিজের পরিচয় ইংরেজিতে বলা'],
    estimatedSessions: 2,
  },
  {
    id: 'c6-m-1',
    classLevel: 6,
    subject: 'math',
    chapterNumber: 1,
    titleBn: 'সংখ্যার গল্প ও স্বাভাবিক সংখ্যা',
    titleEn: 'Story of Numbers',
    competencyUnit: 'সংখ্যার ধারণা',
    learningOutcomes: ['দেশীয় ও আন্তর্জাতিক রীতিতে সংখ্যা পড়া'],
    estimatedSessions: 3,
  },
];

test('filterChapters filters by class and subject accurately', () => {
  const c5All = filterChapters(SAMPLE_CHAPTERS, 5, 'all');
  assert.equal(c5All.length, 2);

  const c5Math = filterChapters(SAMPLE_CHAPTERS, 5, 'math');
  assert.equal(c5Math.length, 1);
  assert.equal(c5Math[0].id, 'c5-m-1');

  const c6Eng = filterChapters(SAMPLE_CHAPTERS, 6, 'english');
  assert.equal(c6Eng.length, 0);
});

test('calculateCurriculumProgress computes completed counts and percentage', () => {
  const result = calculateCurriculumProgress(SAMPLE_CHAPTERS, ['c5-m-1'], 5);
  assert.equal(result.completedCount, 1);
  assert.equal(result.totalCount, 2);
  assert.equal(result.percentage, 50);

  const emptyResult = calculateCurriculumProgress(SAMPLE_CHAPTERS, [], 8);
  assert.equal(emptyResult.percentage, 0);
});

test('formatCountdown formats seconds to MM:SS cleanly', () => {
  assert.equal(formatCountdown(1500), '25:00');
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-12), '00:00');
});

test('Pomodoro phase transitions trigger shortBreak and longBreak properly', () => {
  const preset = POMODORO_PRESETS[0]; // 25/5, 4 sessions before long break
  assert.equal(getPhaseDurationSeconds(preset, 'focus'), 1500);
  assert.equal(getPhaseDurationSeconds(preset, 'shortBreak'), 300);
  assert.equal(getPhaseDurationSeconds(preset, 'longBreak'), 900);

  const step1 = getNextPomodoroPhase('focus', 0, preset);
  assert.equal(step1.nextPhase, 'shortBreak');
  assert.equal(step1.nextCycleCount, 1);

  const step4 = getNextPomodoroPhase('focus', 3, preset);
  assert.equal(step4.nextPhase, 'longBreak');
  assert.equal(step4.nextCycleCount, 0);

  const afterBreak = getNextPomodoroPhase('shortBreak', 2, preset);
  assert.equal(afterBreak.nextPhase, 'focus');
  assert.equal(afterBreak.nextCycleCount, 2);
});

test('calculateTodayFocusMinutes sums only matching day logs', () => {
  const total = calculateTodayFocusMinutes(
    [
      {
        id: '1',
        completedAtIso: '2026-11-29T10:00:00Z',
        classLevel: 7,
        subject: 'math',
        topicTitle: 'বীজগণিত',
        focusMinutes: 25,
      },
      {
        id: '2',
        completedAtIso: '2026-11-29T11:00:00Z',
        classLevel: 7,
        subject: 'english',
        topicTitle: 'Grammar',
        focusMinutes: 50,
      },
      {
        id: '3',
        completedAtIso: '2026-11-28T11:00:00Z',
        classLevel: 6,
        subject: 'math',
        topicTitle: 'অনুপাত',
        focusMinutes: 25,
      },
    ],
    '2026-11-29',
  );
  assert.equal(total, 75);
});

test('evaluateQuizAnswers calculates accuracy on answered questions', () => {
  const questions: PracticeQuestion[] = [
    {
      id: 'q1',
      classLevel: 5,
      subject: 'math',
      questionText: '2 + 3 = ?',
      options: ['4', '5', '6', '7'],
      correctIndex: 1,
      explanationBn: '২ ও ৩ যোগ করলে ৫ হয়।',
    },
    {
      id: 'q2',
      classLevel: 5,
      subject: 'math',
      questionText: '10 - 4 = ?',
      options: ['5', '6', '7', '8'],
      correctIndex: 1,
      explanationBn: '১০ থেকে ৪ বিয়োগ করলে ৬ হয়।',
    },
  ];
  const score = evaluateQuizAnswers(questions, { q1: 1, q2: 0 });
  assert.equal(score.answeredCount, 2);
  assert.equal(score.correctCount, 1);
  assert.equal(score.accuracyPct, 50);
});

test('validateInquiryForm validates name, mobile number, father name, and mother name', () => {
  const invalid = validateInquiryForm({
    studentName: 'A',
    guardianPhone: '12345',
    fatherName: '',
    motherName: 'ক',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.studentName);
  assert.ok(invalid.errors.guardianPhone);
  assert.ok(invalid.errors.fatherName);
  assert.ok(invalid.errors.motherName);

  const valid = validateInquiryForm({
    studentName: 'তানভীর আহমেদ',
    guardianPhone: '01817-835353',
    fatherName: 'মোঃ কামাল হোসেন',
    motherName: 'মোসাঃ রিনা বেগম',
  });
  assert.equal(valid.valid, true);
});

test('buildPosterEmbedHtml includes image src and contact number', () => {
  const snippet = buildPosterEmbedHtml('/poster.jpg', '01817835353');
  assert.ok(snippet.includes('/poster.jpg'));
  assert.ok(snippet.includes('01817835353'));
});

test('calculateStudyGoalProgress calculates minutes and chapters progress accurately', () => {
  const minutesGoal = calculateStudyGoalProgress(
    { dateIso: '2026-11-29', goalType: 'minutes', targetValue: 60 },
    25,
    1,
  );
  assert.equal(minutesGoal.currentValue, 25);
  assert.equal(minutesGoal.percentage, 42);
  assert.equal(minutesGoal.remaining, 35);
  assert.equal(minutesGoal.isAchieved, false);

  const chaptersAchieved = calculateStudyGoalProgress(
    { dateIso: '2026-11-29', goalType: 'chapters', targetValue: 2 },
    25,
    3,
  );
  assert.equal(chaptersAchieved.currentValue, 3);
  assert.equal(chaptersAchieved.percentage, 100);
  assert.equal(chaptersAchieved.remaining, 0);
  assert.equal(chaptersAchieved.isAchieved, true);
});

test('shouldTriggerChapterCelebration fires only on incomplete-to-complete transitions', () => {
  const chaptersGoal = { dateIso: '2026-12-19', goalType: 'chapters' as const, targetValue: 2 };
  const minutesGoal = { dateIso: '2026-12-19', goalType: 'minutes' as const, targetValue: 50 };

  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: chaptersGoal,
      prevTodayChapters: 1,
      nextTodayChapters: 2,
      prevClassCompleted: 2,
      nextClassCompleted: 3,
      classTotal: 6,
    }),
    { trigger: true, reason: 'dailyGoal' },
  );

  // Already achieved — should not re-trigger
  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: chaptersGoal,
      prevTodayChapters: 2,
      nextTodayChapters: 3,
      prevClassCompleted: 3,
      nextClassCompleted: 4,
      classTotal: 6,
    }),
    { trigger: false, reason: null },
  );

  // Decrementing — should not trigger
  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: chaptersGoal,
      prevTodayChapters: 2,
      nextTodayChapters: 1,
      prevClassCompleted: 3,
      nextClassCompleted: 2,
      classTotal: 6,
    }),
    { trigger: false, reason: null },
  );

  // Minutes goal ignores daily chapter count unless whole class curriculum finishes
  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: minutesGoal,
      prevTodayChapters: 1,
      nextTodayChapters: 2,
      prevClassCompleted: 2,
      nextClassCompleted: 3,
      classTotal: 6,
    }),
    { trigger: false, reason: null },
  );

  // Curriculum complete triggers even when goalType is minutes
  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: minutesGoal,
      prevTodayChapters: 1,
      nextTodayChapters: 2,
      prevClassCompleted: 5,
      nextClassCompleted: 6,
      classTotal: 6,
    }),
    { trigger: true, reason: 'curriculumComplete' },
  );

  // Simultaneous completion prioritizes curriculumComplete
  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: chaptersGoal,
      prevTodayChapters: 1,
      nextTodayChapters: 2,
      prevClassCompleted: 5,
      nextClassCompleted: 6,
      classTotal: 6,
    }),
    { trigger: true, reason: 'curriculumComplete' },
  );

  // Empty class curriculum never triggers
  assert.deepEqual(
    shouldTriggerChapterCelebration({
      goal: minutesGoal,
      prevTodayChapters: 0,
      nextTodayChapters: 0,
      prevClassCompleted: 0,
      nextClassCompleted: 0,
      classTotal: 0,
    }),
    { trigger: false, reason: null },
  );
});

