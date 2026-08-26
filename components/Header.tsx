"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "首页" },
  { href: "/pokedex", label: "图鉴" },
  { href: "/moves", label: "招式" },
  { href: "/type-chart", label: "克制" },
  { href: "/compare", label: "对比" },
  { href: "/rankings", label: "排行" },
  { href: "/favorites", label: "收藏" },
  { href: "/calculator", label: "伤害" },
  { href: "/team-checker", label: "队伍" },
];

export function Header() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-extrabold">
          <span className="inline-block h-6 w-6 rounded-full border-2 border-ink relative overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-1/2 bg-red-600" />
            <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white" />
          </span>
          宝可梦图鉴
        </Link>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto">
          {NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold " +
                  (active
                    ? "bg-blue-600 text-white"
                    : "text-muted hover:bg-slate-100 hover:text-ink")
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
