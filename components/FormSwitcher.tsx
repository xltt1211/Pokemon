"use client";

import { useState } from "react";
import { ShinyImage } from "@/components/ShinyImage";
import { TypeBadge } from "@/components/TypeBadge";
import { StatBars } from "@/components/StatBars";
import { statTotal } from "@/lib/battle";

export type FormData = {
  id: number;
  nameZh: string;
  nameEn: string;
  formName: string;
  type1: string;
  type2: string | null;
  abilities: string;
  hiddenAbility: string | null;
  statsHp: number;
  statsAtk: number;
  statsDef: number;
  statsSpa: number;
  statsSpd: number;
  statsSpe: number;
  spriteUrl: string | null;
  spriteShinyUrl: string | null;
};

export function FormSwitcher({
  baseName,
  forms,
}: {
  baseName: string;
  forms: FormData[];
}) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const active = forms.find((f) => f.id === activeId) ?? null;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveId(null)}
          className={
            "rounded-lg px-3 py-1.5 text-sm font-bold " +
            (active === null
              ? "bg-blue-600 text-white"
              : "border border-line bg-white text-muted hover:border-blue-300 hover:text-blue-700")
          }
        >
          {baseName}
        </button>
        {forms.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setActiveId(f.id)}
            className={
              "rounded-lg px-3 py-1.5 text-sm font-bold " +
              (active?.id === f.id
                ? "bg-blue-600 text-white"
                : "border border-line bg-white text-muted hover:border-blue-300 hover:text-blue-700")
            }
          >
            {f.nameZh}
          </button>
        ))}
      </div>

      {active && (
        <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
          <div className="flex aspect-square items-center justify-center rounded-lg border border-line bg-slate-50 p-4">
            <ShinyImage
              src={active.spriteUrl}
              shinySrc={active.spriteShinyUrl}
              alt={active.nameZh}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex flex-col gap-4">
            <div>
              <div className="text-sm font-extrabold">{active.nameZh}</div>
              <div className="text-xs text-muted">{active.nameEn}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[active.type1, active.type2].filter(Boolean).map((t) => (
                  <TypeBadge key={t as string} type={t as string} />
                ))}
              </div>
              <div className="mt-3 text-xs font-bold text-muted">
                种族值总和 {statTotal(active)}
              </div>
            </div>
            <div className="rounded-lg border border-line bg-slate-50 p-3">
              <StatBars stats={active} />
            </div>
            <div className="rounded-lg border border-line bg-slate-50 px-4 py-3 text-sm">
              <div className="font-extrabold">
                {active.abilities.split("|").filter(Boolean).join(" / ")}
              </div>
              {active.hiddenAbility && (
                <div className="mt-1 text-amber-800">隐藏 · {active.hiddenAbility}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
