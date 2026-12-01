import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAuraHive } from '../context/AuraHiveContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAuraHive();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'warning'
            ? AlertTriangle
            : Info;
        const accentColor =
          toast.type === 'success'
            ? 'text-[#34D399]'
            : toast.type === 'warning'
            ? 'text-[#F87171]'
            : 'text-[#E2B45C]';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto glass-card rounded-xl p-3.5 flex items-start gap-3 shadow-2xl animate-[fadeIn_0.2s_ease-out]"
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${accentColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#F5F0E6]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#94A3B8] hover:text-[#F5F0E6] p-0.5 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
