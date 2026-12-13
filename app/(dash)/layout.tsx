import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/actions";
import Nav from "@/components/Nav";
import Splash from "@/components/Splash";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" className="h-10 w-10" />
      <span className="font-display text-lg leading-tight">Master<br />Controller</span>
    </Link>
  );
}

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Splash />
      <div className="watermark" aria-hidden />

      <aside className="fixed bottom-4 left-4 top-4 z-20 hidden w-60 flex-col gap-8 rounded-3xl bg-gradient-to-b from-ink to-[#222e66] p-5 text-paper shadow-2xl shadow-ink/30 md:flex">
        <Brand />
        <Nav variant="side" />
        <form action={logout} className="mt-auto">
          <button className="flex items-center gap-2 text-sm text-paper/70 hover:text-paper">
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </aside>

      <header className="relative z-20 flex items-center justify-between px-5 pt-5 md:hidden">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="h-8 w-8" />
          <span className="font-display">Master Controller</span>
        </Link>
        <form action={logout}>
          <button aria-label="Sign out" className="glass flex h-9 w-9 items-center justify-center rounded-full">
            <LogOut size={16} />
          </button>
        </form>
      </header>

      <main className="relative z-10 max-w-6xl p-5 pb-28 md:ml-[17rem] md:p-10">{children}</main>

      <div className="glass fixed inset-x-4 bottom-4 z-30 rounded-2xl p-1.5 md:hidden">
        <Nav variant="bottom" />
      </div>
    </div>
  );
}
