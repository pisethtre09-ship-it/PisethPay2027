import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Delete, Lock, RotateCcw, ShieldCheck, Unlock, X } from "lucide-react";
import type { Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";

interface PinKeypadProps {
  pinValue: string;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  shake: boolean;
  errorText: string | null;
}

function PinKeypad({
  pinValue,
  onDigit,
  onBackspace,
  onClear,
  shake,
  errorText,
}: PinKeypadProps) {
  const prefersReduced = useReducedMotion();
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <div className="w-full space-y-6">
      {/* 4 PIN Dots */}
      <motion.div
        animate={
          shake && !prefersReduced
            ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.4 }}
        className="flex items-center justify-center gap-4"
      >
        {[0, 1, 2, 3].map((index) => {
          const filled = index < pinValue.length;
          return (
            <motion.div
              key={index}
              animate={{
                scale: filled ? 1.15 : 1,
                backgroundColor: filled
                  ? shake
                    ? "rgb(244, 63, 94)"
                    : "rgb(16, 185, 129)"
                  : "rgba(255, 255, 255, 0.08)",
                borderColor: filled
                  ? shake
                    ? "rgb(251, 113, 133)"
                    : "rgb(52, 211, 153)"
                  : "rgba(255, 255, 255, 0.2)",
              }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="h-4 w-4 rounded-full border-2"
            />
          );
        })}
      </motion.div>

      {/* Error Message */}
      <div className="min-h-[20px] text-center text-xs font-medium text-rose-300">
        {errorText ?? ""}
      </div>

      {/* 0-9 Glass Keypad */}
      <div className="mx-auto grid max-w-[260px] grid-cols-3 gap-3">
        {digits.map((d) => (
          <motion.button
            key={d}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 520, damping: 24 }}
            type="button"
            onClick={() => onDigit(d)}
            className="flex h-14 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] text-xl font-mono-nums font-semibold text-white hover:bg-white/12 active:bg-emerald-500/25 transition-colors cursor-pointer"
          >
            {d}
          </motion.button>
        ))}

        <motion.button
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 520, damping: 24 }}
          type="button"
          onClick={onClear}
          className="flex h-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-xs font-semibold text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          C
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 520, damping: 24 }}
          type="button"
          onClick={() => onDigit("0")}
          className="flex h-14 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] text-xl font-mono-nums font-semibold text-white hover:bg-white/12 active:bg-emerald-500/25 transition-colors cursor-pointer"
        >
          0
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 520, damping: 24 }}
          type="button"
          onClick={onBackspace}
          aria-label="Backspace"
          className="flex h-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <Delete className="h-5 w-5" />
        </motion.button>
      </div>
    </div>
  );
}

interface PinLockOverlayProps {
  isLocked: boolean;
  storedPin: string;
  language: Language;
  onUnlock: () => void;
  onResetPin: () => void;
}

