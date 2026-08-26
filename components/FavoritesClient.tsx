"use client";

import Link from "next/link";
import { PokemonCard } from "@/components/PokemonCard";
import { useFavorites } from "@/lib/use-favorites";
import { GENERATIONS } from "@/lib/constants";

type FavoritesPokemon = {
  id: number;
  nameZh: string;
  nameEn: string;
  type1: string;
  type2: string | null;
  artworkUrl: string | null;
  spriteUrl: string | null;
  generation: number;
  legendary: boolean;
  mythical: boolean;
};

export function FavoritesClient({ pokemon }: { pokemon: FavoritesPokemon[] }) {
  const { favorites } = useFavorites();
  const byId = new Map(pokemon.map((p) => [p.id, p]));
  const list = favorites
    .map((id) => byId.get(id))
    .filter((p): p is FavoritesPokemon => Boolean(p));
  const totalByGen = new Map<number, number>();
  for (const p of pokemon) {
    totalByGen.set(p.generation, (totalByGen.get(p.generation) ?? 0) + 1);
  }
  const collectedByGen = new Map<number, number>();
  for (const p of list) {
    collectedByGen.set(p.generation, (collectedByGen.get(p.generation) ?? 0) + 1);
  }
  const overall = pokemon.length ? (list.length / pokemon.length) * 100 : 0;

  return (
    <div>
      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-muted">
            图鉴完成度 {list.length} / {pokemon.length}（{overall.toFixed(1)}%）
          </div>
          <Link
            href="/pokedex"
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700"
          >
            去图鉴挑选
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {GENERATIONS.map((gen) => {
            const total = totalByGen.get(gen) ?? 0;
            const collected = collectedByGen.get(gen) ?? 0;
            const pct = total ? (collected / total) * 100 : 0;
            return (
              <div key={gen} className="rounded-lg bg-slate-50 px-3 py-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{gen} 世代</span>
                  <span className="text-muted">
                    {collected}/{total}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {list.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-muted">
          还没有收藏任何宝可梦，点击卡片右上角的心形按钮即可加入收藏
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {list.map((p) => (
            <PokemonCard key={p.id} pokemon={p} />
          ))}
        </div>
      )}
    </div>
  );
}
