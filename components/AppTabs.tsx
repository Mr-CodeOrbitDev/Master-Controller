"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, Smartphone, ChevronLeft } from "lucide-react";
import { RISK, byKey, riskCounts, summarize, type Perm } from "@/lib/permissions";
import PermIcon from "./PermIcon";
import AppLogo from "./AppLogo";
import RiskBar from "./RiskBar";
import { Counter } from "./motion";

const TABS = [
  { id: "dash", label: "Permission Dashboard", Icon: LayoutGrid },
  { id: "screen", label: "Screen View", Icon: Smartphone },
];

export default function AppTabs({ name, logo, perms }: { name: string; logo: string | null; perms: Perm[] }) {
  const [tab, setTab] = useState("dash");
  const known = perms.filter((p) => byKey[p.key]);
  return (
    <>
      <div className="glass inline-flex max-w-full rounded-2xl p-1">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`relative z-10 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium sm:px-4 ${tab === id ? "text-white" : "text-ink/70"}`}
          >
            {tab === id && (
              <motion.span layoutId="tab-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
            )}
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="mt-6"
        >
          {known.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <p className="font-display text-xl">No permissions reported yet</p>
              <p className="mt-1 text-sm text-ink/70">
                Send a report from this app to /api/report with its App ID and API key, and they appear here within seconds.
              </p>
            </div>
          ) : tab === "dash" ? (
            <Dash perms={known} />
          ) : (
            <Screen name={name} logo={logo} perms={known} />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Tile({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <p className={`font-display text-4xl font-semibold ${tone}`}><Counter value={value} /></p>
      <p className="mt-1 text-sm text-ink/60">{label}</p>
    </div>
  );
}

function Dash({ perms }: { perms: Perm[] }) {
  const s = summarize(perms);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <Tile label="Granted" value={s.granted} tone="text-ok" />
        <Tile label="Denied" value={s.denied} tone="text-ink/60" />
        <Tile label="High risk" value={s.high} tone="text-bad" />
      </div>
      <div className="glass rounded-2xl p-5">
        <h3 className="mb-3 font-display text-lg">Exposure by risk</h3>
        <RiskBar {...riskCounts(perms)} />
      </div>
      {(["Device", "Data", "Access"] as const).map((g) => {
        const rows = perms.filter((p) => byKey[p.key].group === g);
        if (!rows.length) return null;
        return (
          <section key={g}>
            <h3 className="mb-2 font-display text-lg">{g}</h3>
            <ul className="space-y-2">
              {rows.map((p, i) => {
                const d = byKey[p.key];
                const on = p.status === "granted";
                return (
                  <motion.li
                    key={p.key}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass flex flex-wrap items-center gap-3 rounded-xl px-4 py-3"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <PermIcon name={d.icon} size={17} />
                    </span>
                    <span className="min-w-0 flex-1 font-medium">{d.label}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${RISK[d.risk].cls}`}>{RISK[d.risk].label}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${on ? "bg-ok/10 text-ok" : "bg-ink/10 text-ink/60"}`}>
                      {on ? "Granted" : "Denied"}
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Screen({ name, logo, perms }: { name: string; logo: string | null; perms: Perm[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const allowed = perms.filter((p) => p.status === "granted").length;
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="flex items-center gap-2 text-sm text-ink/70">
        <span className="dot bg-ok" /> Mirror of what {name} holds right now
      </p>
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 140, damping: 16 }}
        className="w-[300px] overflow-hidden rounded-[42px] border-[9px] border-ink bg-white shadow-2xl shadow-ink/30"
      >
        <div className="mx-auto mt-2 h-5 w-24 rounded-full bg-ink" />
        <div className="px-4 pb-2 pt-3">
          <p className="flex items-center text-sm text-brand"><ChevronLeft size={18} />Settings</p>
          <div className="mt-3 flex items-center gap-3">
            <AppLogo logo={logo} name={name} size={40} />
            <div>
              <p className="font-display text-lg leading-tight">{name}</p>
              <p className="text-xs text-ink/60">{allowed} of {perms.length} allowed</p>
            </div>
          </div>
        </div>
        <ul className="max-h-[430px] overflow-y-auto px-2 pb-4">
          {perms.map((p, i) => {
            const d = byKey[p.key];
            const on = p.status === "granted";
            return (
              <motion.li key={p.key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
                <button
                  onClick={() => setOpen(open === p.key ? null : p.key)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-ink/5"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <PermIcon name={d.icon} size={16} />
                  </span>
                  <span className="flex-1 text-sm">{d.label}</span>
                  <span className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${on ? "bg-ok" : "bg-ink/20"}`}>
                    <motion.span
                      className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow"
                      initial={{ x: 0 }}
                      animate={{ x: on ? 20 : 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30, delay: 0.3 + i * 0.05 }}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open === p.key && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden px-3 pb-2 text-xs text-ink/60"
                    >
                      {RISK[d.risk].label} permission in the {d.group} group. Currently {on ? "allowed" : "not allowed"} for {name}.
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
      </motion.div>
    </div>
  );
}
