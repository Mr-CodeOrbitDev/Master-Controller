"use client";

import { useState } from "react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { UploadCloud, ShieldCheck, Plug, Check, Copy, ImagePlus, FileCode2 } from "lucide-react";
import { registerApp } from "@/app/actions";
import { CATALOG, parseManifest } from "@/lib/permissions";
import PermIcon from "./PermIcon";
import ConnectSource from "./ConnectSource";

const STEPS = [
  { label: "Upload", Icon: UploadCloud },
  { label: "Permissions", Icon: ShieldCheck },
  { label: "API & App ID", Icon: Plug },
];
const DOT = { high: "bg-bad", medium: "bg-gold", low: "bg-ok" } as const;

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
      {pending ? "Registering..." : "Register app"}
    </button>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div>
      <p className="mb-1 text-sm text-ink/70">{label}</p>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-xl bg-ink px-3 py-2.5 text-xs text-paper">{value}</code>
        <button
          type="button"
          className="btn-ghost !px-3"
          onClick={() => {
            navigator.clipboard.writeText(value);
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          }}
        >
          {done ? <Check size={16} className="text-ok" /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
}

export default function RegisterWizard() {
  const [state, action] = useFormState(registerApp, undefined);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [kind, setKind] = useState("nextjs");
  const [logo, setLogo] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [site, setSite] = useState("");
  const [admin, setAdmin] = useState("");
  const [connector, setConnector] = useState("");
  const [secret, setSecret] = useState("");
  const [note, setNote] = useState("");

  const toggle = (k: string) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  function onLogo(f?: File) {
    if (!f) return;
    if (f.size > 300 * 1024) return setNote("Logo must be under 300 KB.");
    const r = new FileReader();
    r.onload = () => setLogo(String(r.result));
    r.readAsDataURL(f);
  }
  function onManifest(f?: File) {
    if (!f) return;
    f.text().then((t) => {
      const keys = parseManifest(t);
      setPicked((p) => Array.from(new Set([...p, ...keys])));
      setNote(keys.length ? `Imported ${keys.length} permission${keys.length > 1 ? "s" : ""} from ${f.name}.` : "No known permissions found in that file.");
    });
  }

  if (state?.done) {
    const { id, appId, apiKey } = state.done;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const curl = `curl -X POST ${origin}/api/report \\\n  -H "x-app-id: ${appId}" \\\n  -H "x-api-key: ${apiKey}" \\\n  -H "content-type: application/json" \\\n  -d '{"permissions":[{"key":"camera","status":"granted"}]}'`;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass max-w-2xl space-y-5 rounded-2xl p-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.15 }} className="flex h-12 w-12 items-center justify-center rounded-full bg-ok text-white">
          <Check />
        </motion.div>
        <div>
          <h2 className="text-2xl font-semibold">{name} is registered</h2>
          <p className="mt-1 text-sm text-ink/70">Copy the API key now. It is shown only once and is stored as a hash.</p>
        </div>
        <CopyField label="App ID" value={appId} />
        <CopyField label="API key" value={apiKey} />
        <CopyField label="Report endpoint" value={`${origin}/api/report`} />
        <div>
          <p className="mb-1 text-sm text-ink/70">Test it from a terminal</p>
          <pre className="overflow-x-auto rounded-xl bg-ink p-3 text-xs leading-relaxed text-paper">{curl}</pre>
        </div>
        <ConnectSource appId={appId} apiKey={apiKey} />
        <div className="flex gap-2">
          <Link href={`/apps/${id}`} className="btn-primary">View app</Link>
          <Link href="/apps" className="btn-ghost">All apps</Link>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      action={action}
      onKeyDown={(e) => {
        if (e.key === "Enter" && step < 2 && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault();
      }}
      className="max-w-2xl"
    >
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="logo" value={logo} />
      <input type="hidden" name="permissions" value={JSON.stringify(picked)} />
      <input type="hidden" name="site_url" value={site} />
      <input type="hidden" name="admin_url" value={admin} />
      <input type="hidden" name="connector_url" value={connector} />
      <input type="hidden" name="connector_secret" value={secret} />

      <div className="relative mb-6 flex justify-between">
        <div className="absolute left-5 right-5 top-5 h-0.5 bg-ink/10">
          <motion.div className="h-full bg-brand" animate={{ width: `${(step / 2) * 100}%` }} transition={{ duration: 0.4 }} />
        </div>
        {STEPS.map(({ label, Icon }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => i <= step && setStep(i)}
            className="relative z-10 flex flex-col items-center gap-2 text-xs font-medium"
          >
            <motion.span
              animate={{ scale: i === step ? 1.15 : 1 }}
              className={`flex h-10 w-10 items-center justify-center rounded-full ${i <= step ? "bg-brand text-white shadow-lg shadow-brand/30" : "bg-white text-ink/50"}`}
            >
              {i < step ? <Check size={18} /> : <Icon size={18} />}
            </motion.span>
            {label}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl p-6">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="space-y-4">
            {step === 0 && (
              <>
                <h2 className="text-2xl font-semibold">Upload</h2>
                <label className="block text-sm">
                  App name
                  <input value={name} onChange={(e) => setName(e.target.value)} className="field mt-1" placeholder="GlobePath Consultancy" />
                </label>
                <label className="block text-sm">
                  Type
                  <select value={kind} onChange={(e) => setKind(e.target.value)} className="field mt-1">
                    <option value="nextjs">Next.js</option>
                    <option value="php">PHP / MySQL</option>
                    <option value="supabase">Supabase</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="press flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand/30 bg-white/60 p-5 text-center text-sm">
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logo} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    ) : (
                      <ImagePlus className="text-brand" />
                    )}
                    {logo ? "Change logo" : "Upload app logo"}
                    <span className="text-xs text-ink/50">PNG or JPG, up to 300 KB</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
                  </label>
                  <label className="press flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-gold/50 bg-white/60 p-5 text-center text-sm">
                    <FileCode2 className="text-gold" />
                    Import permissions file
                    <span className="text-xs text-ink/50">AndroidManifest.xml or a JSON list</span>
                    <input type="file" accept=".xml,.json,.txt" className="sr-only" onChange={(e) => onManifest(e.target.files?.[0])} />
                  </label>
                </div>
                {note && <p role="status" className="text-sm text-brand">{note}</p>}
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="text-2xl font-semibold">Permissions</h2>
                <p className="text-sm text-ink/70">
                  Pick what this app holds. <b>{picked.length}</b> selected. The app can keep this list current by reporting to Master Controller.
                </p>
                {(["Device", "Data", "Access"] as const).map((g) => (
                  <div key={g}>
                    <p className="mb-2 text-sm font-medium text-ink/70">{g}</p>
                    <div className="flex flex-wrap gap-2">
                      {CATALOG.filter((c) => c.group === g).map((c) => {
                        const on = picked.includes(c.key);
                        return (
                          <motion.button
                            key={c.key}
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            onClick={() => toggle(c.key)}
                            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm ${on ? "border-brand bg-brand text-white shadow-md shadow-brand/25" : "border-line bg-white"}`}
                          >
                            <PermIcon name={c.icon} size={15} />
                            {c.label}
                            <span className={`h-1.5 w-1.5 rounded-full ${DOT[c.risk]}`} />
                            {on && <Check size={14} />}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-2xl font-semibold">API & App ID Connect</h2>
                <p className="text-sm text-ink/70">Your App ID and API key are created when you register.</p>
                <label className="block text-sm">
                  Site URL
                  <input value={site} onChange={(e) => setSite(e.target.value)} type="url" className="field mt-1" placeholder="https://example.com" />
                </label>
                <label className="block text-sm">
                  Admin panel URL
                  <input value={admin} onChange={(e) => setAdmin(e.target.value)} type="url" className="field mt-1" placeholder="https://example.com/admin" />
                </label>
                <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    Stats connector URL (optional)
                    <input value={connector} onChange={(e) => setConnector(e.target.value)} type="url" className="field mt-1" placeholder="https://example.com/api/masterstack" />
                  </label>
                  <label className="block text-sm">
                    Connector secret
                    <input value={secret} onChange={(e) => setSecret(e.target.value)} type="password" autoComplete="off" className="field mt-1" />
                  </label>
                </div>
                {state?.error && <p role="alert" className="text-sm text-bad">{state.error}</p>}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex justify-between">
          <button type="button" className="btn-ghost" style={{ visibility: step === 0 ? "hidden" : "visible" }} onClick={() => setStep(step - 1)}>
            Back
          </button>
          {step < 2 ? (
            <button type="button" className="btn-primary disabled:opacity-50" disabled={step === 0 && !name.trim()} onClick={() => setStep(step + 1)}>
              Next
            </button>
          ) : (
            <Submit />
          )}
        </div>
      </div>
    </form>
  );
}
