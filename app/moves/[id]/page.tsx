import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TypeBadge } from "@/components/TypeBadge";
import { PokemonImage } from "@/components/PokemonImage";

export async function generateStaticParams() {
  const rows = await prisma.move.findMany({ select: { id: true } });
  return rows.map((m) => ({ id: String(m.id) }));
}

export default async function MoveDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const move = await prisma.move.findUnique({
    where: { id: Number(id) },
  });
  if (!move) notFound();

  const learnerRows = await prisma.learnset.findMany({
    where: { moveId: move.id },
    distinct: ["pokemonId"],
    select: { pokemonId: true },
    orderBy: { pokemonId: "asc" },
  });
  const learnerMons = await prisma.pokemon.findMany({
    where: { id: { in: learnerRows.slice(0, 60).map((l) => l.pokemonId) } },
    orderBy: { id: "asc" },
  });
  const learnerMap = new Map(learnerMons.map((m) => [m.id, m]));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/moves" className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-blue-700">
        ← 返回招式库
      </Link>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="rounded-lg border border-line bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-extrabold">{move.nameZh}</h1>
          <div className="text-sm text-muted">{move.nameEn}</div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <TypeBadge type={move.typeName} />
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-bold">{move.cat}</span>
          </div>
          <div className="mt-6 grid max-w-md grid-cols-3 gap-3">
            {[
              ["威力", move.power ?? "—"],
              ["命中", move.accuracy ?? "—"],
              ["PP", move.pp ?? "—"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="text-xs text-muted">{k}</div>
                <div className="mt-1 text-xl font-extrabold">{v}</div>
              </div>
            ))}
          </div>
          {move.priority !== 0 && (
            <div className="mt-3 inline-flex rounded-lg bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">
              优先度 {move.priority}
            </div>
          )}
          {move.desc && <p className="mt-4 leading-relaxed text-gray-700">{move.desc}</p>}
        </section>

        <section className="rounded-lg border border-line bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">可学习宝可梦</h2>
            <span className="text-xs font-semibold text-muted">共 {learnerRows.length} 只</span>
          </div>
          {learnerMap.size === 0 ? (
            <div className="text-sm text-muted">暂无数据</div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {learnerRows.slice(0, 60).map((l) => {
                const mon = learnerMap.get(l.pokemonId);
                if (!mon) return null;
                return (
                  <Link
                    key={l.pokemonId}
                    href={`/pokedex/${l.pokemonId}`}
                    className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 hover:border-blue-300 hover:bg-blue-50"
                  >
                    <PokemonImage
                      src={mon.spriteUrl ?? ""}
                      alt={mon.nameZh}
                      className="h-9 w-9 object-contain"
                    />
                    <span className="text-sm font-semibold">{mon.nameZh}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
