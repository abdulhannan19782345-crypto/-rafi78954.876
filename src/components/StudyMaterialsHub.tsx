import { BookOpenCheck, CheckCircle2, ChevronDown, ChevronUp, RotateCw, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  GRAMMAR_TOPICS,
  MATH_FORMULAS,
  PRACTICE_QUESTIONS,
  VOCAB_CARDS,
  WRITING_GUIDES,
} from '../data/studyMaterials';
import type { ClassLevel, SubjectId } from '../types/academy';
import { CLASS_LABELS, evaluateQuizAnswers } from '../utils/studyLogic';
import { MathConceptVisualizer } from './MathConceptVisualizer';

interface StudyMaterialsHubProps {
  selectedClass: ClassLevel;
  activeSubject: SubjectId;
  onSelectSubject: (subject: SubjectId) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function StudyMaterialsHub({
  selectedClass,
  activeSubject,
  onSelectSubject,
}: StudyMaterialsHubProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [masteredVocab, setMasteredVocab] = useState<string[]>([]);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const mathFormulas = MATH_FORMULAS[selectedClass];
  const grammarTopics = GRAMMAR_TOPICS.filter((g) => g.classLevel === selectedClass);
  const vocabCards = VOCAB_CARDS.filter((v) => v.classLevel === selectedClass);
  const writingGuide =
    WRITING_GUIDES.find((w) => w.classLevel === selectedClass) ??
    WRITING_GUIDES[selectedClass <= 6 ? 0 : 1];

  const scopedQuestions = PRACTICE_QUESTIONS.filter(
    (q) => q.classLevel === selectedClass && q.subject === activeSubject,
  );
  const quizSummary = evaluateQuizAnswers(scopedQuestions, selectedAnswers);
  const quizCompletionPct =
    quizSummary.totalCount > 0
      ? Math.round((quizSummary.answeredCount / quizSummary.totalCount) * 100)
      : 0;

  const masteredInClassCount = vocabCards.filter((c) => masteredVocab.includes(c.id)).length;
  const vocabPct =
    vocabCards.length > 0 ? Math.round((masteredInClassCount / vocabCards.length) * 100) : 0;

  const isMath = activeSubject === 'math';

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      for (const q of scopedQuestions) {
        delete next[q.id];
      }
      return next;
    });
  };

  const toggleFlipCard = (cardId: string) => {
    setFlippedCards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const toggleMasteredVocab = (cardId: string) => {
    setMasteredVocab((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId],
    );
  };

  const toggleSolution = (formulaId: string) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [formulaId]: prev[formulaId] === undefined ? false : !prev[formulaId],
    }));
  };

  return (
    <section aria-labelledby="materials-heading" className="space-y-8">
      {/* Header & Animated Subject Toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={`text-sm font-semibold ${isMath ? 'text-blue-700' : 'text-emerald-700'}`}>
            {CLASS_LABELS[selectedClass]} · অনুশীলন ও নোটস
          </p>
          <h2 id="materials-heading" className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            পড়াশোনার ম্যাটেরিয়াল ও ইন্টারেক্টিভ কুইজ
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            সহজ বাংলা ব্যাখ্যা, ধাপে ধাপে সমাধান এবং তাৎক্ষণিক কুইজের মাধ্যমে প্রস্তুতি যাচাই করো।
          </p>
        </div>

        <div
          role="group"
          aria-label="বিষয় বাছাই"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => onSelectSubject('math')}
            aria-pressed={isMath}
            className={`relative rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
              isMath ? 'text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isMath && (
              <motion.span
                layoutId="materials-subject-toggle"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                className="absolute inset-0 rounded-lg bg-blue-700 shadow-xs"
              />
            )}
            <span className="relative z-10">গণিত (Mathematics)</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectSubject('english')}
            aria-pressed={!isMath}
            className={`relative rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
              !isMath ? 'text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {!isMath && (
              <motion.span
                layoutId="materials-subject-toggle"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                className="absolute inset-0 rounded-lg bg-emerald-700 shadow-xs"
              />
            )}
            <span className="relative z-10">ইংরেজি (English)</span>
          </button>
        </div>
      </div>

      {/* Editorial Dark Subject Overview Banner */}
      <div
        className={`grid grid-cols-1 items-stretch overflow-hidden rounded-2xl text-white shadow-md lg:grid-cols-12 ${
          isMath
            ? 'bg-gradient-to-br from-[#0b152a] via-[#102348] to-[#0f172a]'
            : 'bg-gradient-to-br from-[#091c18] via-[#0c2e26] to-[#0f172a]'
        }`}
      >
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className={`text-xs font-semibold ${isMath ? 'text-amber-300' : 'text-emerald-300'}`}>
              {isMath ? 'গণিতে ভয় নয়, আত্মবিশ্বাস!' : 'ইংরেজি শিখুন, বিশ্বকে জানুন!'}
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold text-white leading-snug">
              {isMath
                ? `${CLASS_LABELS[selectedClass]} গণিত — বেসিক পরিষ্কার ও সমস্যা সমাধান`
                : `${CLASS_LABELS[selectedClass]} ইংরেজি — Grammar, Vocabulary ও Writing`}
            </h3>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300">
              {isMath
                ? 'মুখস্থ নয়—প্রতিটি সূত্রের পেছনের যুক্তি বুঝে নাও। নিচের ভিজ্যুয়াল ল্যাবে সংখ্যা পরিবর্তন করে দেখো এবং উদাহরণগুলো খাতায় অনুশীলন করো।'
                : 'প্রতিদিন অন্তত ৫টি নতুন ইংরেজি শব্দ অর্থ ও বাক্যসহ অনুশীলন করো এবং Grammar-এর মূল গঠন কাঠামো বুঝে নিজেই বাক্য তৈরি করো।'}
            </p>
          </div>

          {/* Unboxed Inline Stats */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs text-slate-300 tabular-nums">
            {isMath ? (
              <>
                <span>
                  গুরুত্বপূর্ণ সূত্র: <strong className="text-white">{mathFormulas.length}টি</strong>
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>
                  অনুশীলন প্রশ্ন: <strong className="text-white">{scopedQuestions.length}টি</strong>
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>
                  কুইজ নির্ভুলতা: <strong className="text-amber-300">{quizSummary.accuracyPct}%</strong>
                </span>
              </>
            ) : (
              <>
                <span>
                  Grammar নিয়ম: <strong className="text-white">{grammarTopics.length}টি</strong>
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>
                  আয়ত্ত শব্দ: <strong className="text-emerald-300">{masteredInClassCount}/{vocabCards.length}</strong>
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>
                  কুইজ নির্ভুলতা: <strong className="text-amber-300">{quizSummary.accuracyPct}%</strong>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="relative min-h-[200px] overflow-hidden bg-slate-900 lg:col-span-5">
          <img
            src={
              isMath
                ? '/src/assets/images/math_english_concepts_1795956123440.jpg'
                : '/src/assets/images/study_english_editorial_1797746061279.jpg'
            }
            alt={
              isMath
                ? 'জ্যামিতি কম্পাস, স্কেল ও গণিত নোটবুকের চিত্র'
                : 'ফাউন্টেন পেন, ক্লাসিক বই ও খোলা ইংরেজি নোটবুকের ছবি'
            }
            referrerPolicy="no-referrer"
            className="h-56 w-full object-cover lg:h-full"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${
              isMath
                ? 'from-[#102348]/70 via-transparent to-transparent'
                : 'from-[#0c2e26]/70 via-transparent to-transparent'
            }`}
          />
        </div>
      </div>

      {/* Subject-Specific Content */}
      {isMath ? (
        <div className="space-y-8">
          {/* Interactive Math Concept Visualizer */}
          <MathConceptVisualizer selectedClass={selectedClass} />

          {/* Formulas & Worked Examples */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900">
              গুরুত্বপূর্ণ সূত্র ও ধাপে ধাপে উদাহরণ
            </h3>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {mathFormulas.map((formula) => {
                const isOpen = expandedSolutions[formula.id] !== false;
                return (
                  <article
                    key={formula.id}
                    className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <h4 className="text-base font-bold text-slate-900">{formula.titleBn}</h4>
                    <div className="mt-3 rounded-xl bg-[#0b1221] px-4 py-4 font-mono-tabular text-sm font-semibold text-amber-300 shadow-inner">
                      {formula.expression}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {formula.usageNoteBn}
                    </p>

                    <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-slate-500">সমাধান করা উদাহরণ</p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {formula.workedExample.problemBn}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSolution(formula.id)}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-100"
                        >
                          {isOpen ? 'লুকান' : 'সমাধান'}
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-3 border-t border-slate-200/70 pt-3">
                          <ol className="space-y-1.5 text-sm text-slate-700">
                            {formula.workedExample.stepsBn.map((step, i) => (
                              <li key={i} className="tabular-nums">
                                {i + 1}. {step}
                              </li>
                            ))}
                          </ol>
                          <p className="mt-3 text-sm font-bold text-emerald-700">
                            উত্তর: {formula.workedExample.answerBn}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Grammar Section */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900">
              প্রয়োজনীয় Grammar নিয়ম ও কাঠামো
            </h3>
            <div className="grid grid-cols-1 gap-5">
              {grammarTopics.map((topic) => (
                <article
                  key={topic.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-lg font-bold text-slate-900">{topic.titleBn}</h4>
                    <span className="font-display text-xs font-semibold text-emerald-700">
                      {topic.titleEn}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {topic.ruleSummaryBn}
                  </p>

                  <div className="mt-3.5 rounded-xl bg-[#091c18] px-4 py-3.5 font-mono-tabular text-xs sm:text-sm font-semibold text-emerald-300">
                    {topic.structureFormula}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {topic.examples.map((ex, i) => (
                      <div key={i} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                        <p className="font-display text-sm font-semibold text-slate-900">{ex.en}</p>
                        <p className="mt-1 text-xs text-slate-600">{ex.bn}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 3D Flip Vocabulary Flashcards */}
          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  শব্দভান্ডার ফ্ল্যাশকার্ড (Vocabulary Flashcards)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  কার্ড উল্টিয়ে অর্থ, সমার্থক শব্দ ও উদাহরণ বাক্য দেখে নাও।
                </p>
              </div>
              <div className="w-full sm:w-52">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600 tabular-nums">
                  <span>আয়ত্ত হয়েছে</span>
                  <span className="font-bold text-emerald-700">
                    {masteredInClassCount}/{vocabCards.length} ({vocabPct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${vocabPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {vocabCards.map((card) => {
                const isFlipped = Boolean(flippedCards[card.id]);
                const isMastered = masteredVocab.includes(card.id);
                return (
                  <article key={card.id} className="perspective-1000">
                    <div
                      className={`relative min-h-[210px] w-full rounded-2xl transition-transform duration-500 preserve-3d ${
                        isFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      {/* Front Face */}
                      <div
                        className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border p-6 shadow-xs ${
                          isMastered
                            ? 'border-emerald-300 bg-emerald-50/50'
                            : 'border-slate-200/90 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-slate-500">
                              {card.partOfSpeech} ·{' '}
                              <span className="font-mono-tabular">{card.phonetic}</span>
                            </p>
                            <h4 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
                              {card.word}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFlipCard(card.id)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
                          >
                            অর্থ দেখুন
                          </button>
                        </div>

                        <p className="text-xs text-slate-500">
                          প্রথমে মনে মনে অর্থটি বলার চেষ্টা করো, তারপর “অর্থ দেখুন” বাটনে ক্লিক করো।
                        </p>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => toggleMasteredVocab(card.id)}
                            aria-pressed={isMastered}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                              isMastered
                                ? 'bg-emerald-700 text-white'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {isMastered ? 'আয়ত্ত হয়েছে' : 'আয়ত্ত হিসেবে চিহ্নিত করুন'}
                          </button>
                        </div>
                      </div>

                      {/* Back Face */}
                      <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-emerald-700/40 bg-[#091c18] p-6 text-white shadow-md">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-emerald-300">
                              {card.word} · {card.synonym}
                            </p>
                            <p className="mt-1 text-xl font-bold text-white">
                              অর্থ: {card.meaningBn}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFlipCard(card.id)}
                            className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-white/20"
                          >
                            লুকান
                          </button>
                        </div>

                        <p className="font-display text-sm italic leading-relaxed text-slate-200">
                          “{card.exampleSentence}”
                        </p>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => toggleMasteredVocab(card.id)}
                            aria-pressed={isMastered}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                              isMastered
                                ? 'bg-emerald-400 text-slate-950'
                                : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {isMastered ? 'আয়ত্ত হয়েছে' : 'আয়ত্ত হিসেবে চিহ্নিত করুন'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Writing Structure Guide */}
          <article className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200"
              >
                <BookOpenCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  {writingGuide.typeBn} · রচনা কৌশল
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                  Topic: {writingGuide.topicEn}
                </h3>
              </div>
            </div>

            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {writingGuide.outlineStepsBn.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 font-display text-sm leading-relaxed text-slate-800">
              <span className="block mb-1 text-xs font-semibold text-slate-500">
                Sample Opening Line
              </span>
              “{writingGuide.sampleOpening}”
            </div>
          </article>
        </div>
      )}

      {/* Interactive Practice Quiz */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        {/* Top Progress Strip */}
        <div className="h-1.5 w-full bg-slate-100">
          <div
            className={`h-full transition-all duration-300 ${
              isMath ? 'bg-blue-700' : 'bg-emerald-600'
            }`}
            style={{ width: `${quizCompletionPct}%` }}
          />
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                তাৎক্ষণিক অনুশীলন কুইজ (Practice Check)
              </h3>
              <p className="mt-0.5 text-sm text-slate-600 tabular-nums">
                উত্তর দিয়েছ: <strong className="text-slate-900">{quizSummary.answeredCount}/{quizSummary.totalCount}</strong>
                <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
                সঠিক: <strong className="text-emerald-700">{quizSummary.correctCount} ({quizSummary.accuracyPct}%)</strong>
              </p>
            </div>

            {quizSummary.answeredCount > 0 && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-100"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                কুইজ রিসেট
              </button>
            )}
          </div>

          <div className="mt-6 space-y-7">
            {scopedQuestions.map((question, qIndex) => {
              const chosen = selectedAnswers[question.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === question.correctIndex;

              return (
                <fieldset key={question.id} className="space-y-3">
                  <legend className="text-base font-bold text-slate-900">
                    প্রশ্ন {qIndex + 1}: {question.questionText}
                  </legend>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {question.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isRightOption = optIdx === question.correctIndex;

                      let btnStyle =
                        'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-white hover:shadow-xs';
                      let badgeStyle = 'bg-white text-slate-600 border border-slate-200';
                      if (isAnswered) {
                        if (isRightOption) {
                          btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                          badgeStyle = 'bg-emerald-700 text-white border-emerald-700';
                        } else if (isSelected) {
                          btnStyle = 'border-red-500 bg-red-50 text-red-950';
                          badgeStyle = 'bg-red-600 text-white border-red-600';
                        } else {
                          btnStyle = 'border-slate-200 bg-white text-slate-500 opacity-80';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(question.id, optIdx)}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all duration-150 ${btnStyle}`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              aria-hidden="true"
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-bold ${badgeStyle}`}
                            >
                              {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                            </span>
                            <span>{opt}</span>
                          </span>
                          {isAnswered && isRightOption && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                          )}
                          {isAnswered && isSelected && !isRightOption && (
                            <XCircle className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`rounded-xl border px-4 py-3 text-sm ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-amber-200 bg-amber-50 text-amber-950'
                      }`}
                    >
                      <strong>{isCorrect ? 'সঠিক উত্তর!' : 'ভুল উত্তর — ব্যাখ্যা দেখো:'}</strong>{' '}
                      {question.explanationBn}
                    </div>
                  )}
                </fieldset>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
