import { Pause, Play, Timer } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CurriculumExplorer } from './components/CurriculumExplorer';
import { EnrollmentSection } from './components/EnrollmentSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PomodoroTimer } from './components/PomodoroTimer';
import { StudyCelebration, type CelebrationEvent } from './components/StudyCelebration';
import { StudyMaterialsHub } from './components/StudyMaterialsHub';
import { WorkspaceBar } from './components/WorkspaceBar';
import { NCTB_CURRICULUM } from './data/nctbCurriculum';
import type {
  ClassLevel,
  DailyStudyGoal,
  PomodoroPhase,
  PomodoroPreset,
  PomodoroSessionLog,
  StudyGoalType,
  SubjectId,
  WorkspaceTab,
} from './types/academy';
import {
  POMODORO_PRESETS,
  calculateCurriculumProgress,
  calculateTodayFocusMinutes,
  formatCountdown,
  getNextPomodoroPhase,
  getPhaseDurationSeconds,
  shouldTriggerChapterCelebration,
  type ChapterCelebrationReason,
} from './utils/studyLogic';

const COMPLETED_CHAPTERS_KEY = 'zakaria_academy_completed_chapters_v1';
const POMODORO_LOGS_KEY = 'zakaria_academy_pomodoro_logs_v1';
const DAILY_GOAL_KEY = 'zakaria_academy_daily_goal_v1';
const DAILY_CHAPTERS_KEY = 'zakaria_academy_daily_chapters_v1';

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch {
    // Audio playback optional when browser blocks autoplay
  }
}

