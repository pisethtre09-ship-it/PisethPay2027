import { motion } from "motion/react";
import { ExternalLink, Headphones, Info, Phone } from "lucide-react";
import type { Language } from "../types/finance";
import { TRANSLATIONS } from "../i18n/translations";

interface AboutSupportSectionProps {
  language: Language;
}

export const SUPPORT_PHONES = [
  { display: "088 294 9316", href: "tel:0882949316" },
  { display: "097 737 7377", href: "tel:0977377377" },
] as const;

export const FACEBOOK_URL = "https://www.facebook.com/mazerseth6769/";

export function AboutSupportSection({ language }: AboutSupportSectionProps) {
  const t = TRANSLATIONS[language];

  return (
    <section id="about" className="glass-surface rounded-3xl p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* About PisethPay */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Info className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-semibold text-white">{t.aboutTitle}</h2>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">
            {t.aboutDescription}
          </p>
        </div>

        {/* Customer Support & Contact */}
        <div className="border-t border-white/10 pt-6 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <Headphones className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-semibold text-white">{t.supportTitle}</h2>
          </div>

          <p className="text-sm leading-relaxed text-slate-200">
            {t.supportMessage}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {SUPPORT_PHONES.map((phone) => (
              <motion.a
                key={phone.href}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                href={phone.href}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-slate-950/65 px-4 py-2.5 text-sm font-mono-nums font-medium text-emerald-300 hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 text-emerald-400" />
                <span>{phone.display}</span>
              </motion.a>
            ))}

            <motion.a
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1877F2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#166FE5] transition-colors whitespace-nowrap shrink-0"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0"
              >
                <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
              </svg>
              <span>{t.facebookChannelLabel}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-85" />
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
}
