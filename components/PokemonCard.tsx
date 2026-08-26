"use client";

import Link from "next/link";
import { PokemonImage } from "@/components/PokemonImage";
import { TypeBadge } from "@/components/TypeBadge";
import { FavoriteButton } from "@/components/FavoriteButton";
import { TYPE_COLORS } from "@/lib/constants";

export function PokemonCard({
  pokemon,
}: {
  pokemon: {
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
}) {
  const types = [pokemon.type1, pokemon.type2].filter(Boolean) as string[];
  return (
    <div className="group relative flex flex-col gap-3 rounded-lg border border-line bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <Link href={`/pokedex/${pokemon.id}`} className="flex flex-col gap-3">
        <div
          className="flex aspect-square items-center justify-center rounded-lg p-3"
          style={{ backgroundColor: (TYPE_COLORS[pokemon.type1] ?? "#9096a0") + "1f" }}
        >
          <PokemonImage
            src={pokemon.artworkUrl ?? ""}
            fallbackSrc={pokemon.spriteUrl ?? undefined}
            alt={pokemon.nameZh}
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <div className="text-xs font-bold text-muted">
            #{String(pokemon.id).padStart(4, "0")} · {pokemon.generation}代
            {pokemon.legendary ? " · 传说" : pokemon.mythical ? " · 幻兽" : ""}
          </div>
          <div className="text-base font-extrabold">{pokemon.nameZh}</div>
          <div className="mb-2 text-xs text-muted">{pokemon.nameEn}</div>
          <div className="flex flex-wrap gap-1.5">
            {types.map((t) => (
              <TypeBadge key={t} type={t} />
            ))}
          </div>
        </div>
      </Link>
      <FavoriteButton pokemonId={pokemon.id} className="absolute right-3 top-3" />
    </div>
  );
}
