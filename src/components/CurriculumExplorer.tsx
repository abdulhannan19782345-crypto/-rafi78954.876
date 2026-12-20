import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { ClassLevel, CurriculumChapter, SubjectId } from '../types/academy';
import {
  CLASS_LABELS,
  SUBJECT_LABELS,
  calculateCurriculumProgress,
  filterChapters,
} from '../utils/studyLogic';

interface CurriculumExplorerProps {
  chapters: CurriculumChapter[];
  selectedClass: ClassLevel;
  completedIds: string[];
  onToggleComplete: (chapterId: string) => void;
  onStartSubjectStudy: (subject: SubjectId) => void;
}

export function CurriculumExplorer({
  chapters,
  selectedClass,
  completedIds,
  onToggleComplete,
  onStartSubjectStudy,
}: CurriculumExplorerProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');

  const visibleChapters = filterChapters(chapters, selectedClass, subjectFilter);
  const progress = calculateCurriculumProgress(chapters, completedIds, selectedClass);
  const mathProgress = calculateCurriculumProgress(chapters, completedIds, selectedClass, 'math');
  const engProgress = calculateCurriculumProgress(chapters, completedIds, selectedClass, 'english');
  const completedSet = new Set(completedIds);

  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - progress.percentage / 100);
  const allDone = progress.percentage === 100 && progress.totalCount > 0;

  return (
    <section aria-labelledby="curriculum-heading" className="space-y-7">
      {/* Header & Interactive Subject Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)
          </p>
          <h2 id="curriculum-heading" className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {CLASS_LABELS[selectedClass]} — গণিত ও ইংরেজি পাঠ্যক্রম
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            প্রতিটি অধ্যায়ের মূল শিখনফল দেখে পড়া শেষ হলে টিক দিন এবং সরাসরি অনুশীলন শুরু করুন।
          </p>
        </div>

        <div
          role="group"
          aria-label="বিষয় ফিল্টার"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: 'সকল বিষয়' },
              { id: 'math', label: 'গণিত' },
              { id: 'english', label: 'ইংরেজি' },
            ] as const
          ).map((item) => {
            const active = subjectFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubjectFilter(item.id)}
                className={`relative rounded-lg px-4 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-white font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="curriculum-subject-filter"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                    className="absolute inset-0 rounded-lg bg-slate-900 shadow-xs"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Elevated Progress Dashboard Banner */}
      <div
        className={`rounded-2xl border p-6 shadow-sm transition-colors ${
          allDone
            ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70'
            : 'border-slate-200/90 bg-white'
        }`}
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Circular Gauge */}
          <div className="flex items-center gap-5 lg:col-span-5">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg
                width="96"
                height="96"
                viewBox="0 0 96 96"
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke={allDone ? '#059669' : '#1d4ed8'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono-tabular text-lg font-bold text-slate-900">
                {progress.percentage}%
              </span>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">
                {CLASS_LABELS[selectedClass]} সামগ্রিক অগ্রগতি
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
                {progress.completedCount} / {progress.totalCount} অধ্যায়
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                {allDone
                  ? 'সব অধ্যায় সম্পন্ন হয়েছে — এবার রিভিশন ও কুইজে দক্ষ হও!'
                  : `আরও ${progress.totalCount - progress.completedCount}টি অধ্যায় বাকি আছে`}
              </p>
            </div>
          </div>

          {/* Subject Breakdown Bars */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-blue-800">গণিত (Math)</span>
                <span className="font-mono-tabular text-xs font-bold text-slate-700">
                  {mathProgress.completedCount}/{mathProgress.totalCount} ({mathProgress.percentage}%)
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-500"
                  style={{ width: `${mathProgress.percentage}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-emerald-800">ইংরেজি (English)</span>
                <span className="font-mono-tabular text-xs font-bold text-slate-700">
                  {engProgress.completedCount}/{engProgress.totalCount} ({engProgress.percentage}%)
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${engProgress.percentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Accessible Primary Progressbar */}
        <div
          role="progressbar"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="সিলেবাস অগ্রগতি"
          className="sr-only"
        />
      </div>

      {/* Chapters Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {visibleChapters.map((chapter, idx) => {
          const isCompleted = completedSet.has(chapter.id);
          const isMath = chapter.subject === 'math';
          return (
            <motion.article
              key={chapter.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
              className={`group flex flex-col justify-between rounded-2xl border p-6 transition-all duration-200 ${
                isCompleted
                  ? 'border-emerald-300 bg-gradient-to-br from-emerald-50/60 to-white shadow-xs'
                  : 'border-slate-200/90 bg-white shadow-xs hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      aria-hidden="true"
                      className={`flex h-11 w-11 items-center justify-center rounded-xl font-mono-tabular text-sm font-bold shrink-0 ${
                        isMath
                          ? 'bg-blue-700 text-white shadow-xs shadow-blue-700/20'
                          : 'bg-emerald-700 text-white shadow-xs shadow-emerald-700/20'
                      }`}
                    >
                      {String(chapter.chapterNumber).padStart(2, '0')}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        <span className={isMath ? 'font-semibold text-blue-700' : 'font-semibold text-emerald-700'}>
                          {SUBJECT_LABELS[chapter.subject]}
                        </span>
                        <span aria-hidden="true" className="mx-1.5 text-slate-300">
                          ·
                        </span>
                        <span>{chapter.competencyUnit}</span>
                      </p>
                      <h3 className="mt-0.5 text-lg font-bold text-slate-900 leading-snug">
                        {chapter.titleBn}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleComplete(chapter.id)}
                    aria-pressed={isCompleted}
                    aria-label={`${chapter.titleBn} সম্পন্ন হিসেবে চিহ্নিত করুন`}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                      isCompleted
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        সম্পন্ন
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                        বাকি আছে
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-1.5 pl-14.5 text-xs font-medium text-slate-500 font-display">
                  {chapter.titleEn}
                </p>

                <ul className="mt-4 space-y-2 text-sm text-slate-700">
                  {chapter.learningOutcomes.map((outcome, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${
                          isMath ? 'bg-blue-600' : 'bg-emerald-600'
                        }`}
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  প্রস্তাবিত সেশন: {chapter.estimatedSessions}টি পমোডোরো
                </span>

                <button
                  type="button"
                  onClick={() => onStartSubjectStudy(chapter.subject)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isMath
                      ? 'text-blue-700 hover:bg-blue-50 hover:text-blue-800'
                      : 'text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  পড়া শুরু করুন
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
