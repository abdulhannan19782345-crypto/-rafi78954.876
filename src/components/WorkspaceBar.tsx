import { BookOpen, Clock, GraduationCap, PhoneCall } from 'lucide-react';
import { motion } from 'motion/react';
import type { ComponentType } from 'react';
import type { ClassLevel, WorkspaceTab } from '../types/academy';
import { CLASS_LABELS } from '../utils/studyLogic';

interface WorkspaceBarProps {
  selectedClass: ClassLevel;
  onSelectClass: (cls: ClassLevel) => void;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  completedChaptersCount: number;
  totalChaptersCount: number;
  todayFocusMinutes: number;
}

const TABS: {
  id: WorkspaceTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'curriculum', label: 'এনসিটিবি কারিকুলাম', icon: BookOpen },
  { id: 'materials', label: 'পড়াশোনার ম্যাটেরিয়াল', icon: GraduationCap },
  { id: 'pomodoro', label: 'পমোডোরো মেথড', icon: Clock },
  { id: 'enroll', label: 'ভর্তি ও টিউশন', icon: PhoneCall },
];

const CLASSES: ClassLevel[] = [5, 6, 7, 8];

export function WorkspaceBar({
  selectedClass,
  onSelectClass,
  activeTab,
  onSelectTab,
  completedChaptersCount,
  totalChaptersCount,
  todayFocusMinutes,
}: WorkspaceBarProps) {
  const pct =
    totalChaptersCount > 0
      ? Math.round((completedChaptersCount / totalChaptersCount) * 100)
      : 0;
  const miniRadius = 11;
  const miniCirc = 2 * Math.PI * miniRadius;
  const miniOffset = miniCirc * (1 - pct / 100);

  return (
    <div className="border-b border-slate-200/90 bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        {/* Top Control Row: Class Selector & Mini Progress Gauge */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-slate-800">শ্রেণি নির্বাচন:</span>
            <div
              role="group"
              aria-label="শ্রেণি নির্বাচন"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
            >
              {CLASSES.map((cls) => {
                const active = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => onSelectClass(cls)}
                    aria-pressed={active}
                    className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      active
                        ? 'text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="class-selector-active"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                        className="absolute inset-0 rounded-lg bg-slate-900 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{CLASS_LABELS[cls]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unboxed inline metadata with compact SVG progress gauge */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 tabular-nums">
            <div className="inline-flex items-center gap-2">
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                className="-rotate-90 shrink-0"
                aria-hidden="true"
              >
                <circle
                  cx="14"
                  cy="14"
                  r={miniRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="3"
                />
                <circle
                  cx="14"
                  cy="14"
                  r={miniRadius}
                  fill="none"
                  stroke={pct === 100 && totalChaptersCount > 0 ? '#059669' : '#1d4ed8'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={miniCirc}
                  strokeDashoffset={miniOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span>
                সম্পন্ন অধ্যায়:{' '}
                <strong className="font-semibold text-slate-900">
                  {completedChaptersCount}/{totalChaptersCount}
                </strong>
              </span>
            </div>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              আজকের মনোযোগ:{' '}
              <strong className="font-semibold text-emerald-700">
                {todayFocusMinutes} মিনিট
              </strong>
            </span>
          </div>
        </div>

        {/* Underline Workspace Navigation Tabs */}
        <div
          role="tablist"
          aria-label="অধ্যয়ন বিভাগ"
          className="no-scrollbar mt-5 flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-1 sm:gap-2"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectTab(tab.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                  isActive
                    ? 'text-blue-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-blue-700' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="workspace-tab-underline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-t-full bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
