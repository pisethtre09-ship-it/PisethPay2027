import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SkipForward } from "lucide-react";
import type { Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";

const PS1_LOGO_SRC = "/assets/aistudio/PisethPay_Blue_Orange_Logo-1_fc789fec.png";
const PS1_AUDIO_SRC = "/assets/aistudio/PS1_Startup-53860-mobiles24_f1ad1beb.mp3";

const AUDIO_TRIM_START_SEC = 0.45;
const AUDIO_STAGE2_SWITCH_SEC = 6.5;
const AUDIO_FADE_OUT_SEC = 13.15;

let sharedAudioInstance: HTMLAudioElement | null = null;

function createPs1StartupAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  try {
    if (sharedAudioInstance) {
      sharedAudioInstance.pause();
      sharedAudioInstance.currentTime = 0;
    }
    const audio = new Audio(PS1_AUDIO_SRC);
    audio.preload = "auto";
    audio.volume = 1;
    sharedAudioInstance = audio;
    return audio;
  } catch {
    return null;
  }
}

export function stopPs1StartupAudio(): void {
  if (!sharedAudioInstance) return;
  try {
    sharedAudioInstance.pause();
    sharedAudioInstance.currentTime = 0;
  } catch {
    // Ignore cleanup errors
  }
  sharedAudioInstance = null;
}

interface IntroSplashScreenProps {
  isOpen: boolean;
  language: Language;
  onComplete: () => void;
}

