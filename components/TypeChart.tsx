"use client";

import { useState } from "react";
import { TYPE_ORDER, TYPE_COLORS } from "@/lib/constants";
import { TypeBadge } from "@/components/TypeBadge";

type TypeRow = {
  name: string;
  nameEn: string;
  damageRelations: Record<string, number>;
};

export function TypeChart({ types }: { types: TypeRow[] }) {
  const [mode, setMode] = useState<"attack" | "defense">("attack");
  const [active, setActive] = useState<string | null>(null);
  const rel = (att: string, def: string) => types.find((t) => t.name === def)?.damageRelations[att] ?? 1;

  const summary =
    mode === "attack"
      ? TYPE_ORDER.filter((def) => active && rel(active, def) !== 1)
      : TYPE_ORDER.filter((att) => active && rel(att, active) !== 1);

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {(["attack", "defense"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setActive(null);
              }}
              className={
                "rounded-md px-4 py-1.5 text-sm font-bold " +
                (mode === m ? "bg-white text-ink shadow-sm" : "text-muted")
              }
            >
              {m === "attack" ? "攻击" : "防御"}
            </button>
          ))}
        </div>
        <div className="text-sm text-muted">
          {active ? (
            <>
              当前查看：<TypeBadge type={active} />
            </>
          ) : (
            mode === "attack" ? "点击左侧属性查看打击面" : "点击顶部属性查看防守面"
          )}
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-2 rounded-lg border border-line bg-white p-4 shadow-sm">
        {!active && <span className="text-sm text-muted">选择属性后显示详情</span>}
        {summary.length === 0 && active && <span className="text-sm text-muted">该属性没有显著克制关系</span>}
        {summary.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {summary.map((t) => {
              const m = mode === "attack" ? rel(active!, t) : rel(t, active!);
              return (
                <span
                  key={t}
                  className={
                    "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold " +
                    (m === 2
                      ? "bg-red-50 text-red-700"
                      : m === 0.5
                        ? "bg-blue-50 text-blue-700"
                        : "bg-gray-100 text-gray-700")
                  }
                >
                  <TypeBadge type={t} /> ×{m}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
        <table className="w-full min-w-[720px] border-collapse text-center text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-slate-50 px-2 py-2 font-bold text-muted">攻\防</th>
              {TYPE_ORDER.map((t) => (
                <th
                  key={t}
                  onClick={() => mode === "defense" && setActive(active === t ? null : t)}
                  className={
                    "cursor-pointer whitespace-nowrap px-2 py-2 font-bold " +
                    (active === t && mode === "defense" ? "bg-blue-100 text-blue-700" : "bg-slate-50 text-muted hover:bg-blue-50")
                  }
                  style={{ color: active === t && mode === "defense" ? undefined : TYPE_COLORS[t] }}
                >
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPE_ORDER.map((att) => (
              <tr key={att}>
                <th
                  onClick={() => mode === "attack" && setActive(active === att ? null : att)}
                  className={
                    "sticky left-0 z-10 cursor-pointer whitespace-nowrap px-2 py-1.5 font-bold " +
                    (active === att && mode === "attack" ? "bg-blue-100 text-blue-700" : "bg-slate-50 text-muted hover:bg-blue-50")
                  }
                  style={{ color: active === att && mode === "attack" ? undefined : TYPE_COLORS[att] }}
                >
                  {att}
                </th>
                {TYPE_ORDER.map((def) => {
                  const m = rel(att, def);
                  const cls =
                    m === 0
                      ? "bg-gray-900 text-white font-bold"
                      : m === 2
                        ? "bg-red-100 text-red-700 font-bold"
                        : m === 0.5
                          ? "bg-blue-100 text-blue-700 font-semibold"
                          : "text-slate-300";
                  const activeCell = active === att || active === def;
                  return (
                    <td
                      key={def}
                      className={
                        "px-2 py-1.5 " +
                        cls +
                        (activeCell ? " ring-1 ring-blue-400" : "")
                      }
                    >
                      {m === 1 ? "" : m}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
