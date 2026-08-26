"use client";

import { useMemo, useState } from "react";
import {
  teamDefense,
  type TeamMember,
  type TypeMap,
} from "@/lib/team";
import { TYPE_ORDER } from "@/lib/constants";
import { TypeBadge } from "@/components/TypeBadge";

export function TeamChecker({
  pokemon,
  typeMap,
}: {
  pokemon: TeamMember[];
  typeMap: TypeMap;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [next, setNext] = useState<number>(pokemon[0]?.id ?? 0);
  const [query, setQuery] = useState("");

  const members = selected
    .map((id) => pokemon.find((p) => p.id === id))
    .filter((p): p is TeamMember => Boolean(p));

  const filtered = useMemo(() => {
    const q = query.trim();
    const list = pokemon.filter(
      (p) =>
        !q ||
        p.nameZh.includes(q) ||
        p.nameEn.toLowerCase().includes(q.toLowerCase()) ||
        String(p.id).includes(q),
    );
    const current = pokemon.find((p) => p.id === next);
    return current && !list.some((p) => p.id === current.id) ? [current, ...list] : list;
  }, [pokemon, query, next]);

  const defense = useMemo(
    () => teamDefense(members, typeMap),
    [members, typeMap],
  );
  const blindSpots = defense
    .filter((r) => r.weak.length > 0)
    .sort((a, b) => b.weak.length - a.weak.length);

  const add = () => {
    if (selected.length >= 6 || selected.includes(next)) return;
    setSelected([...selected, next]);
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-extrabold">选择队伍（最多 6 只）</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索编号 / 名称"
            className="min-w-[220px] flex-1 rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
          />
          <select
            value={next}
            onChange={(e) => setNext(Number(e.target.value))}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          >
            {filtered.map((p) => (
              <option key={p.id} value={p.id}>
                #{String(p.id).padStart(4, "0")} {p.nameZh}
              </option>
            ))}
          </select>
          <button
            onClick={add}
            disabled={selected.length >= 6}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-40"
          >
            添加
          </button>
          <button
            onClick={() => setSelected([])}
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700"
          >
            清空
          </button>
        </div>
        {members.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {members.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-slate-50 px-3 py-1.5 text-sm font-semibold"
              >
                {m.nameZh}
                <TypeBadge type={m.type1} />
                {m.type2 && <TypeBadge type={m.type2} />}
                <button
                  type="button"
                  aria-label={`移除 ${m.nameZh}`}
                  onClick={() => setSelected(selected.filter((id) => id !== m.id))}
                  className="ml-1 rounded-md bg-slate-200 px-1.5 text-xs font-bold text-muted hover:bg-red-100 hover:text-red-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {members.length === 0 ? (
        <section className="rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-muted">
          先选择至少一只宝可梦，查看队伍的属性盲点
        </section>
      ) : (
        <>
          <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold">防守盲点</h2>
            {blindSpots.length === 0 ? (
              <div className="text-sm text-muted">队伍没有明显的属性弱点</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {blindSpots.map((r) => (
                  <span
                    key={r.type}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2 py-1 text-sm font-semibold text-red-700"
                  >
                    <TypeBadge type={r.type} />
                    克制 {r.weak.length} 只
                  </span>
                ))}
              </div>
            )}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold text-muted">
                  <tr>
                    <th className="px-3 py-2">攻击属性</th>
                    <th className="px-3 py-2">弱点（≥2 倍）</th>
                    <th className="px-3 py-2">抵抗（≤0.5 倍）</th>
                    <th className="px-3 py-2">免疫</th>
                  </tr>
                </thead>
                <tbody>
                  {defense.map((r) => (
                    <tr key={r.type} className="border-t border-line">
                      <td className="px-3 py-2">
                        <TypeBadge type={r.type} />
                      </td>
                      <td className="px-3 py-2 text-red-700">
                        {r.weak.length ? r.weak.map((m) => m.nameZh).join("、") : "—"}
                      </td>
                      <td className="px-3 py-2 text-blue-700">
                        {r.resist.length ? r.resist.map((m) => m.nameZh).join("、") : "—"}
                      </td>
                      <td className="px-3 py-2 text-gray-600">
                        {r.immune.length ? r.immune.map((m) => m.nameZh).join("、") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold">属性打击面（本系）</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold text-muted">
                  <tr>
                    <th className="px-3 py-2">防御属性</th>
                    {members.map((m) => (
                      <th key={m.id} className="px-3 py-2">
                        {m.nameZh}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TYPE_ORDER.map((type) => (
                    <tr key={type} className="border-t border-line">
                      <td className="px-3 py-2">
                        <TypeBadge type={type} />
                      </td>
                      {members.map((m) => {
                        const offense = (() => {
                          const types = [m.type1, m.type2].filter(Boolean) as string[];
                          return types.reduce(
                            (acc, t) => acc * (typeMap[t]?.[type] ?? 1),
                            1,
                          );
                        })();
                        return (
                          <td
                            key={m.id}
                            className={
                              "px-3 py-2 font-bold " +
                              (offense >= 2
                                ? "text-red-600"
                                : offense < 1 && offense > 0
                                  ? "text-blue-500"
                                  : "text-gray-400")
                            }
                          >
                            {offense >= 2 ? `×${offense}` : offense === 0 ? "免疫" : offense < 1 ? `×${offense}` : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
