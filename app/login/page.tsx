"use client";

import { useFormState, useFormStatus } from "react-dom";
import { motion } from "framer-motion";
import { login } from "@/app/actions";

function Go() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="btn-primary w-full disabled:opacity-60">{pending ? "Signing in..." : "Sign in"}</button>;
}

export default function LoginPage() {
  const [state, action] = useFormState(login, undefined);
  return (
    <main className="relative flex min-h-screen items-center justify-center p-5">
      <div className="watermark" style={{ left: 0 }} aria-hidden />
      <motion.form
        action={action}
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}
        className="glass relative z-10 w-full max-w-sm space-y-4 rounded-3xl p-7"
      >
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="h-12 w-12" />
          <h1 className="text-2xl font-semibold leading-tight">Master<br />Controller</h1>
        </div>
        <label className="block text-sm">
          Email
          <input name="email" type="email" required autoComplete="username" className="field mt-1" />
        </label>
        <label className="block text-sm">
          Password
          <input name="password" type="password" required autoComplete="current-password" className="field mt-1" />
        </label>
        {state?.error && <p role="alert" className="text-sm text-bad">{state.error}</p>}
        <Go />
      </motion.form>
    </main>
  );
}
