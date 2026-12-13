"use client";

import { motion } from "framer-motion";

export default function RiskBar({ high, medium, low }: { high: number; medium: number; low: number }) {
  const total = high + medium + low || 1;
  const seg = [
    { n: high, c: "bg-bad", l: "High" },
    { n: medium, c: "bg-gold", l: "Medium" },
    { n: low, c: "bg-ok", l: "Low" },
  ];
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-ink/10">
        {seg.map((s, i) => (
          <motion.div
            key={s.l}
            className={s.c}
            initial={{ width: 0 }}
            animate={{ width: `${(s.n / total) * 100}%` }}
            transition={{ duration: 0.9, delay: 0.15 * i, ease: "easeOut" }}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {seg.map((s) => (
          <span key={s.l} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${s.c}`} />
            {s.l} <b>{s.n}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
