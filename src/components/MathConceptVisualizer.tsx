import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { ClassLevel } from '../types/academy';

interface MathConceptVisualizerProps {
  selectedClass: ClassLevel;
}

type HighlightTerm = 'all' | 'a2' | 'ab' | 'b2';

export function MathConceptVisualizer({ selectedClass }: MathConceptVisualizerProps) {
  // Class 5 & 6: Interactive Ratio & Percentage Bar Lab
  const [partA, setPartA] = useState(3);
  const [partB, setPartB] = useState(2);

  // Class 7 & 8: Interactive (a + b)² Geometric Area Proof
  const [sideA, setSideA] = useState(6);
  const [sideB, setSideB] = useState(3);
  const [highlightTerm, setHighlightTerm] = useState<HighlightTerm>('all');

  const isLowerClass = selectedClass === 5 || selectedClass === 6;

  // Lower class calculations
  const totalParts = partA + partB;
  const pctA = Math.round((partA / totalParts) * 100);
  const pctB = 100 - pctA;

  // Upper class calculations
  const sumAB = sideA + sideB;
  const aSquared = sideA * sideA;
  const bSquared = sideB * sideB;
  const abRect = sideA * sideB;
  const totalSquare = sumAB * sumAB;

  // SVG proportions for (a + b)²
  const svgSize = 248;
  const ratioA = (sideA / sumAB) * svgSize;
  const ratioB = svgSize - ratioA;

  const handleReset = () => {
    setPartA(3);
    setPartB(2);
    setSideA(6);
    setSideB(3);
    setHighlightTerm('all');
  };

  const termOpacity = (term: Exclude<HighlightTerm, 'all'>) =>
    highlightTerm === 'all' || highlightTerm === term ? 1 : 0.3;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
        <div>
          <p className="text-xs font-semibold text-blue-700">
            ভিজ্যুয়াল গণিত ল্যাব · সরাসরি হাতে-কলমে বুঝুন
          </p>
          <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
            {isLowerClass
              ? 'অনুপাত ও শতকরা ভিজ্যুয়ালাইজার (Ratio & Percentage Lab)'
              : '(a + b)² বীজগাণিতিক সূত্রের জ্যামিতিক প্রমাণ'}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          রিসেট করুন
        </button>
      </div>

      {isLowerClass ? (
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Interactive Stage */}
          <div className="blueprint-grid-light flex flex-col justify-center border-b border-slate-100 bg-slate-50/40 p-6 sm:p-7 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-semibold text-slate-600">
                মোট {totalParts} ভাগ · অনুপাত
              </p>
              <p className="font-mono-tabular text-xl font-bold text-slate-900">
                {partA} : {partB}
              </p>
            </div>

            <div
              aria-label={`অনুপাত বার ${partA} বনাম ${partB}`}
              className="mt-4 flex h-14 w-full overflow-hidden rounded-xl border border-slate-300/80 shadow-inner"
            >
              <div
                style={{ width: `${pctA}%` }}
                className="flex items-center justify-center bg-gradient-to-r from-blue-700 to-blue-600 text-sm font-bold text-white transition-all duration-200 font-mono-tabular"
              >
                {pctA >= 12 ? `${pctA}%` : ''}
              </div>
              <div
                style={{ width: `${pctB}%` }}
                className="flex items-center justify-center bg-gradient-to-r from-emerald-600 to-teal-600 text-sm font-bold text-white transition-all duration-200 font-mono-tabular"
              >
                {pctB >= 12 ? `${pctB}%` : ''}
              </div>
            </div>

            {/* Segment Unit Blocks */}
            <div className="mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
              {Array.from({ length: partA }).map((_, i) => (
                <span key={`a-${i}`} className="h-3 w-3 rounded-xs bg-blue-600" />
              ))}
              {Array.from({ length: partB }).map((_, i) => (
                <span key={`b-${i}`} className="h-3 w-3 rounded-xs bg-emerald-600" />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm tabular-nums">
              <div className="rounded-xl border border-blue-200/80 bg-white p-3.5 shadow-xs">
                <p className="text-xs font-medium text-slate-500">প্রথম অংশ (নীল)</p>
                <p className="mt-1 font-mono-tabular text-base font-bold text-blue-700">
                  {partA}/{totalParts} = {pctA}%
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200/80 bg-white p-3.5 shadow-xs">
                <p className="text-xs font-medium text-slate-500">দ্বিতীয় অংশ (সবুজ)</p>
                <p className="mt-1 font-mono-tabular text-base font-bold text-emerald-700">
                  {partB}/{totalParts} = {pctB}%
                </p>
              </div>
            </div>
          </div>

          {/* Control Deck */}
          <div className="flex flex-col justify-center space-y-5 p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-part-a" className="font-semibold text-slate-800">
                  প্রথম রাশি (ক)
                </label>
                <span className="font-mono-tabular font-bold text-blue-700">
                  {partA} একক
                </span>
              </div>
              <input
                id="slider-part-a"
                type="range"
                min={1}
                max={12}
                value={partA}
                onChange={(e) => setPartA(Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-700"
              />
              <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-slate-400">
                <span>1</span>
                <span>6</span>
                <span>12</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-part-b" className="font-semibold text-slate-800">
                  দ্বিতীয় রাশি (খ)
                </label>
                <span className="font-mono-tabular font-bold text-emerald-700">
                  {partB} একক
                </span>
              </div>
              <input
                id="slider-part-b"
                type="range"
                min={1}
                max={12}
                value={partB}
                onChange={(e) => setPartB(Number(e.target.value))}
                className="mt-2.5 w-full accent-emerald-600"
              />
              <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-slate-400">
                <span>1</span>
                <span>6</span>
                <span>12</span>
              </div>
            </div>

            <p className="border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
              স্লাইডার সরিয়ে দেখুন, অনুপাতের সংখ্যা বদলালে শতকরা ভাগ এবং একক ব্লকের সংখ্যা কীভাবে পরিবর্তিত হয়।
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Geometric SVG Stage */}
          <div className="blueprint-grid-light flex flex-col items-center justify-center border-b border-slate-100 bg-slate-50/40 p-6 lg:col-span-6 lg:border-b-0 lg:border-r">
            <svg
              width={svgSize + 24}
              height={svgSize + 24}
              viewBox={`-12 -12 ${svgSize + 24} ${svgSize + 24}`}
              role="img"
              aria-label={`বর্গক্ষেত্র (a+b)² যেখানে a=${sideA} এবং b=${sideB}`}
              className="max-w-full rounded-xl border border-slate-200 bg-white shadow-xs"
            >
              {/* a² block */}
              <g style={{ opacity: termOpacity('a2'), transition: 'opacity 180ms ease' }}>
                <rect x={0} y={0} width={ratioA} height={ratioA} fill="#dbeafe" stroke="#1d4ed8" strokeWidth={1.75} />
                <text x={ratioA / 2} y={ratioA / 2} textAnchor="middle" dominantBaseline="middle" fill="#1e3a8a" fontSize="13" fontWeight="700">
                  a² = {aSquared}
                </text>
              </g>

              {/* ab top-right */}
              <g style={{ opacity: termOpacity('ab'), transition: 'opacity 180ms ease' }}>
                <rect x={ratioA} y={0} width={ratioB} height={ratioA} fill="#d1fae5" stroke="#047857" strokeWidth={1.75} />
                <text x={ratioA + ratioB / 2} y={ratioA / 2} textAnchor="middle" dominantBaseline="middle" fill="#065f46" fontSize="12" fontWeight="600">
                  ab = {abRect}
                </text>
              </g>

              {/* ab bottom-left */}
              <g style={{ opacity: termOpacity('ab'), transition: 'opacity 180ms ease' }}>
                <rect x={0} y={ratioA} width={ratioA} height={ratioB} fill="#d1fae5" stroke="#047857" strokeWidth={1.75} />
                <text x={ratioA / 2} y={ratioA + ratioB / 2} textAnchor="middle" dominantBaseline="middle" fill="#065f46" fontSize="12" fontWeight="600">
                  ab = {abRect}
                </text>
              </g>

              {/* b² block */}
              <g style={{ opacity: termOpacity('b2'), transition: 'opacity 180ms ease' }}>
                <rect x={ratioA} y={ratioA} width={ratioB} height={ratioB} fill="#fef3c7" stroke="#b45309" strokeWidth={1.75} />
                <text x={ratioA + ratioB / 2} y={ratioA + ratioB / 2} textAnchor="middle" dominantBaseline="middle" fill="#92400e" fontSize="12" fontWeight="700">
                  b² = {bSquared}
                </text>
              </g>
            </svg>

            {/* Interactive Term Inspector Buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="সূত্রের অংশ নির্বাচন">
              {(
                [
                  { id: 'all', label: 'সম্পূর্ণ' },
                  { id: 'a2', label: 'a²' },
                  { id: 'ab', label: '2ab' },
                  { id: 'b2', label: 'b²' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHighlightTerm(item.id)}
                  aria-pressed={highlightTerm === item.id}
                  className={`rounded-lg px-3 py-1 font-mono-tabular text-xs font-semibold transition-colors ${
                    highlightTerm === item.id
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Controls & Live Breakdown */}
          <div className="flex flex-col justify-center space-y-5 p-6 sm:p-7 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-side-a" className="font-semibold text-slate-800">
                  বাহু a-এর দৈর্ঘ্য
                </label>
                <span className="font-mono-tabular font-bold text-blue-700">
                  a = {sideA} সে.মি.
                </span>
              </div>
              <input
                id="slider-side-a"
                type="range"
                min={2}
                max={9}
                value={sideA}
                onChange={(e) => setSideA(Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-side-b" className="font-semibold text-slate-800">
                  বাহু b-এর দৈর্ঘ্য
                </label>
                <span className="font-mono-tabular font-bold text-amber-700">
                  b = {sideB} সে.মি.
                </span>
              </div>
              <input
                id="slider-side-b"
                type="range"
                min={2}
                max={7}
                value={sideB}
                onChange={(e) => setSideB(Number(e.target.value))}
                className="mt-2.5 w-full accent-amber-600"
              />
            </div>

            <div className="rounded-xl bg-[#0b1221] p-4 text-sm font-mono-tabular space-y-2 text-slate-200">
              <p>
                বামপক্ষ: (a + b)² = ({sideA} + {sideB})² = {sumAB}² ={' '}
                <strong className="text-amber-300">{totalSquare}</strong>
              </p>
              <p>
                ডানপক্ষ: a² + 2ab + b² = {aSquared} + 2({abRect}) + {bSquared} ={' '}
                <strong className="text-sky-300">{totalSquare}</strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
