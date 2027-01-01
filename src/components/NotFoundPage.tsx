import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  path: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ path, onNavigate }: NotFoundPageProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F6F7FA] dark:bg-[#090A0F] text-slate-900 dark:text-zinc-100 flex flex-col items-center justify-center px-6 py-12 select-none">
      {/* Subtle full-bleed radial ambience */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_42%,rgba(16,185,129,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_60%_45%_at_50%_42%,rgba(16,185,129,0.14),transparent_70%)]"
      />
      {/* Ultra-fine background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.35] dark:opacity-[0.18] [background-image:linear-gradient(to_right,rgba(15,23,42,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.06)_1px,transparent_1px)] dark:[background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,#000_40%,transparent_100%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-2xl w-full"
      >
        {/* Giant editorial 404 with bespoke QR viewfinder SVG "0" */}
        <div
          aria-label="404"
          className="flex items-center justify-center gap-2 sm:gap-5 md:gap-7 mb-6 sm:mb-8"
        >
          <motion.span
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="text-[clamp(6.2rem,22vw,14rem)] font-bold leading-none tracking-[-0.06em] text-slate-900 dark:text-white"
          >
            4
          </motion.span>

          {/* Bespoke QR-code viewfinder frame "0" */}
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-[clamp(5.4rem,18vw,11.6rem)] h-[clamp(5.4rem,18vw,11.6rem)] flex items-center justify-center"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-[28%] bg-emerald-500/10 blur-2xl"
            />
            <svg
              viewBox="0 0 120 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative w-full h-full drop-shadow-[0_12px_36px_rgba(16,185,129,0.20)]"
              aria-hidden="true"
            >
              {/* Soft inner viewfinder body */}
              <rect
                x="18"
                y="18"
                width="84"
                height="84"
                rx="22"
                className="stroke-slate-900/12 dark:stroke-white/14"
                strokeWidth="1.75"
                strokeDasharray="4 6"
              />

              {/* Emerald corner brackets */}
              <path
                d="M14 38V24C14 18.477 18.477 14 24 14H38"
                stroke="#10B981"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M82 14H96C101.523 14 106 18.477 106 24V38"
                stroke="#10B981"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M106 82V96C106 101.523 101.523 106 96 106H82"
                stroke="#10B981"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M38 106H24C18.477 106 14 101.523 14 96V82"
                stroke="#10B981"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Minimalist QR finder squares */}
              <rect
                x="33"
                y="33"
                width="19"
                height="19"
                rx="5"
                className="stroke-slate-900/75 dark:stroke-white/80"
                strokeWidth="3.2"
              />
              <rect
                x="68"
                y="33"
                width="19"
                height="19"
                rx="5"
                className="stroke-slate-900/75 dark:stroke-white/80"
                strokeWidth="3.2"
              />
              <rect
                x="33"
                y="68"
                width="19"
                height="19"
                rx="5"
                className="stroke-slate-900/75 dark:stroke-white/80"
                strokeWidth="3.2"
              />
              <circle cx="72" cy="72" r="3.5" className="fill-slate-900/50 dark:fill-white/50" />
              <circle cx="83" cy="83" r="3.5" fill="#10B981" />

              {/* Subtle animated scan line */}
              <motion.line
                x1="22"
                x2="98"
                y1="44"
                y2="44"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.7"
                animate={{ y: [0, 34, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </svg>
          </motion.div>

          <motion.span
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="text-[clamp(6.2rem,22vw,14rem)] font-bold leading-none tracking-[-0.06em] text-slate-900 dark:text-white"
          >
            4
          </motion.span>
        </div>

        {/* Playful, minimal copy — NO card box */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white"
        >
          Table not found.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-2.5 text-sm sm:text-base text-slate-500 dark:text-zinc-400 max-w-md leading-relaxed"
        >
          Looks like this QR slip wandered out of the kitchen.{' '}
          <span className="font-mono text-xs sm:text-sm text-slate-400 dark:text-zinc-500 select-text">
            {path || '/'}
          </span>
        </motion.p>

        {/* Minimal inline actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.36 }}
          className="mt-8 flex flex-col sm:flex-row items-center gap-4 sm:gap-6"
        >
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="h-11 px-6 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ios-press"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => onNavigate('/sandbox')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer"
            >
              Live Sandbox
            </button>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/scan')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer"
            >
              Scan QR
            </button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
