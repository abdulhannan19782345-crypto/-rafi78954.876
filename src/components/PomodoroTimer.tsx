import {
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  ClassLevel,
  DailyStudyGoal,
  PomodoroPhase,
  PomodoroPreset,
  PomodoroSessionLog,
  StudyGoalType,
  SubjectId,
} from '../types/academy';
import {
  CLASS_LABELS,
  POMODORO_PRESETS,
  SUBJECT_LABELS,
  calculateStudyGoalProgress,
  formatCountdown,
} from '../utils/studyLogic';

interface PomodoroTimerProps {
  preset: PomodoroPreset;
  phase: PomodoroPhase;
  secondsLeft: number;
  totalPhaseSeconds: number;
  isRunning: boolean;
  soundEnabled: boolean;
  selectedClass: ClassLevel;
  selectedSubject: SubjectId;
  topicNote: string;
  todayLogs: PomodoroSessionLog[];
  todayFocusMinutes: number;
  studyGoal: DailyStudyGoal;
  todayChaptersDone: number;
  onSelectPreset: (preset: PomodoroPreset) => void;
  onSelectPhase: (phase: PomodoroPhase) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSkipPhase: () => void;
  onToggleSound: () => void;
  onTopicNoteChange: (val: string) => void;
  onSelectSubject: (subject: SubjectId) => void;
  onUpdateStudyGoal: (goalType: StudyGoalType, targetValue: number) => void;
  onIncrementTodayChapters: () => void;
}

const PHASE_LABELS: Record<PomodoroPhase, { title: string; subtitle: string }> = {
  focus: {
    title: 'গভীর মনোযোগ (Focus)',
    subtitle: 'মোবাইল দূরে রেখে শুধু একটি অধ্যায় বা টপিকে মন দাও',
  },
  shortBreak: {
    title: 'ছোট বিরতি (Short Break)',
    subtitle: 'চোখ ও মস্তিষ্ককে বিশ্রাম দাও, একটু পানি পান করো',
  },
  longBreak: {
    title: 'দীর্ঘ বিরতি (Long Break)',
    subtitle: 'দারুণ! টানা কয়েকটি সেশন শেষে ১৫–২০ মিনিট সতেজ হও',
  },
};

const MINUTE_PRESETS = [25, 50, 90, 120];
const CHAPTER_PRESETS = [1, 2, 3, 4];

