import { Phone } from 'lucide-react';
import type { WorkspaceTab } from '../types/academy';

interface FooterProps {
  onSelectTab: (tab: WorkspaceTab) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  const jumpTo = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    const el = document.getElementById('study-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="border-t border-slate-800 bg-[#0a1120] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-white/20">
              <img
                src="/assets/aistudio/1797736861872_47dcd4d0.jpg"
                alt="জাকারিয়া একাডেমি লোগো"
                className="h-full w-full object-contain scale-[1.45] mix-blend-multiply"
              />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">জাকারিয়া একাডেমি</p>
              <p className="mt-1 text-xs text-slate-400">
                কে এম জাকারিয়া · শ্রেণি ৫–৮ গণিত ও ইংরেজি · এনসিটিবি পাঠ্যক্রম
              </p>
              <a
                href="tel:01817835353"
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 tabular-nums hover:text-amber-200"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                01817835353
              </a>
            </div>
          </div>

          <nav
            aria-label="ফুটার লিংক"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => jumpTo('curriculum')}
              className="whitespace-nowrap transition-colors hover:text-amber-300"
            >
              এনসিটিবি পাঠ্যক্রম
            </button>
            <button
              type="button"
              onClick={() => jumpTo('materials')}
              className="whitespace-nowrap transition-colors hover:text-amber-300"
            >
              পড়ার উপকরণ
            </button>
            <button
              type="button"
              onClick={() => jumpTo('pomodoro')}
              className="whitespace-nowrap transition-colors hover:text-amber-300"
            >
              পমোডোরো টাইমার
            </button>
            <button
              type="button"
              onClick={() => jumpTo('enroll')}
              className="whitespace-nowrap transition-colors hover:text-amber-300"
            >
              ভর্তি তথ্য
            </button>
            <button
              type="button"
              onClick={() => jumpTo('admin')}
              className="whitespace-nowrap transition-colors hover:text-amber-300"
            >
              অ্যাডমিন প্যানেল
            </button>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} জাকারিয়া একাডেমি। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>সঠিক দিকনির্দেশনায়, নিশ্চিত অগ্রগতি।</p>
        </div>
      </div>
    </footer>
  );
}