export default function App() {
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(6);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1' || window.location.hash === '#admin') {
        return 'admin';
      }
    }
    return 'curriculum';
  });
  const [activeSubject, setActiveSubject] = useState<SubjectId>('math');

  const [completedChapters, setCompletedChapters] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPLETED_CHAPTERS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['c6-math-1'];
    } catch {
      return ['c6-math-1'];
    }
  });

  // Pomodoro state
  const [preset, setPreset] = useState<PomodoroPreset>(POMODORO_PRESETS[0]);
  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(
    getPhaseDurationSeconds(POMODORO_PRESETS[0], 'focus'),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [topicNote, setTopicNote] = useState('বীজগণিত ও অনুশীলনী সমাধান');

  const [pomodoroLogs, setPomodoroLogs] = useState<PomodoroSessionLog[]>(() => {
    try {
      const raw = localStorage.getItem(POMODORO_LOGS_KEY);
      return raw ? (JSON.parse(raw) as PomodoroSessionLog[]) : [];
    } catch {
      return [];
    }
  });

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todayLogs = pomodoroLogs.filter((l) => l.completedAtIso.startsWith(todayPrefix));
  const todayFocusMinutes = calculateTodayFocusMinutes(pomodoroLogs, todayPrefix);

  const [studyGoal, setStudyGoal] = useState<DailyStudyGoal>(() => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(DAILY_GOAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DailyStudyGoal;
        if (parsed && parsed.targetValue >= 1) {
          return { ...parsed, dateIso: today };
        }
      }
    } catch {
      // ignore
    }
    return { dateIso: today, goalType: 'minutes', targetValue: 50 };
  });

  const [todayChaptersDone, setTodayChaptersDone] = useState<number>(() => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(DAILY_CHAPTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { dateIso: string; count: number };
        if (parsed.dateIso === today && typeof parsed.count === 'number') {
          return Math.max(0, parsed.count);
        }
      }
    } catch {
      // ignore
    }
    return 0;
  });

  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);

  const classProgress = calculateCurriculumProgress(
    NCTB_CURRICULUM,
    completedChapters,
    selectedClass,
  );

  const triggerCelebration = useCallback(
    (reason: ChapterCelebrationReason) => {
      if (soundEnabled) {
        playGentleChime();
      }
      setCelebration({
        id: Date.now(),
        reason,
        targetValue: studyGoal.targetValue,
        classLevel: selectedClass,
      });
    },
    [selectedClass, soundEnabled, studyGoal.targetValue],
  );

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const persistDailyChaptersCount = (nextCount: number) => {
    const safeCount = Math.max(0, nextCount);
    setTodayChaptersDone(safeCount);
    try {
      localStorage.setItem(
        DAILY_CHAPTERS_KEY,
        JSON.stringify({ dateIso: todayPrefix, count: safeCount }),
      );
    } catch {
      // Ignore storage error
    }
    return safeCount;
  };

  const handleUpdateStudyGoal = (goalType: StudyGoalType, targetValue: number) => {
    const updated: DailyStudyGoal = {
      dateIso: todayPrefix,
      goalType,
      targetValue: Math.max(1, Math.floor(targetValue)),
    };
    setStudyGoal(updated);
    try {
      localStorage.setItem(DAILY_GOAL_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage error
    }
  };

  const handleIncrementTodayChapters = () => {
    const prevCount = todayChaptersDone;
    const nextCount = persistDailyChaptersCount(prevCount + 1);
    const check = shouldTriggerChapterCelebration({
      goal: studyGoal,
      prevTodayChapters: prevCount,
      nextTodayChapters: nextCount,
      prevClassCompleted: classProgress.completedCount,
      nextClassCompleted: classProgress.completedCount,
      classTotal: classProgress.totalCount,
    });
    if (check.trigger && check.reason) {
      triggerCelebration(check.reason);
    }
  };

  const handleToggleChapterComplete = (chapterId: string) => {
    const wasCompleted = completedChapters.includes(chapterId);
    const nextCompletedChapters = wasCompleted
      ? completedChapters.filter((id) => id !== chapterId)
      : [...completedChapters, chapterId];

    setCompletedChapters(nextCompletedChapters);
    try {
      localStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(nextCompletedChapters));
    } catch {
      // Ignore storage error
    }

    const prevTodayCount = todayChaptersDone;
    const nextTodayCount = persistDailyChaptersCount(prevTodayCount + (wasCompleted ? -1 : 1));
    const nextClassProgress = calculateCurriculumProgress(
      NCTB_CURRICULUM,
      nextCompletedChapters,
      selectedClass,
    );

    const check = shouldTriggerChapterCelebration({
      goal: studyGoal,
      prevTodayChapters: prevTodayCount,
      nextTodayChapters: nextTodayCount,
      prevClassCompleted: classProgress.completedCount,
      nextClassCompleted: nextClassProgress.completedCount,
      classTotal: classProgress.totalCount,
    });
    if (check.trigger && check.reason) {
      triggerCelebration(check.reason);
    }
  };

  const completeCurrentPhase = useCallback(() => {
    if (soundEnabled) {
      playGentleChime();
    }

    if (phase === 'focus') {
      const newLog: PomodoroSessionLog = {
        id: `pom-${Date.now()}`,
        completedAtIso: new Date().toISOString(),
        classLevel: selectedClass,
        subject: activeSubject,
        topicTitle: topicNote.trim() || 'নিয়মিত পড়াশোনা',
        focusMinutes: preset.focusMinutes,
      };
      setPomodoroLogs((prev) => {
        const next = [newLog, ...prev];
        try {
          localStorage.setItem(POMODORO_LOGS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
    }

    const { nextPhase, nextCycleCount } = getNextPomodoroPhase(phase, cycleCount, preset);
    setCycleCount(nextCycleCount);
    setPhase(nextPhase);
    setSecondsLeft(getPhaseDurationSeconds(preset, nextPhase));
    setIsRunning(false);
  }, [activeSubject, cycleCount, phase, preset, selectedClass, soundEnabled, topicNote]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          completeCurrentPhase();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, completeCurrentPhase]);

  const handleSelectPreset = (nextPreset: PomodoroPreset) => {
    setIsRunning(false);
    setPreset(nextPreset);
    setPhase('focus');
    setCycleCount(0);
    setSecondsLeft(getPhaseDurationSeconds(nextPreset, 'focus'));
  };

  const handleSelectPhase = (nextPhase: PomodoroPhase) => {
    setIsRunning(false);
    setPhase(nextPhase);
    setSecondsLeft(getPhaseDurationSeconds(preset, nextPhase));
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(getPhaseDurationSeconds(preset, phase));
  };

  const handleStartSubjectStudy = (subject: SubjectId) => {
    setActiveSubject(subject);
    setActiveTab('materials');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6fb] text-slate-900">
      <Header activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1">
        <HeroSection onStartStudying={setActiveTab} />

        <div id="study-workspace" className="scroll-mt-20">
          <WorkspaceBar
            selectedClass={selectedClass}
            onSelectClass={setSelectedClass}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            completedChaptersCount={classProgress.completedCount}
            totalChaptersCount={classProgress.totalCount}
            todayFocusMinutes={todayFocusMinutes}
          />

          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === 'curriculum' && (
                  <CurriculumExplorer
                    chapters={NCTB_CURRICULUM}
                    selectedClass={selectedClass}
                    completedIds={completedChapters}
                    onToggleComplete={handleToggleChapterComplete}
                    onStartSubjectStudy={handleStartSubjectStudy}
                  />
                )}

                {activeTab === 'materials' && (
                  <StudyMaterialsHub
                    selectedClass={selectedClass}
                    activeSubject={activeSubject}
                    onSelectSubject={setActiveSubject}
                  />
                )}

                {activeTab === 'pomodoro' && (
                  <PomodoroTimer
                    preset={preset}
                    phase={phase}
                    secondsLeft={secondsLeft}
                    totalPhaseSeconds={getPhaseDurationSeconds(preset, phase)}
                    isRunning={isRunning}
                    soundEnabled={soundEnabled}
                    selectedClass={selectedClass}
                    selectedSubject={activeSubject}
                    topicNote={topicNote}
                    todayLogs={todayLogs}
                    todayFocusMinutes={todayFocusMinutes}
                    studyGoal={studyGoal}
                    todayChaptersDone={todayChaptersDone}
                    onSelectPreset={handleSelectPreset}
                    onSelectPhase={handleSelectPhase}
                    onToggleRun={() => setIsRunning((prev) => !prev)}
                    onReset={handleResetTimer}
                    onSkipPhase={completeCurrentPhase}
                    onToggleSound={() => setSoundEnabled((prev) => !prev)}
                    onTopicNoteChange={setTopicNote}
                    onSelectSubject={setActiveSubject}
                    onUpdateStudyGoal={handleUpdateStudyGoal}
                    onIncrementTodayChapters={handleIncrementTodayChapters}
                  />
                )}

                {activeTab === 'enroll' && (
                  <EnrollmentSection onOpenAdmin={() => setActiveTab('admin')} />
                )}

                {activeTab === 'admin' && <AdminPanel />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Compact Persistent Mini-Pomodoro Control when timer is active outside Pomodoro tab */}
      {isRunning && activeTab !== 'pomodoro' && (
        <div
          role="region"
          aria-label="চলমান পমোডোরো টাইমার"
          className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-xl border border-slate-300 bg-slate-900 px-4 py-2.5 text-white shadow-lg"
        >
          <Timer className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setActiveTab('pomodoro')}
            className="font-mono-tabular text-sm font-bold hover:underline"
          >
            {formatCountdown(secondsLeft)}
          </button>
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            aria-label={isRunning ? 'টাইমার বিরতি দিন' : 'টাইমার চালু করুন'}
            className="rounded-md bg-slate-800 p-1.5 text-white hover:bg-slate-700"
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      )}

      <StudyCelebration celebration={celebration} onDismiss={dismissCelebration} />

      <Footer onSelectTab={setActiveTab} />
    </div>
  );
}
