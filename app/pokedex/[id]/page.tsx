import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTypeMap, type TypeRelationMap } from "@/lib/data";
import { monDefenseMultiplier, statTotal } from "@/lib/battle";
import { TYPE_ORDER, TYPE_COLORS } from "@/lib/constants";
import { PokemonImage } from "@/components/PokemonImage";
import { TypeBadge } from "@/components/TypeBadge";
import { StatBars } from "@/components/StatBars";
import { EvolutionChain } from "@/components/EvolutionChain";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ShinyImage } from "@/components/ShinyImage";
import { FormSwitcher } from "@/components/FormSwitcher";

export async function generateStaticParams() {
  const rows = await prisma.pokemon.findMany({ select: { id: true } });
  return rows.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const pokemon = await prisma.pokemon.findUnique({ where: { id: Number(id) } });
  return { title: pokemon ? `${pokemon.nameZh} · 宝可梦图鉴` : "宝可梦图鉴" };
}

function resistGroups(monTypes: string[], typeMap: TypeRelationMap) {
  const groups: Record<number, string[]> = {};
  for (const t of TYPE_ORDER) {
    const m = monDefenseMultiplier(t, monTypes, typeMap);
    groups[m] = groups[m] ?? [];
    groups[m].push(t);
  }
  return groups;
}

