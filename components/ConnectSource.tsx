"use client";

import { useRef, useState } from "react";
import { Check, Download, FileArchive, Plug } from "lucide-react";
import { rotateKey } from "@/app/actions";
import { injectAndroid } from "@/lib/inject-android";

type Props = { appId?: string; apiKey?: string; dbId?: string };
type Done = { url: string; name: string; changes: string[] };

// One tap: takes an Android project .zip, adds the reporting code, returns a new .zip.
// Everything runs in the browser, so the source code and the API key stay on this device.
export default function ConnectSource({ appId, apiKey, dbId }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);

  function save(d: Done) {
    const a = document.createElement("a");
    a.href = d.url;
    a.download = d.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function run() {
    setError("");
    if (done) URL.revokeObjectURL(done.url);
    setDone(null);
    if (!file) return setError("Choose your project's source code .zip first.");
    setBusy(true);
    try {
      let id = appId;
      let key = apiKey;
      if (!key) {
        if (!confirm("This creates a new API key for this app. The old key stops working. Continue?")) return;
        setStep("Creating a new API key...");
        const r = await rotateKey(dbId ?? "");
        if ("error" in r) throw new Error(r.error);
        id = r.appId;
        key = r.apiKey;
      }
      const out = await injectAndroid(file, { baseUrl: window.location.origin, appId: id ?? "", apiKey: key ?? "" }, setStep);
      const d = { url: URL.createObjectURL(out.blob), name: out.fileName, changes: out.changes };
      setDone(d);
      save(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
      setStep("");
    }
  }

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Plug size={20} />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold">Auto-connect Android source code</h2>
          <p className="mt-1 text-sm text-ink/70">
            Upload your Android project as a .zip. Master Controller adds the reporting code for you and gives back a new .zip.
            It runs in this browser, so your source code never leaves this device.
          </p>
        </div>
      </div>

      <input
        ref={input}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={(e) => {
          setFile(e.target.files?.[0] ?? null);
          setError("");
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="mt-4 flex w-full items-center gap-3 rounded-xl border border-dashed border-ink/30 bg-white/70 px-4 py-3 text-left text-sm hover:border-brand"
      >
        <FileArchive size={18} className="flex-none text-brand" />
        <span className="min-w-0 flex-1 truncate">{file ? file.name : "Choose the source code .zip"}</span>
      </button>

      <button type="button" onClick={run} disabled={busy} className="btn-primary mt-3 w-full disabled:opacity-60">
        {busy ? step || "Working..." : "Connect source code"}
      </button>

      {error && <p role="alert" className="mt-3 text-sm text-bad">{error}</p>}

      {done && (
        <div className="mt-4 rounded-xl bg-ok/10 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium text-ok"><Check size={16} /> Done. Your new zip is downloading.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/80">
            {done.changes.map((c) => <li key={c} className="break-all">{c}</li>)}
          </ul>
          <button type="button" onClick={() => save(done)} className="btn-ghost mt-3">
            <Download size={16} /> Download again
          </button>
          <p className="mt-3 text-xs text-ink/60">
            Open it in Android Studio, build the APK and run it once. This app then shows its permissions within seconds.
            The zip contains your API key, so do not upload it to a public GitHub repo.
          </p>
        </div>
      )}
    </div>
  );
}
