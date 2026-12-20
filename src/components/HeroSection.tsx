import { ArrowRight, BookOpen, Clock, GraduationCap, Phone, Award } from 'lucide-react';
import { motion } from 'motion/react';
import type { WorkspaceTab } from '../types/academy';
import { ApplicationForm } from './ApplicationForm';

interface HeroSectionProps {
  onStartStudying: (tab: WorkspaceTab) => void;
}

const PILLARS = [
  {
    index: '01',
    icon: BookOpen,
    accent: 'text-amber-300',
    title: 'এনসিটিবি কারিকুলাম',
    desc: '৫ম থেকে ৮ম শ্রেণির বোর্ড বইয়ের প্রতিটি অধ্যায়ের শিখনফল ও অনুশীলন তালিকা।',
  },
  {
    index: '02',
    icon: GraduationCap,
    accent: 'text-sky-300',
    title: 'বেসিক ও সমস্যা সমাধান',
    desc: 'গণিতের সূত্র-উদাহরণ এবং ইংরেজি Grammar, Vocabulary ও Writing গাইড।',
  },
  {
    index: '03',
    icon: Clock,
    accent: 'text-emerald-300',
    title: 'পমোডোরো ফোকাস মেথড',
    desc: '২৫ মিনিট মনোযোগী পড়া ও ৫ মিনিট বিরতির বৈজ্ঞানিক টাইমার ও দৈনিক লগ।',
  },
  {
    index: '04',
    icon: Award,
    accent: 'text-amber-300',
    title: '৩+ বছরের অভিজ্ঞতা',
    desc: 'বাসায় সুবিধাজনক পরিবেশে এবং ছোট ব্যাচে প্রতিটি শিক্ষার্থীর প্রতি নিবিড় যত্ন।',
  },
];

export function HeroSection({ onStartStudying }: HeroSectionProps) {
  const scrollToWorkspace = (tab: WorkspaceTab) => {
    onStartStudying(tab);
    const el = document.getElementById('study-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden hero-blueprint-surface text-white"
    >
      {/* Generated Blueprint Architectural Backdrop */}
      <img
        src="/src/assets/images/hero_blueprint_backdrop_1797746062320.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-left opacity-40 mix-blend-screen"
      />

      {/* Contrast Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a1120]/70 via-[#0a1120]/55 to-[#0a1120]/95"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline + CTAs + Mentor Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-8 lg:col-span-6"
          >
            <div>
              <p className="text-sm font-medium tracking-wide text-amber-300">
                ক্লাস ৫ থেকে ৮ · গণিত ও ইংরেজি · এনসিটিবি পাঠ্যক্রম
              </p>

              <h1
                className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.95rem]"
                style={{ textWrap: 'balance', lineHeight: 1.2 }}
              >
                গণিতে ভয় নয়,{' '}
                <span className="text-amber-300">আত্মবিশ্বাস</span> ও ইংরেজিতে দৃঢ় ভিত্তি
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                ভর্তির জন্য প্রথমেই পাশের সহজ আবেদন ফরমটি পূরণ করুন। জমা দিলে অ্যাডমিন আপনার
                মোবাইল নাম্বারে ফোন দিয়ে বিস্তারিত জিজ্ঞাসা ও ভর্তি নিশ্চিত করবেন।
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToWorkspace('materials')}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/15 whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  পড়াশোনা শুরু করুন
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToWorkspace('pomodoro')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm whitespace-nowrap shrink-0 transition-all duration-150 hover:border-white/35 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Clock className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  পমোডোরো টাইমার
                </button>
              </div>
            </div>

            {/* Refined Mentor & Academy Spotlight */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-white/30">
                    <img
                      src="/assets/aistudio/1797736861872_47dcd4d0.jpg"
                      alt="জাকারিয়া একাডেমি — Zakaria Academy লোগো"
                      className="h-full w-full object-contain scale-[1.42] mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-sky-300">পরিচালনা ও তত্ত্বাবধান</p>
                    <p className="mt-0.5 text-lg font-bold text-white">কে এম জাকারিয়া</p>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                      সহকারী শিক্ষক (সরকারি প্রাথমিক বিদ্যালয়) · প্রাক্তন LGED
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      জেনেটিক ইঞ্জিনিয়ারিং এন্ড বায়োটেকনোলজি (অনার্স, মাস্টার্স), রাবি
                    </p>
                  </div>
                </div>

                <a
                  href="tel:01817835353"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/15 px-4 py-2.5 text-sm font-bold text-amber-200 tabular-nums whitespace-nowrap shrink-0 transition-colors hover:bg-amber-400 hover:text-slate-950 self-start sm:self-center"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  01817835353
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Elevated Crisp Invitation Admission Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-2xl shadow-slate-950/50 ring-1 ring-white/20 sm:p-7">
              <div className="mb-5 border-b border-slate-100 pb-4">
                <p className="text-xs font-semibold text-blue-700">
                  ধাপ ১ · সহজ প্রাথমিক আবেদন
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                  ভর্তি আবেদন ফরম
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  শুধু নাম, মোবাইল নাম্বার, বাবার নাম ও মায়ের নাম দিন। অ্যাডমিন লগইন করে আবেদন ও
                  ডিলিট করা আবেদনের তথ্য দেখতে পারবেন এবং ফোন দিয়ে জিজ্ঞাসা করবেন।
                </p>
              </div>

              <ApplicationForm
                idPrefix="hero-apply"
                compact
                onOpenAdmin={() => scrollToWorkspace('admin')}
              />
            </div>
          </motion.div>
        </div>

        {/* Architectural Hairline-Divided 4-Column Pillar Strip */}
        <div className="mt-12 grid grid-cols-1 divide-y divide-white/10 rounded-2xl border border-white/12 bg-white/[0.04] backdrop-blur-sm sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.index}
                className="group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-white/[0.04] sm:border-b sm:border-white/10 lg:border-b-0"
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-2 text-sm font-bold ${pillar.accent}`}>
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{pillar.title}</span>
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-400">
                    {pillar.index}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