export function PomodoroTimer({
  preset,
  phase,
  secondsLeft,
  totalPhaseSeconds,
  isRunning,
  soundEnabled,
  selectedClass,
  selectedSubject,
  topicNote,
  todayLogs,
  todayFocusMinutes,
  studyGoal,
  todayChaptersDone,
  onSelectPreset,
  onSelectPhase,
  onToggleRun,
  onReset,
  onSkipPhase,
  onToggleSound,
  onTopicNoteChange,
  onSelectSubject,
  onUpdateStudyGoal,
  onIncrementTodayChapters,
}: PomodoroTimerProps) {
  const [draftType, setDraftType] = useState<StudyGoalType>(studyGoal.goalType);
  const [draftTargetInput, setDraftTargetInput] = useState<string>(
    String(studyGoal.targetValue),
  );
  const [goalFeedback, setGoalFeedback] = useState<string>('');

  useEffect(() => {
    setDraftType(studyGoal.goalType);
    setDraftTargetInput(String(studyGoal.targetValue));
  }, [studyGoal.goalType, studyGoal.targetValue]);

  const progressRatio =
    totalPhaseSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalPhaseSeconds)) : 0;
  const radius = 96;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const isFocus = phase === 'focus';
  const ringStroke = isFocus ? '#38bdf8' : '#34d399';
  const stageBg = isFocus
    ? 'bg-[#0a1120] bg-[radial-gradient(60%_55%_at_50%_40%,rgba(14,165,233,0.18),transparent_70%)]'
    : 'bg-[#071f1a] bg-[radial-gradient(60%_55%_at_50%_40%,rgba(16,185,129,0.22),transparent_70%)]';
  const trackStroke = isFocus ? '#1e293b' : '#064e3b';
  const tickAngles = Array.from({ length: 24 }, (_, i) => i * 15);

  const goalStats = calculateStudyGoalProgress(
    studyGoal,
    todayFocusMinutes,
    todayChaptersDone,
  );
  const unitLabel = studyGoal.goalType === 'minutes' ? 'মিনিট' : 'অধ্যায়';

  const handleGoalTypeSwitch = (nextType: StudyGoalType) => {
    setDraftType(nextType);
    const defaultVal = nextType === 'minutes' ? 50 : 2;
    setDraftTargetInput(String(defaultVal));
    onUpdateStudyGoal(nextType, defaultVal);
    setGoalFeedback('');
  };

  const handleQuickPreset = (val: number) => {
    setDraftTargetInput(String(val));
    onUpdateStudyGoal(draftType, val);
    setGoalFeedback('আজকের পড়ার লক্ষ্য হালনাগাদ হয়েছে।');
    setTimeout(() => setGoalFeedback(''), 2500);
  };

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(draftTargetInput);
    if (!Number.isFinite(parsed) || parsed < 1) {
      setGoalFeedback('অনুগ্রহ করে ১ বা তার বেশি সংখ্যা লিখুন।');
      return;
    }
    const clamped = Math.min(600, Math.floor(parsed));
    setDraftTargetInput(String(clamped));
    onUpdateStudyGoal(draftType, clamped);
    setGoalFeedback('আজকের পড়ার লক্ষ্য সংরক্ষিত হয়েছে।');
    setTimeout(() => setGoalFeedback(''), 2500);
  };

  return (
    <section aria-labelledby="pomodoro-heading" className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            বৈজ্ঞানিক পড়াশোনার কৌশল · ফোকাস সিস্টেম
          </p>
          <h2 id="pomodoro-heading" className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            পমোডোরো স্টাডি টাইমার (Pomodoro Method)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            অল্প সময়ে বেশি মনে রাখার জন্য ২৫ মিনিট পূর্ণ মনোযোগ + ৫ মিনিট বিরতির কার্যকর পদ্ধতি।
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs self-start sm:self-auto whitespace-nowrap shrink-0 hover:bg-slate-50"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
              অ্যালার্ম শব্দ চালু
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
              শব্দ বন্ধ
            </>
          )}
        </button>
      </div>

      {/* Main Two-Zone Pomodoro Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Dark Focused Studio Timer Stage */}
        <div
          className={`flex flex-col items-center justify-between rounded-2xl border border-white/10 p-6 text-white shadow-xl transition-colors duration-300 sm:p-8 lg:col-span-7 ${stageBg}`}
        >
          {/* Phase Switcher */}
          <div
            role="group"
            aria-label="টাইমার পর্যায়"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/8 p-1 backdrop-blur-sm"
          >
            {(['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map((p) => {
              const active = phase === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onSelectPhase(p)}
                  aria-pressed={active}
                  className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {p === 'focus'
                    ? 'পড়াশোনা'
                    : p === 'shortBreak'
                      ? 'ছোট বিরতি'
                      : 'দীর্ঘ বিরতি'}
                </button>
              );
            })}
          </div>

          {/* Precision Circular Instrument Clock */}
          <div className="relative my-8 flex items-center justify-center">
            <svg width="260" height="260" viewBox="0 0 260 260" className="-rotate-90">
              {tickAngles.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const inner = deg % 90 === 0 ? 114 : 119;
                const outer = 124;
                return (
                  <line
                    key={deg}
                    x1={130 + inner * Math.cos(rad)}
                    y1={130 + inner * Math.sin(rad)}
                    x2={130 + outer * Math.cos(rad)}
                    y2={130 + outer * Math.sin(rad)}
                    stroke={deg % 90 === 0 ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.16)'}
                    strokeWidth={deg % 90 === 0 ? 2 : 1.2}
                    strokeLinecap="round"
                  />
                );
              })}
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke={trackStroke}
                strokeWidth="10"
              />
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke={ringStroke}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium tracking-wide text-slate-300">
                {PHASE_LABELS[phase].title}
              </span>
              <span
                data-testid="pomodoro-clock"
                className="mt-1.5 font-mono-tabular text-5xl font-bold tracking-tight text-white"
              >
                {formatCountdown(secondsLeft)}
              </span>
              <span className="mt-1.5 text-xs font-medium text-amber-300">
                {isRunning ? 'চলছে...' : 'প্রস্তুত'}
              </span>
            </div>
          </div>

          <p className="text-center text-sm text-slate-300">{PHASE_LABELS[phase].subtitle}</p>

          {/* Timer Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onToggleRun}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-bold whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5 ${
                isFocus
                  ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                  : 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  বিরতি (Pause)
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  শুরু করুন
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-white/15"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              রিসেট
            </button>

            <button
              type="button"
              onClick={onSkipPhase}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-white/15"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
              পরবর্তী ধাপ
            </button>
          </div>
        </div>

        {/* Right: Presets, Task Setup & Session Log */}
        <div className="flex flex-col justify-between space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">সময়সূচি বাছাই (Preset)</h3>
              <div className="mt-2.5 grid grid-cols-1 gap-2">
                {POMODORO_PRESETS.map((p) => {
                  const active = preset.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPreset(p)}
                      aria-pressed={active}
                      className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                        active
                          ? 'border-blue-700 bg-blue-50 text-blue-900 font-semibold'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{p.labelBn}</span>
                      <span className="font-mono-tabular text-xs text-slate-500">
                        {p.focusMinutes}m / {p.shortBreakMinutes}m
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">সেশনের বিষয়</span>
                <span className="text-xs font-medium text-slate-500">{CLASS_LABELS[selectedClass]}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['math', 'english'] as SubjectId[]).map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => onSelectSubject(subj)}
                    aria-pressed={selectedSubject === subj}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                      selectedSubject === subj
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {SUBJECT_LABELS[subj]}
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="pomodoro-topic" className="block text-sm font-medium text-slate-700">
                  এই সেশনে কী পড়বে?
                </label>
                <input
                  id="pomodoro-topic"
                  type="text"
                  value={topicNote}
                  onChange={(e) => onTopicNoteChange(e.target.value)}
                  placeholder="যেমন: অনুশীলনী ৩.১ ও ১০টি শব্দার্থ"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Today's Completed Logs */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900">আজকের সম্পন্ন সেশন</span>
              <span className="font-mono-tabular font-bold text-emerald-700">
                মোট {todayFocusMinutes} মিনিট ({todayLogs.length}টি)
              </span>
            </div>

            {todayLogs.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-500">
                এখনো কোনো সেশন সম্পন্ন হয়নি। প্রথম ২৫ মিনিটের সেশন শুরু করে আজকের রেকর্ড গড়ো।
              </p>
            ) : (
              <ul className="mt-2.5 max-h-36 space-y-2 overflow-y-auto pr-1">
                {todayLogs.slice(0, 5).map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-slate-800">
                      {CLASS_LABELS[log.classLevel]} · {log.topicTitle}
                    </span>
                    <span className="font-mono-tabular font-semibold text-emerald-700 shrink-0 ml-2">
                      +{log.focusMinutes} মি.
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Daily Study Goal Section */}
      <div
        aria-labelledby="study-goal-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200 shrink-0"
            >
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h3 id="study-goal-heading" className="text-lg font-bold text-slate-900">
                আজকের পড়ার লক্ষ্য (Daily Study Goal)
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                প্রতিদিনের পড়ার মোট সময় বা শেষ করার অধ্যায় সংখ্যা নির্ধারণ করো এবং অগ্রগতি দেখো।
              </p>
            </div>
          </div>

          {/* Goal Type Switcher */}
          <div
            role="group"
            aria-label="লক্ষ্যের ধরন"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => handleGoalTypeSwitch('minutes')}
              aria-pressed={draftType === 'minutes'}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                draftType === 'minutes'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              মোট মিনিট (Minutes)
            </button>
            <button
              type="button"
              onClick={() => handleGoalTypeSwitch('chapters')}
              aria-pressed={draftType === 'chapters'}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                draftType === 'chapters'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              অধ্যায় সংখ্যা (Chapters)
            </button>
          </div>
        </div>

        {/* Goal Configuration & Quick Presets */}
        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <form onSubmit={handleGoalSubmit} className="space-y-3 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              {(draftType === 'minutes' ? MINUTE_PRESETS : CHAPTER_PRESETS).map((val) => {
                const isSelected = studyGoal.goalType === draftType && studyGoal.targetValue === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleQuickPreset(val)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {val} {draftType === 'minutes' ? 'মিনিট' : 'টি অধ্যায়'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-end gap-2.5">
              <div className="flex-1">
                <label
                  htmlFor="study-goal-target"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {draftType === 'minutes'
                    ? 'কাস্টম লক্ষ্য (মিনিট)'
                    : 'কাস্টম লক্ষ্য (অধ্যায় সংখ্যা)'}
                </label>
                <input
                  id="study-goal-target"
                  type="number"
                  min={1}
                  max={600}
                  value={draftTargetInput}
                  onChange={(e) => setDraftTargetInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 font-mono-tabular focus:border-blue-700 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-slate-800"
              >
                লক্ষ্য সেট করুন
              </button>
            </div>

            {goalFeedback && (
              <p role="status" className="text-xs font-medium text-blue-700">
                {goalFeedback}
              </p>
            )}
          </form>

          {/* Progress Tracker & Bar */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  আজকের অগ্রগতি · {studyGoal.goalType === 'minutes' ? 'মনোযোগের সময়' : 'সম্পন্ন অধ্যায়'}
                </p>
                <p
                  data-testid="study-goal-summary"
                  className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900"
                >
                  {goalStats.currentValue} / {goalStats.targetValue} {unitLabel} ({goalStats.percentage}%)
                </p>
              </div>

              {studyGoal.goalType === 'chapters' && (
                <button
                  type="button"
                  onClick={onIncrementTodayChapters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0 hover:bg-emerald-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  +১ অধ্যায় সম্পন্ন লগ
                </button>
              )}
            </div>

            <div
              role="progressbar"
              aria-label="আজকের পড়ার লক্ষ্যের অগ্রগতি"
              aria-valuenow={goalStats.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-slate-200"
            >
              <div
                data-testid="study-goal-bar"
                className={`h-full rounded-full transition-all duration-300 ${
                  goalStats.isAchieved
                    ? 'bg-emerald-600'
                    : 'bg-gradient-to-r from-blue-700 to-sky-500'
                }`}
                style={{ width: `${goalStats.percentage}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              {goalStats.isAchieved ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  অভিনন্দন! আজকের পড়ার লক্ষ্য অর্জিত হয়েছে।
                </span>
              ) : (
                <span className="text-slate-600 tabular-nums">
                  লক্ষ্য পূরণে আরও <strong>{goalStats.remaining} {unitLabel}</strong> বাকি আছে।
                </span>
              )}
              <span className="text-slate-500">
                {studyGoal.goalType === 'minutes'
                  ? 'ফোকাস সেশন শেষ হলে স্বয়ংক্রিয়ভাবে যুক্ত হয়'
                  : 'কারিকুলাম টিক দিলে বা +১ বাটনে যুক্ত হয়'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Step Guide for Students */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900">
          শিক্ষার্থীদের জন্য পমোডোরো পদ্ধতি ব্যবহারের ৪টি সহজ ধাপ
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono-tabular text-xs font-bold text-blue-700">০১. লক্ষ্য ঠিক করা</p>
            <p className="mt-1.5 text-sm text-slate-700">
              সেশন শুরুর আগে ঠিক করো কোন ৫টি অঙ্ক বা কয়টি ইংরেজি নিয়ম আজ শেষ করবে।
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono-tabular text-xs font-bold text-blue-700">০২. ২৫ মিনিট মনোযোগ</p>
            <p className="mt-1.5 text-sm text-slate-700">
              টাইমার চলাকালীন টিভি, গেম বা অন্য কাজে মনোযোগ না দিয়ে শুধু বই-খাতায় মন দাও।
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono-tabular text-xs font-bold text-emerald-700">০৩. ৫ মিনিট বিরতি</p>
            <p className="mt-1.5 text-sm text-slate-700">
              ঘণ্টা বাজলে পড়া থামিয়ে ৫ মিনিট হাঁটাহাঁটি করো বা পানি পান করে মস্তিষ্ককে সতেজ রাখো।
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono-tabular text-xs font-bold text-emerald-700">০৪. ৪ সেশন পর বড় বিরতি</p>
            <p className="mt-1.5 text-sm text-slate-700">
              টানা ৪টি পমোডোরো শেষ হলে ১৫ মিনিট বিশ্রাম নাও—এতে দীর্ঘ সময় পড়লেও ক্লান্তি আসবে না।
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
