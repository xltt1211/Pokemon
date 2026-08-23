"use client";

import { useState } from "react";
import { STAT_META } from "@/lib/constants";
import { statTotal } from "@/lib/battle";
import { PokemonImage } from "@/components/PokemonImage";
import { TypeBadge } from "@/components/TypeBadge";

type ComparePokemon = {
  id: number;
  nameZh: string;
  nameEn: string;
  type1: string;
  type2: string | null;
  artworkUrl: string | null;
  spriteUrl: string | null;
  statsHp: number;
  statsAtk: number;
  statsDef: number;
  statsSpa: number;
  statsSpd: number;
  statsSpe: number;
};

const STAT_ROWS: Array<{
  key: (typeof STAT_META)[number]["key"] | "total";
  label: string;
  color: string;
}> = [...STAT_META, { key: "total", label: "总和", color: "#20242e" }];

export function CompareTool({ pokemon }: { pokemon: ComparePokemon[] }) {
  const [selected, setSelected] = useState<number[]>([pokemon[0]?.id, pokemon[1]?.id].filter(Boolean) as number[]);
  const [next, setNext] = useState<number>(pokemon[2]?.id ?? pokemon[0]?.id);
  const mons = selected.map((id) => pokemon.find((p) => p.id === id)).filter(Boolean) as ComparePokemon[];

  const add = () => {
    if (!selected.includes(next) && selected.length < 4) setSelected([...selected, next]);
  };

  const maxStat = Math.max(...mons.map((m) => statTotal(m)), 1);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={next}
          onChange={(e) => setNext(Number(e.target.value))}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          {pokemon.map((p) => (
            <option key={p.id} value={p.id}>
              #{String(p.id).padStart(4, "0")} {p.nameZh}
            </option>
          ))}
        </select>
        <button
          onClick={add}
          disabled={selected.length >= 4}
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

      {mons.length === 0 && (
        <div className="mt-8 text-center text-sm text-muted">至少选择 2 只宝可梦</div>
      )}
      {mons.length >= 2 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-3 py-3 text-left font-bold text-muted">宝可梦</th>
                {mons.map((m) => (
                  <th key={m.id} className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <PokemonImage
                        src={m.artworkUrl ?? ""}
                        fallbackSrc={m.spriteUrl ?? undefined}
                        alt={m.nameZh}
                        className="h-12 w-12 object-contain"
                      />
                      <span className="text-left">
                        <span className="block font-extrabold">{m.nameZh}</span>
                        <span className="block text-xs text-muted">{m.nameEn}</span>
                        <span className="mt-1 flex gap-1">
                          <TypeBadge type={m.type1} />
                          {m.type2 && <TypeBadge type={m.type2} />}
                        </span>
                      </span>
                      <button
                        onClick={() => setSelected(selected.filter((id) => id !== m.id))}
                        className="ml-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-muted hover:bg-red-100 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STAT_ROWS.map((s) => (
                <tr key={s.label} className="border-t border-line">
                  <th className="px-3 py-3 text-left font-bold" style={{ color: s.color }}>
                    {s.label}
                  </th>
                  {mons.map((m) => {
                    const v = s.key === "total" ? statTotal(m) : m[s.key];
                    const w = Math.round((v / maxStat) * 100);
                    return (
                      <td key={m.id} className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${w}%`, backgroundColor: s.color }}
                            />
                          </div>
                          <span className="w-8 text-right font-extrabold">{v}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
