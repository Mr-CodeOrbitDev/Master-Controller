"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export function Rise({ i = 0, className, children }: { i?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(i, 12) * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Counter({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const shown = useTransform(mv, (v) => Math.round(v));
  useEffect(() => {
    const c = animate(mv, value, { duration: 1.1, ease: "easeOut" });
    return () => c.stop();
  }, [mv, value]);
  return <motion.span>{shown}</motion.span>;
}

// Refreshes server data every few seconds so the dashboard stays live.
export function Live({ every = 15 }: { every?: number }) {
  const router = useRouter();
  const n = useRef(every);
  const [left, setLeft] = useState(every);
  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden) return;
      n.current -= 1;
      if (n.current <= 0) {
        n.current = every;
        router.refresh();
      }
      setLeft(n.current);
    }, 1000);
    return () => clearInterval(t);
  }, [router, every]);
  return (
    <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium">
      <span className="dot bg-ok" />
      Live
      <span className="tabular-nums text-ink/50">{left}s</span>
    </span>
  );
}
