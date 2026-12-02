import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MonitorDown, Share, Smartphone, X } from "lucide-react";
import type { Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  language: Language;
}

export function PWAInstallButton({ language }: PWAInstallButtonProps) {
  const t = TRANSLATIONS[language];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Suppress button when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        return;
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 450, damping: 25 }}
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/12 px-3 py-2 text-xs font-semibold text-cyan-200 hover:border-cyan-400/55 hover:bg-cyan-500/20 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone className="h-3.5 w-3.5 text-cyan-300" />
        <span>{t.installAppButton}</span>
      </motion.button>

      {/* Guided Install Modal (iOS Safari Add to Home Screen & Windows/Android Fallback) */}
      <AnimatePresence>
        {showGuideModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGuideModal(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              role="dialog"
              aria-modal="true"
              className="glass-surface-elevated relative z-10 w-full max-w-md rounded-3xl p-6 text-left"
            >
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label={t.cancel}
                className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                  {isIOS ? (
                    <Share className="h-5 w-5" />
                  ) : (
                    <MonitorDown className="h-5 w-5" />
                  )}
                </div>
                <h2 className="font-display text-lg font-bold text-white">
                  {t.installModalTitle}
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
                {isIOS ? (
                  <>
                    <p className="text-slate-200">{t.installIosDesc}</p>
                    <ol className="space-y-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-xs text-slate-300">
                      <li>{t.installIosStep1}</li>
                      <li>{t.installIosStep2}</li>
                      <li>{t.installIosStep3}</li>
                    </ol>
                  </>
                ) : (
                  <>
                    <p className="text-slate-200">{t.installDesktopDesc}</p>
                    <ol className="space-y-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-xs text-slate-300">
                      <li>{t.installDesktopStep1}</li>
                      <li>{t.installDesktopStep2}</li>
                    </ol>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="mt-5 w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                {t.installGotIt}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
