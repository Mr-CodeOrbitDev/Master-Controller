"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const layers = [
  { d: "M100 124 L170 159 L100 194 L30 159Z", fill: "#2B3568", delay: 0.1 },
  { d: "M100 72 L170 107 L100 142 L30 107Z", fill: "#3A3FD6", delay: 0.3 },
  { d: "M100 20 L170 55 L100 90 L30 55Z", fill: "#F0A12E", delay: 0.5 },
];

// Opening animation, shown once per browser session.
export default function Splash() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (sessionStorage.getItem("ms_splash")) {
      setShow(false);
      return;
    }
    sessionStorage.setItem("ms_splash", "1");
    const t = setTimeout(() => setShow(false), 2100);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
          exit={{ y: "-100%", transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
        >
          <svg viewBox="0 0 200 200" className="h-28 w-28">
            {layers.map((l) => (
              <motion.path
                key={l.d}
                d={l.d}
                fill={l.fill}
                initial={{ y: -70, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: l.delay, type: "spring", stiffness: 160, damping: 14 }}
              />
            ))}
            <motion.circle cx="100" cy="55" r="9" fill="#1B2140" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.85, type: "spring" }} />
          </svg>
          <motion.p
            className="mt-6 font-display text-2xl text-paper"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            Master Controller
          </motion.p>
          <motion.div
            className="mt-5 h-0.5 w-44 origin-left bg-gold"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 1.4, ease: "easeInOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
