import { Award, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { ClassLevel } from '../types/academy';
import { CLASS_LABELS, type ChapterCelebrationReason } from '../utils/studyLogic';

export interface CelebrationEvent {
  id: number;
  reason: ChapterCelebrationReason;
  targetValue?: number;
  classLevel?: ClassLevel;
}

interface StudyCelebrationProps {
  celebration: CelebrationEvent | null;
  onDismiss: () => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
  shape: 'rect' | 'circle' | 'strip';
  wobblePhase: number;
  wobbleSpeed: number;
}

const CONFETTI_COLORS = [
  '#1d4ed8', // blue-700
  '#0284c7', // sky-600
  '#059669', // emerald-600
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#f43f5e', // rose-500
  '#8b5cf6', // violet-500
];

const CONFETTI_DURATION_MS = 3800;
const BANNER_AUTO_DISMISS_MS = 6500;

function createParticles(width: number, height: number): ConfettiParticle[] {
  const count = width < 640 ? 90 : 140;
  const particles: ConfettiParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    // Launch from two balanced side cannons plus a wide center burst
    const originType = i % 3;
    const originX =
      originType === 0
        ? width * 0.16
        : originType === 1
          ? width * 0.84
          : width * 0.5;
    const originY = originType === 2 ? height * 0.2 : height * 0.34;

    const spreadAngle =
      originType === 0
        ? -Math.PI * 0.3 + (Math.random() - 0.5) * 0.9
        : originType === 1
          ? -Math.PI * 0.7 + (Math.random() - 0.5) * 0.9
          : -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45;

    const speed = 6 + Math.random() * 11;
    const shapeRoll = Math.random();
    const shape: ConfettiParticle['shape'] =
      shapeRoll < 0.5 ? 'rect' : shapeRoll < 0.8 ? 'strip' : 'circle';

    particles.push({
      x: originX + (Math.random() - 0.5) * 80,
      y: originY + (Math.random() - 0.5) * 30,
      vx: Math.cos(spreadAngle) * speed,
      vy: Math.sin(spreadAngle) * speed - Math.random() * 2,
      width: shape === 'strip' ? 4.5 + Math.random() * 2.5 : 6.5 + Math.random() * 5,
      height: shape === 'strip' ? 13 + Math.random() * 6 : 6.5 + Math.random() * 4,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      opacity: 1,
      shape,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.06 + Math.random() * 0.09,
    });
  }

  return particles;
}

export function StudyCelebration({ celebration, onDismiss }: StudyCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-dismiss banner after a calm viewing window
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, BANNER_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [celebration, onDismiss]);

  // Run lightweight canvas confetti burst when celebration fires (respecting reduced motion)
  useEffect(() => {
    if (!celebration) return;
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;

    const resizeCanvas = () => {
      viewWidth = window.innerWidth;
      viewHeight = window.innerHeight;
      canvas.width = Math.floor(viewWidth * dpr);
      canvas.height = Math.floor(viewHeight * dpr);
      canvas.style.width = `${viewWidth}px`;
      canvas.style.height = `${viewHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles = createParticles(viewWidth, viewHeight);
    const startTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const fadeProgress =
        elapsed > CONFETTI_DURATION_MS * 0.65
          ? Math.max(0, 1 - (elapsed - CONFETTI_DURATION_MS * 0.65) / (CONFETTI_DURATION_MS * 0.35))
          : 1;

      ctx.clearRect(0, 0, viewWidth, viewHeight);

      let anyVisible = false;
      for (const p of particles) {
        p.vy += 0.22; // gentle gravity
        p.vx *= 0.985; // subtle air drag
        p.vy *= 0.992;
        p.wobblePhase += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobblePhase) * 0.6;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.opacity = fadeProgress;

        if (p.y < viewHeight + 30 && p.opacity > 0.02) {
          anyVisible = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;

          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.width * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
          }

          ctx.restore();
        }
      }

      if (elapsed < CONFETTI_DURATION_MS && anyVisible) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, viewWidth, viewHeight);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      ctx.clearRect(0, 0, viewWidth, viewHeight);
    };
  }, [celebration]);

  const isCurriculumComplete = celebration?.reason === 'curriculumComplete';
  const headline = isCurriculumComplete
    ? `দারুণ! ${celebration.classLevel ? `${CLASS_LABELS[celebration.classLevel]}র` : 'এই শ্রেণির'} সব অধ্যায় সম্পন্ন হয়েছে!`
    : 'অভিনন্দন! আজকের অধ্যায় লক্ষ্য সম্পন্ন!';
  const subtitle = isCurriculumComplete
    ? 'পুরো পাঠ্যক্রম শেষ করার জন্য শুভেচ্ছা। এখন কুইজ ও রিভিশন দিয়ে প্রস্তুতি আরও মজবুত করুন।'
    : celebration?.targetValue
      ? `আপনি আজকের ${celebration.targetValue}টি অধ্যায় পড়ার লক্ষ্য সফলভাবে পূরণ করেছেন।`
      : 'দারুণ ধারাবাহিকতা! আজকের নির্ধারিত সব অধ্যায় শেষ হয়েছে।';

  return (
    <>
      <AnimatePresence>
        {celebration && (
          <canvas
            key={`confetti-${celebration.id}`}
            ref={canvasRef}
            data-testid="celebration-confetti"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50"
          />
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
        <AnimatePresence>
          {celebration && (
            <motion.div
              key={`banner-${celebration.id}`}
              role="status"
              aria-live="polite"
              data-testid="celebration-banner"
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="pointer-events-auto flex w-full max-w-lg items-start gap-3.5 rounded-2xl border border-emerald-200 bg-white/95 p-4 shadow-xl shadow-emerald-900/10 backdrop-blur-md"
            >
              <div
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm"
              >
                {isCurriculumComplete ? (
                  <Award className="h-6 w-6" />
                ) : (
                  <Sparkles className="h-6 w-6" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-slate-900 leading-snug">
                  {headline}
                </p>
                <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">
                  {subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="অভিনন্দন বার্তা বন্ধ করুন"
                className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