export function PinLockOverlay({
  isLocked,
  storedPin,
  language,
  onUnlock,
  onResetPin,
}: PinLockOverlayProps) {
  const t = TRANSLATIONS[language];
  const [entered, setEntered] = useState("");
  const [shake, setShake] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (!isLocked || entered.length >= 4) return;
      const next = entered + digit;
      setEntered(next);
      setErrorText(null);

      if (next.length === 4) {
        if (next === storedPin) {
          setTimeout(() => {
            setEntered("");
            onUnlock();
          }, 140);
        } else {
          setShake(true);
          setErrorText(t.pinWrongError);
          setTimeout(() => {
            setShake(false);
            setEntered("");
          }, 480);
        }
      }
    },
    [entered, isLocked, onUnlock, storedPin, t.pinWrongError]
  );

  const handleBackspace = useCallback(() => {
    setEntered((prev) => prev.slice(0, -1));
    setErrorText(null);
  }, []);

  const handleClear = useCallback(() => {
    setEntered("");
    setErrorText(null);
  }, []);

  useEffect(() => {
    if (!isLocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      } else if (e.key === "Escape") {
        handleClear();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLocked, handleDigit, handleBackspace, handleClear]);

  return (
    <AnimatePresence>
      {isLocked && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/92 p-4 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="glass-surface-elevated w-full max-w-sm rounded-3xl p-7 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Lock className="h-6 w-6" />
            </div>

            <h2 className="mt-4 font-display text-xl font-bold text-white">
              {t.pinEnterTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-400">{t.pinEnterSubtitle}</p>

            <div className="mt-6">
              <PinKeypad
                pinValue={entered}
                onDigit={handleDigit}
                onBackspace={handleBackspace}
                onClear={handleClear}
                shake={shake}
                errorText={errorText}
              />
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              {confirmingReset ? (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-300">{t.pinResetConfirm}</p>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingReset(false);
                        setEntered("");
                        onResetPin();
                      }}
                      className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/40 hover:bg-rose-500/30 cursor-pointer"
                    >
                      {t.confirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.pinForgotReset}</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface PinSetupModalProps {
  isOpen: boolean;
  hasPin: boolean;
  storedPin: string | null;
  language: Language;
  onClose: () => void;
  onSavePin: (pin: string) => void;
  onDisablePin: () => void;
  onLockNow: () => void;
}

export function PinSetupModal({
  isOpen,
  hasPin,
  storedPin,
  language,
  onClose,
  onSavePin,
  onDisablePin,
  onLockNow,
}: PinSetupModalProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<"setup" | "manage" | "verify_disable">("setup");
  const [pinInput, setPinInput] = useState("");
  const [shake, setShake] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPinInput("");
      setErrorText(null);
      setShake(false);
      setMode(hasPin ? "manage" : "setup");
    }
  }, [isOpen, hasPin]);

  const handleDigit = useCallback(
    (digit: string) => {
      if (!isOpen || pinInput.length >= 4) return;
      const next = pinInput + digit;
      setPinInput(next);
      setErrorText(null);

      if (next.length === 4) {
        if (mode === "setup") {
          setTimeout(() => {
            onSavePin(next);
            setPinInput("");
            onClose();
          }, 150);
        } else if (mode === "verify_disable") {
          if (next === storedPin) {
            setTimeout(() => {
              onDisablePin();
              setPinInput("");
              onClose();
            }, 150);
          } else {
            setShake(true);
            setErrorText(t.pinWrongError);
            setTimeout(() => {
              setShake(false);
              setPinInput("");
            }, 480);
          }
        }
      }
    },
    [isOpen, pinInput, mode, onSavePin, onClose, storedPin, onDisablePin, t.pinWrongError]
  );

  useEffect(() => {
    if (!isOpen || mode === "manage") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        setPinInput((p) => p.slice(0, -1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, mode, handleDigit]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            role="dialog"
            aria-modal="true"
            className="glass-surface-elevated relative z-10 w-full max-w-sm rounded-3xl p-6 sm:p-7 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cancel}
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>

            {mode === "manage" ? (
              <div className="mt-4 space-y-5">
                <div>
                  <h2 className="text-lg font-semibold text-white">{t.pinManageTitle}</h2>
                  <p className="mt-1 text-xs text-emerald-300">{t.pinLockedLabel}</p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => {
                      onClose();
                      onLockNow();
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                  >
                    <Lock className="h-4 w-4" />
                    <span>{t.pinLockNow}</span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => {
                      setPinInput("");
                      setMode("setup");
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <span>{t.pinSetupTitle}</span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => {
                      setPinInput("");
                      setMode("verify_disable");
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
                  >
                    <Unlock className="h-4 w-4" />
                    <span>{t.pinDisableButton}</span>
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="text-lg font-semibold text-white">
                  {mode === "verify_disable" ? t.pinDisableTitle : t.pinSetupTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {mode === "verify_disable" ? t.pinEnterSubtitle : t.pinSetupSubtitle}
                </p>

                <div className="mt-6">
                  <PinKeypad
                    pinValue={pinInput}
                    onDigit={handleDigit}
                    onBackspace={() => {
                      setPinInput((p) => p.slice(0, -1));
                      setErrorText(null);
                    }}
                    onClear={() => {
                      setPinInput("");
                      setErrorText(null);
                    }}
                    shake={shake}
                    errorText={errorText}
                  />
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
