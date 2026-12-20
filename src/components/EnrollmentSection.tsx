import { Home, Lock, PhoneCall, Users } from 'lucide-react';
import { ApplicationForm } from './ApplicationForm';

interface EnrollmentSectionProps {
  onOpenAdmin?: () => void;
}

export function EnrollmentSection({ onOpenAdmin }: EnrollmentSectionProps) {
  return (
    <section aria-labelledby="enroll-heading" className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            ব্যক্তিগত যত্ন ও নিয়মিত মূল্যায়ন
          </p>
          <h2 id="enroll-heading" className="mt-1 text-2xl font-bold text-slate-900">
            প্রাথমিক ভর্তি আবেদন ও শিক্ষক পরিচিতি
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            ভর্তির জন্য প্রথমে শুধু নাম, মোবাইল নাম্বার, বাবার নাম ও মায়ের নাম দিয়ে আবেদন করুন।
            অ্যাডমিন আপনার সাথে ফোনে কথা বলে বিস্তারিত নিশ্চিত করবেন।
          </p>
        </div>

        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:self-auto"
          >
            <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            অ্যাডমিন প্যানেল (আবেদন দেখুন)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Dark-Navy Teacher Profile Spotlight */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#0a1120] text-white shadow-xl">
            <div className="relative h-52 w-full overflow-hidden">
              <img
                src="/src/assets/images/hero_student_study_1795956122993.jpg"
                alt="গণিত ও ইংরেজি পড়াশোনায় মনোযোগী শিক্ষার্থী"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a1120] via-[#0a1120]/45 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 pt-3">
              <div>
                <p className="text-xs font-semibold text-amber-300">অভিজ্ঞ মেন্টর ও শিক্ষক</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">কে এম জাকারিয়া</h3>
                <p className="mt-1 text-sm font-medium text-sky-300">
                  সহকারী শিক্ষক (সরকারি প্রাথমিক বিদ্যালয়)
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  প্রাক্তন: স্থানীয় সরকার প্রকৌশল অধিদপ্তর (LGED)
                </p>

                <div className="mt-4 border-t border-white/10 pt-4 text-sm text-slate-200 space-y-2">
                  <p>
                    <strong className="text-white">শিক্ষাগত যোগ্যতা:</strong> জেনেটিক ইঞ্জিনিয়ারিং
                    এন্ড বায়োটেকনোলজি (অনার্স, মাস্টার্স), রাজশাহী বিশ্ববিদ্যালয়
                  </p>
                  <p>
                    <strong className="text-white">অভিজ্ঞতা:</strong> ৩+ বছরের শিক্ষকতার অভিজ্ঞতা
                    (শ্রেণি ৫ থেকে ৮, গণিত ও ইংরেজি)
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
                    <Home className="mt-0.5 h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-white">বাসায় পড়ানো</p>
                      <p className="text-xs text-slate-300">সুবিধাজনক পরিবেশে একক নিবিড় তত্ত্বাবধান</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
                    <Users className="mt-0.5 h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-white">ছোট ব্যাচে পড়ানো</p>
                      <p className="text-xs text-slate-300">সীমিত শিক্ষার্থী, প্রতিটি প্রশ্নের আলাদা যত্ন</p>
                    </div>
                  </div>
                </div>
              </div>

              <a
                href="tel:01817835353"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-base font-bold text-slate-950 tabular-nums transition-all duration-150 hover:-translate-y-0.5 hover:bg-amber-300"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                সরাসরি কল করুন: 01817835353
              </a>
            </div>
          </div>
        </div>

        {/* Right: Simple 4-Field Admission Application Form */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7 lg:col-span-7">
          <h3 className="text-lg font-bold text-slate-900">ভর্তি আবেদন ফরম</h3>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            নিচের ৪টি তথ্য সঠিকভাবে পূরণ করে জমা দিন। আবেদন জমা হলে অ্যাডমিন ফোনে যোগাযোগ করে
            বাকি তথ্য জেনে নেবেন।
          </p>

          <ApplicationForm idPrefix="enroll-apply" />

          <p className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500">
            শিক্ষার্থী ও অভিভাবকদের তথ্য সম্পূর্ণ নিরাপদ রাখা হয় এবং শুধুমাত্র অ্যাডমিন লগইন করে
            আবেদন ও ডিলিট করা আবেদনের রেকর্ড দেখতে পারেন।
          </p>
        </div>
      </div>
    </section>
  );
}
