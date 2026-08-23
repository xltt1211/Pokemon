import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STAT_META } from "@/lib/constants";
import { statTotal } from "@/lib/battle";
import { PokemonImage } from "@/components/PokemonImage";

export const dynamic = "force-dynamic";

type StatKey = (typeof STAT_META)[number]["key"];

const FIELD_MAP: Record<string, StatKey | "total"> = {
  hp: "statsHp",
  atk: "statsAtk",
  def: "statsDef",
  spa: "statsSpa",
  spd: "statsSpd",
  spe: "statsSpe",
  total: "total",
};

export default async function RankingsPage({
  searchParams,
}: {
  searchParams: Promise<{ stat?: string }>;
}) {
  const sp = await searchParams;
  const stat = (sp.stat ?? "total") as keyof typeof FIELD_MAP;
  const field = FIELD_MAP[stat] ?? "total";

  const list =
    field === "total"
      ? await prisma.pokemon.findMany({ orderBy: { id: "asc" }, take: 2000 })
      : await prisma.pokemon.findMany({ orderBy: { [field]: "desc" }, take: 50 });

  const ranked =
    field === "total"
      ? [...list].sort((a, b) => statTotal(b) - statTotal(a)).slice(0, 50)
      : list;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">种族值排行</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["total", "总和"],
          ["hp", "HP"],
          ["atk", "攻击"],
          ["def", "防御"],
          ["spa", "特攻"],
          ["spd", "特防"],
          ["spe", "速度"],
        ].map(([key, label]) => (
          <Link
            key={key}
            href={`/rankings?stat=${key}`}
            className={
              "rounded-lg px-3 py-1.5 text-sm font-bold " +
              (stat === key ? "bg-blue-600 text-white" : "border border-line bg-white text-muted hover:border-blue-300 hover:text-blue-700")
            }
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold text-muted">
            <tr>
              <th className="px-3 py-2">排名</th>
              <th className="px-3 py-2">宝可梦</th>
              <th className="px-3 py-2">数值</th>
              <th className="px-3 py-2">总和</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((p, i) => {
              const value = field === "total" ? statTotal(p) : p[field];
              return (
                <tr key={p.id} className="border-t border-line hover:bg-blue-50">
                  <td className="px-3 py-2 font-bold text-muted">{i + 1}</td>
                  <td className="px-3 py-2">
                    <Link href={`/pokedex/${p.id}`} className="flex items-center gap-2 font-bold hover:text-blue-700">
                      <PokemonImage src={p.spriteUrl ?? ""} alt={p.nameZh} className="h-9 w-9 object-contain" />
                      <span>
                        <span className="block">{p.nameZh}</span>
                        <span className="block text-xs font-normal text-muted">{p.nameEn}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-2 font-extrabold">{value}</td>
                  <td className="px-3 py-2 text-muted">{statTotal(p)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
