import { Menu, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { WorkspaceTab } from '../types/academy';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'curriculum', label: 'পাঠ্যক্রম' },
  { id: 'materials', label: 'পড়ার উপকরণ' },
  { id: 'pomodoro', label: 'পমোডোরো' },
  { id: 'enroll', label: 'ভর্তি ও যোগাযোগ' },
  { id: 'admin', label: 'অ্যাডমিন' },
];

export function Header({ activeTab, onSelectTab }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    const workspaceEl = document.getElementById('study-workspace');
    if (workspaceEl) {
      workspaceEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-slate-200/90 bg-white/95 text-slate-900 shadow-sm backdrop-blur-md'
          : 'border-b border-white/10 bg-[#0a1120]/90 text-white backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className={`inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 ${
            scrolled
              ? 'text-slate-900 focus-visible:outline-blue-700'
              : 'text-white focus-visible:outline-amber-400'
          }`}
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-white/25 shadow-xs">
            <img
              src="/assets/aistudio/1797736861872_47dcd4d0.jpg"
              alt="জাকারিয়া একাডেমি লোগো"
              className="h-full w-full object-cover object-[50%_36%] scale-[1.8] mix-blend-multiply"
            />
          </span>
          <span>জাকারিয়া একাডেমি</span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  scrolled
                    ? isActive
                      ? 'text-blue-700 font-semibold focus-visible:outline-blue-700'
                      : 'text-slate-600 hover:text-slate-900 focus-visible:outline-blue-700'
                    : isActive
                      ? 'text-amber-300 font-semibold focus-visible:outline-amber-400'
                      : 'text-slate-300 hover:text-white focus-visible:outline-amber-400'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="header-active-indicator"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full ${
                      scrolled ? 'bg-blue-700' : 'bg-amber-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('enroll')}
            className={`hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              scrolled
                ? 'bg-slate-900 text-white hover:bg-blue-700 focus-visible:outline-slate-900'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300 focus-visible:outline-amber-400'
            }`}
          >
            ভর্তি আবেদন
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors md:hidden ${
              scrolled
                ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                : 'border-white/20 text-white hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="মোবাইল নেভিগেশন"
          className={`border-t px-4 py-3 md:hidden ${
            scrolled
              ? 'border-slate-200 bg-white'
              : 'border-white/10 bg-[#0d1629]'
          }`}
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full rounded-lg px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                    scrolled
                      ? isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                      : isActive
                        ? 'bg-white/10 text-amber-300 font-semibold'
                        : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