export function IntroSplashScreen({
  isOpen,
  language,
  onComplete,
}: IntroSplashScreenProps) {
  const t = TRANSLATIONS[language];

  const [stage, setStage] = useState<1 | 2>(1);
  const [stage1Expanded, setStage1Expanded] = useState(false);
  const [contentFadingOut, setContentFadingOut] = useState(false);

  const completedRef = useRef(false);
  const fadeOutStartedRef = useRef(false);
  const audioPlayingRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopPs1StartupAudio();
    onComplete();
  }, [onComplete]);

  const startContentFadeOut = useCallback(() => {
    if (fadeOutStartedRef.current || completedRef.current) return;
    fadeOutStartedRef.current = true;
    setContentFadingOut(true);
    window.setTimeout(() => {
      finishIntro();
    }, 800); // Pure 0.8s easeInOut fade out on Logo & text only
  }, [finishIntro]);

  const handleSkip = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      finishIntro();
    },
    [finishIntro]
  );

  useEffect(() => {
    if (!isOpen) {
      stopPs1StartupAudio();
      return;
    }

    completedRef.current = false;
    fadeOutStartedRef.current = false;
    audioPlayingRef.current = false;
    setStage(1);
    setStage1Expanded(false);
    setContentFadingOut(false);

    const audio = createPs1StartupAudio();
    let fallbackTimers: number[] = [];

    // Stage 1 choreography: 0.0-0.8s TP Diamond -> 0.8-2.3s scale down & fade in title/subtitle
    const tExpandStage1 = window.setTimeout(() => {
      setStage1Expanded(true);
    }, 800);

    const clearFallbackTimers = () => {
      fallbackTimers.forEach((id) => window.clearTimeout(id));
      fallbackTimers = [];
    };

    const scheduleSilentFallback = () => {
      clearFallbackTimers();
      const tStage2 = window.setTimeout(() => {
        if (!audioPlayingRef.current) setStage(2);
      }, 3200);
      const tFadeOut = window.setTimeout(() => {
        if (!audioPlayingRef.current) startContentFadeOut();
      }, 6200);
      fallbackTimers = [tStage2, tFadeOut];
    };

    const onTimeUpdate = () => {
      if (!audio || !audioPlayingRef.current || fadeOutStartedRef.current) return;
      const pos = audio.currentTime;
      if (pos >= AUDIO_STAGE2_SWITCH_SEC) {
        setStage((prev) => (prev === 1 ? 2 : prev));
      }
      if (pos >= AUDIO_FADE_OUT_SEC) {
        startContentFadeOut();
      }
    };

    const onEnded = () => {
      startContentFadeOut();
    };

    const onError = () => {
      audioPlayingRef.current = false;
      scheduleSilentFallback();
    };

    const onPlaying = () => {
      audioPlayingRef.current = true;
      clearFallbackTimers();
    };

    if (audio) {
      audio.addEventListener("timeupdate", onTimeUpdate);
      audio.addEventListener("ended", onEnded);
      audio.addEventListener("error", onError);
      audio.addEventListener("playing", onPlaying);

      try {
        audio.currentTime = AUDIO_TRIM_START_SEC;
      } catch {
        // Ignore seek before metadata
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            onPlaying();
          })
          .catch(() => {
            audioPlayingRef.current = false;
            scheduleSilentFallback();
          });
      }
    } else {
      scheduleSilentFallback();
    }

    const handleUnlockGesture = () => {
      if (!audio || audioPlayingRef.current || fadeOutStartedRef.current) return;
      try {
        audio.currentTime = AUDIO_TRIM_START_SEC;
        setStage(1);
        setStage1Expanded(false);
        window.clearTimeout(tExpandStage1);
      } catch {
        // Ignore seek errors
      }
      audio
        .play()
        .then(() => {
          onPlaying();
          window.setTimeout(() => {
            setStage1Expanded(true);
          }, 800);
          window.removeEventListener("pointerdown", handleUnlockGesture);
          window.removeEventListener("touchstart", handleUnlockGesture);
          window.removeEventListener("keydown", handleUnlockGesture);
        })
        .catch(() => {});
    };

    window.addEventListener("pointerdown", handleUnlockGesture, { passive: true });
    window.addEventListener("touchstart", handleUnlockGesture, { passive: true });
    window.addEventListener("keydown", handleUnlockGesture);

    return () => {
      window.clearTimeout(tExpandStage1);
      clearFallbackTimers();
      window.removeEventListener("pointerdown", handleUnlockGesture);
      window.removeEventListener("touchstart", handleUnlockGesture);
      window.removeEventListener("keydown", handleUnlockGesture);
      if (audio) {
        audio.removeEventListener("timeupdate", onTimeUpdate);
        audio.removeEventListener("ended", onEnded);
        audio.removeEventListener("error", onError);
        audio.removeEventListener("playing", onPlaying);
      }
      stopPs1StartupAudio();
    };
  }, [isOpen, startContentFadeOut]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050B14] select-none"
      aria-label="PisethPay Startup Intro"
    >
      {/* Only Logo and Text animate with Pure Opacity Fade In & Fade Out (no scale, bounce, spring, or slide) */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: contentFadingOut ? 0 : 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="relative z-10 flex w-full max-w-3xl flex-col items-center justify-center px-6 text-center"
      >
        <AnimatePresence mode="wait">
          {stage === 1 ? (
            /* STAGE 1: Sony Computer Entertainment Style — TP Diamond (0-0.8s) -> Scale Down + Fade In Title & 2-Line Subtitle (0.8-2.3s) */
            <motion.div
              key="ps1-stage-1-wordmark"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: "easeInOut" }}
              className="flex flex-col items-center"
            >
              {/* Above Diamond: PisethPay™ (fades in smoothly during 0.8 - 2.3s) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: stage1Expanded ? 1 : 0 }}
                transition={{ duration: 1.15, ease: "easeInOut" }}
                className="relative mb-8 inline-flex items-start sm:mb-10"
              >
                <h1
                  className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-400 bg-clip-text text-transparent"
                  style={{
                    filter:
                      "drop-shadow(0 0 28px rgba(34, 211, 238, 0.44)) drop-shadow(0 0 14px rgba(16, 185, 129, 0.3))",
                  }}
                >
                  PisethPay
                </h1>
                <span className="ml-1 mt-1 text-base font-bold text-cyan-300 sm:mt-2 sm:text-xl">
                  ™
                </span>
              </motion.div>

              {/* Centerpiece: Glowing Cyan-to-Emerald "TP" Diamond Shape (0.0-0.8s prominent, 0.8-2.3s smooth scale down) */}
              <motion.div
                initial={{ opacity: 0, scale: 1.48 }}
                animate={{
                  opacity: 1,
                  scale: stage1Expanded ? 1 : 1.48,
                }}
                transition={{
                  opacity: { duration: 0.55, ease: "easeInOut" },
                  scale: { duration: 1.25, ease: "easeInOut" },
                }}
                className="relative flex items-center justify-center"
              >
                {/* Soft Cyan-Emerald Halo behind TP Diamond */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 rounded-full blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(34,211,238,0.34) 0%, rgba(16,185,129,0.2) 55%, transparent 80%)",
                  }}
                />

                {/* 45-degree Rotated Diamond Frame */}
                <div className="relative flex h-24 w-24 rotate-45 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 via-teal-400 to-emerald-400 p-[3px] shadow-[0_0_45px_rgba(34,211,238,0.55),0_0_85px_rgba(16,185,129,0.35)] sm:h-28 sm:w-28">
                  <div className="flex h-full w-full items-center justify-center rounded-[13px] bg-gradient-to-br from-cyan-500 via-teal-600 to-emerald-600 ring-1 ring-inset ring-white/45 shadow-inner">
                    <span className="-rotate-45 font-display text-4xl font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(5,11,20,0.45)] sm:text-5xl">
                      TP
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Below Diamond: 2-line Authoritative PS1 Sub-header (fades in smoothly during 0.8 - 2.3s) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: stage1Expanded ? 1 : 0 }}
                transition={{ duration: 1.15, ease: "easeInOut" }}
                className="mt-9 space-y-2.5 text-center sm:mt-11"
              >
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-white/95 sm:text-base sm:tracking-[0.3em] md:text-lg">
                  DIGITAL FINANCIAL TECHNOLOGY
                </p>
                <p className="font-display text-xs font-bold uppercase tracking-[0.28em] text-white/90 sm:text-base sm:tracking-[0.36em] md:text-lg">
                  OF CAMBODIA (D.F.T.C)
                </p>
              </motion.div>
            </motion.div>
          ) : (
            /* STAGE 2: Transparent PisethPay Logo + Luminous Divider + SMART FINANCE SYSTEM OF CAMBODIA / Developed by TryPiseth */
            <motion.div
              key="ps1-stage-2-logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.0, ease: "easeInOut" }}
              className="relative flex flex-col items-center"
            >
              {/* Soft static borderless backlight behind transparent logo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-10 -top-6 h-56 rounded-full blur-2xl sm:h-72"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(224, 242, 254, 0.34) 0%, rgba(34, 211, 238, 0.22) 42%, rgba(16, 185, 129, 0.1) 68%, transparent 82%)",
                }}
              />

              <img
                src={PS1_LOGO_SRC}
                alt="PisethPay Logo"
                className="relative h-44 w-auto object-contain sm:h-60"
                style={{
                  filter:
                    "drop-shadow(0 0 18px rgba(186, 230, 253, 0.5)) drop-shadow(0 0 40px rgba(34, 211, 238, 0.42)) drop-shadow(0 0 70px rgba(16, 185, 129, 0.3))",
                }}
              />

              <div className="mt-7 h-[2px] w-56 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-emerald-400 sm:w-72" />

              <div className="mt-5 space-y-2">
                <p className="font-display text-xs font-bold uppercase tracking-[0.28em] text-cyan-100/95 sm:text-sm">
                  SMART FINANCE SYSTEM OF CAMBODIA
                </p>
                <p className="text-xs font-medium tracking-[0.18em] text-emerald-300/85 sm:text-sm">
                  Developed by TryPiseth.LLC
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Bottom-Right Skip Intro Button (pure opacity fade) */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: contentFadingOut ? 0 : 1 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        type="button"
        onClick={handleSkip}
        className="fixed bottom-6 right-6 z-20 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/75 px-4 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md hover:border-cyan-400/45 hover:bg-slate-800/90 hover:text-white transition-colors cursor-pointer"
      >
        <span>{t.skipIntro}</span>
        <SkipForward className="h-3.5 w-3.5 text-cyan-300" />
      </motion.button>
    </div>
  );
}
