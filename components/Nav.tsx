"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, Layers, Boxes, PlusCircle } from "lucide-react";

const items = [
  { href: "/", label: "Overview", Icon: LayoutDashboard },
  { href: "/onestack", label: "OneStack", Icon: Layers },
  { href: "/apps", label: "Connected Apps", Icon: Boxes },
  { href: "/register", label: "App Register", Icon: PlusCircle },
];

export default function Nav({ variant }: { variant: "side" | "bottom" }) {
  const path = usePathname();
  const side = variant === "side";
  return (
    <nav className={side ? "flex flex-col gap-1" : "flex justify-around"}>
      {items.map(({ href, label, Icon }) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`relative flex items-center gap-3 rounded-xl text-sm font-medium ${
              side ? "px-3.5 py-3" : "flex-col gap-1 px-4 py-2 text-xs"
            } ${on ? (side ? "text-white" : "text-brand") : side ? "text-paper/60 hover:text-paper" : "text-ink/60"}`}
          >
            {on && (
              <motion.span
                layoutId={`pill-${variant}`}
                className={`absolute inset-0 rounded-xl ${side ? "bg-white/15" : "bg-brand/10"}`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Icon size={side ? 18 : 20} className={`relative ${on && side ? "text-gold" : ""}`} />
            <span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
