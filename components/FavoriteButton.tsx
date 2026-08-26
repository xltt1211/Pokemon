"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/use-favorites";

export function FavoriteButton({
  pokemonId,
  className = "",
}: {
  pokemonId: number;
  className?: string;
}) {
  const { favorites, toggle } = useFavorites();
  const active = favorites.includes(pokemonId);
  return (
    <button
      type="button"
      aria-label={active ? "取消收藏" : "收藏"}
      title={active ? "取消收藏" : "收藏"}
      onClick={() => toggle(pokemonId)}
      className={
        "inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm transition hover:scale-105 " +
        (active
          ? "border-red-300 text-red-500"
          : "border-line text-muted hover:border-red-300 hover:text-red-500") +
        " " +
        className
      }
    >
      <Heart className={"h-4 w-4 " + (active ? "fill-red-500" : "")} />
    </button>
  );
}