export default async function PokemonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pokemon = await prisma.pokemon.findUnique({
    where: { id: Number(id) },
    include: {
      learnsets: { include: { move: true }, orderBy: [{ method: "asc" }, { level: "asc" }] },
    },
  });
  if (!pokemon) notFound();

  const typeMap = await getTypeMap();
  const monTypes = [pokemon.type1, pokemon.type2].filter(Boolean) as string[];
  const groups = resistGroups(monTypes, typeMap);
  const total = statTotal(pokemon);

  const abilityNames = [
    ...pokemon.abilities.split("|").filter(Boolean),
    ...(pokemon.hiddenAbility ? [pokemon.hiddenAbility] : []),
  ];
  const abilityRows = abilityNames.length
    ? await prisma.ability.findMany({ where: { nameZh: { in: abilityNames } } })
    : [];
  const abilityMap = new Map(abilityRows.map((a) => [a.nameZh, a]));

  const chainRootId = pokemon.chainRootId ?? pokemon.id;
  const evoRows = await prisma.evolution.findMany({ where: { chainRootId } });
  const chainIds = new Set<number>([chainRootId]);
  evoRows.forEach((r) => {
    if (r.fromId) chainIds.add(r.fromId);
    if (r.toId) chainIds.add(r.toId);
  });
  const chainMons = await prisma.pokemon.findMany({
    where: { id: { in: [...chainIds] } },
  });
  const chainMap = new Map(chainMons.map((m) => [m.id, m]));
  const forms = await prisma.pokemonForm.findMany({
    where: { pokemonId: pokemon.id },
    orderBy: { id: "asc" },
  });
  const learnsetGroups = pokemon.learnsets.reduce<Record<string, typeof pokemon.learnsets>>(
    (acc, l) => {
      (acc[l.method] ??= []).push(l);
      return acc;
    },
    {},
  );
  const LEARNSET_METHODS = ["等级", "招式机", "蛋招式", "教学", "形态变化"];

  const rows: Array<[number, string]> = [
    [4, "4 倍弱点"],
    [2, "2 倍弱点"],
    [1, "普通"],
    [0.5, "0.5 倍抵抗"],
    [0.25, "0.25 倍抗性"],
    [0, "免疫"],
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/pokedex" className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-blue-700">
        ← 返回图鉴
      </Link>
      <div className="mt-4 grid gap-5 lg:grid-cols-[340px_1fr]">
        <aside
          className="relative rounded-lg border border-line bg-white p-5 shadow-sm"
          style={{ backgroundColor: (TYPE_COLORS[pokemon.type1] ?? "#9096a0") + "18" }}
        >
          <FavoriteButton pokemonId={pokemon.id} className="absolute right-4 top-4" />
          <div className="flex aspect-square items-center justify-center rounded-lg bg-white/70 p-4">
            <ShinyImage
              src={pokemon.artworkUrl ?? ""}
              fallbackSrc={pokemon.spriteUrl ?? undefined}
              shinySrc={pokemon.artworkShinyUrl}
              shinyFallbackSrc={pokemon.spriteShinyUrl}
              alt={pokemon.nameZh}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="mt-4">
            <div className="text-xs font-bold text-muted">
              #{String(pokemon.id).padStart(4, "0")} · 第 {pokemon.generation} 世代
              {pokemon.legendary ? " · 传说" : pokemon.mythical ? " · 幻兽" : ""}
            </div>
            <h1 className="mt-1 text-3xl font-extrabold">{pokemon.nameZh}</h1>
            <div className="text-sm text-muted">
              {pokemon.nameEn} · {pokemon.nameJp}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {monTypes.map((t) => (
                <TypeBadge key={t} type={t} />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                ["分类", pokemon.category ?? "—"],
                ["身高", pokemon.height ? `${pokemon.height} m` : "—"],
                ["体重", pokemon.weight ? `${pokemon.weight} kg` : "—"],
                ["总和", `${total}`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-white/80 px-3 py-2">
                  <div className="text-xs text-muted">{k}</div>
                  <div className="text-sm font-extrabold">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="flex flex-col gap-4">
          <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold">种族值</h2>
            <StatBars stats={pokemon} />
          </section>
          <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold">特性</h2>
            <div className="flex flex-col gap-2">
              {pokemon.abilities
                .split("|")
                .filter(Boolean)
                .map((name) => (
                  <div key={name} className="rounded-lg border border-line bg-slate-50 px-4 py-3">
                    <div className="text-sm font-extrabold">{name}</div>
                    {abilityMap.get(name)?.desc && (
                      <p className="mt-1 text-sm leading-relaxed text-gray-600">
                        {abilityMap.get(name)?.desc}
                      </p>
                    )}
                  </div>
                ))}
              {pokemon.hiddenAbility && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                  <div className="text-sm font-extrabold text-amber-900">
                    隐藏 · {pokemon.hiddenAbility}
                  </div>
                  {abilityMap.get(pokemon.hiddenAbility)?.desc && (
                    <p className="mt-1 text-sm leading-relaxed text-amber-800">
                      {abilityMap.get(pokemon.hiddenAbility)?.desc}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
          <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold">属性抗性</h2>
            <div className="flex flex-col gap-2">
              {rows.map(([mult, label]) => {
                const types = groups[mult] ?? [];
                if (!types.length) return null;
                const cls =
                  mult === 0
                    ? "border-l-gray-700 bg-gray-100"
                    : mult > 1
                      ? "border-l-red-500 bg-red-50"
                      : mult < 1
                        ? "border-l-blue-500 bg-blue-50"
                        : "border-l-gray-200 bg-slate-50";
                return (
                  <div key={label} className={`flex items-start gap-3 rounded-md border-l-4 px-3 py-2 ${cls}`}>
                    <span className="w-24 shrink-0 pt-0.5 text-xs font-bold text-muted">{label}</span>
                    <span className="flex flex-wrap gap-1.5">
                      {types.map((t) => (
                        <TypeBadge key={t} type={t} />
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <section className="mt-5 rounded-lg border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-extrabold">进化链</h2>
        <EvolutionChain
          rootId={chainRootId}
          currentId={pokemon.id}
          edges={evoRows}
          mons={chainMap}
        />
      </section>

      {forms.length > 0 && (
        <section className="mt-5 rounded-lg border border-line bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-extrabold">形态</h2>
          <FormSwitcher baseName={pokemon.nameZh} forms={forms} />
        </section>
      )}

      <section className="mt-5 rounded-lg border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-extrabold">招式学习</h2>
        <div className="flex flex-col gap-3">
          {LEARNSET_METHODS.map((method) => {
            const rows = learnsetGroups[method] ?? [];
            if (!rows.length) return null;
            return (
              <details key={method} open={method === "等级"} className="rounded-lg border border-line">
                <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-extrabold">
                  <span>{method}</span>
                  <span className="text-xs font-semibold text-muted">{rows.length} 个招式</span>
                </summary>
                <div className="overflow-x-auto border-t border-line">
                  <table className="w-full min-w-[640px] border-collapse text-sm">
                    <thead className="bg-slate-50 text-left text-xs font-bold text-muted">
                      <tr>
                        <th className="px-3 py-2">等级</th>
                        <th className="px-3 py-2">招式</th>
                        <th className="px-3 py-2">属性</th>
                        <th className="px-3 py-2">分类</th>
                        <th className="px-3 py-2">威力</th>
                        <th className="px-3 py-2">命中</th>
                        <th className="px-3 py-2">PP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((l) => (
                        <tr key={l.id} className="border-t border-line hover:bg-blue-50">
                          <td className="px-3 py-2">{l.level ?? "—"}</td>
                          <td className="px-3 py-2 font-bold">
                            <Link href={`/moves/${l.moveId}`} className="hover:text-blue-700">
                              {l.move.nameZh}
                            </Link>
                          </td>
                          <td className="px-3 py-2">
                            <TypeBadge type={l.move.typeName} />
                          </td>
                          <td className="px-3 py-2">{l.move.cat}</td>
                          <td className="px-3 py-2">{l.move.power ?? "—"}</td>
                          <td className="px-3 py-2">{l.move.accuracy ?? "—"}</td>
                          <td className="px-3 py-2">{l.move.pp ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {pokemon.flavor && (
        <section className="mt-5 rounded-lg border border-line bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-lg font-extrabold">图鉴描述</h2>
          <p className="leading-relaxed text-gray-700">{pokemon.flavor}</p>
        </section>
      )}
    </main>
  );
}
