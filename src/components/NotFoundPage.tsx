import { Compass, Home, QrCode, Sparkles } from 'lucide-react';

interface NotFoundPageProps {
  path: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ path, onNavigate }: NotFoundPageProps) {
  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#050508] text-slate-900 dark:text-zinc-100 flex items-center justify-center p-5">
      <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#14151C] border border-black/8 dark:border-white/10 shadow-xl p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#007AFF]/12 text-[#007AFF] flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#007AFF]">
            Error 404
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
            We couldn&apos;t find a screen matching this address. Check the URL or jump to one of the quick actions below.
          </p>
        </div>

        <div className="rounded-xl bg-slate-100 dark:bg-zinc-900 border border-black/6 dark:border-white/10 px-3.5 py-2.5 text-xs font-mono text-slate-700 dark:text-zinc-300 break-all">
          {path || '/'}
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full h-11 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ios-press"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/sandbox')}
              className="h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-900 dark:text-zinc-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ios-press"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" />
              Live Sandbox
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/scan')}
              className="h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-900 dark:text-zinc-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ios-press"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-500" />
              Scan Table QR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
