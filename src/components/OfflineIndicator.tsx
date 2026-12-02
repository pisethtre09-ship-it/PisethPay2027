import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WifiOff } from "lucide-react";
import type { Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";

interface OfflineIndicatorProps {
  language: Language;
}

export function OfflineIndicator({ language }: OfflineIndicatorProps) {
  const t = TRANSLATIONS[language];
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-slate-900/90 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-md"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-400" />
          <span>{t.offlineBanner}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
