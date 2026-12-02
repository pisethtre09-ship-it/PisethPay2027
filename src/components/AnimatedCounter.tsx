import { useEffect, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import type { Currency } from "../types/finance";
import { formatMoney } from "../utils/currency";

interface AnimatedCounterProps {
  value: number;
  currency: Currency;
  className?: string;
}

export function AnimatedCounter({ value, currency, className = "" }: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const spring = useSpring(value, {
    stiffness: 110,
    damping: 22,
    mass: 0.7,
  });
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }
    spring.set(value);
  }, [value, spring, prefersReduced]);

  useMotionValueEvent(spring, "change", (latest) => {
    setDisplayValue(latest);
  });

  return (
    <span className={`font-mono-nums tabular-nums ${className}`}>
      {formatMoney(prefersReduced ? value : displayValue, currency)}
    </span>
  );
}
