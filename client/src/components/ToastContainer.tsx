import React from 'react';
import { ToastMessage } from '../types/protocol';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div aria-live="polite" className="toast-stack fixed z-20 flex flex-col gap-2 pointer-events-none select-none">
      {toasts.map((t) => {
        const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'warning' ? AlertCircle : Info;
        const colorClass = t.type === 'success' 
          ? 'border-emerald-500/40 text-emerald-300 bg-slate-900/95' 
          : t.type === 'warning' 
          ? 'border-amber-500/40 text-amber-300 bg-slate-900/95' 
          : 'border-sky-500/40 text-sky-300 bg-slate-900/95';

        return (
          <div
            key={t.id}
            className={`p-3 rounded-2xl border shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 text-xs font-sans animate-in slide-in-from-left duration-200 ${colorClass}`}
          >
            <div className="flex items-center gap-2">
              <Icon className="w-4 h-4 shrink-0" />
              <div>
                <span className="font-semibold block text-slate-100">{t.title}</span>
                {t.message && <span className="text-[11px] text-slate-400 line-clamp-2">{t.message}</span>}
              </div>
            </div>
            <button
              aria-label="Dismiss notification"
              onClick={() => onDismiss(t.id)}
              className="pointer-events-auto text-slate-400 hover:text-slate-300 p-1 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
