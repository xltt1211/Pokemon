"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { PokemonImage } from "@/components/PokemonImage";

export function ShinyImage({
  src,
  fallbackSrc,
  shinySrc,
  shinyFallbackSrc,
  alt,
  className,
}: {
  src: string | null;
  fallbackSrc?: string | null;
  shinySrc?: string | null;
  shinyFallbackSrc?: string | null;
  alt: string;
  className?: string;
}) {
  const [shiny, setShiny] = useState(false);
  const current = shiny ? shinySrc ?? "" : src ?? "";
  const currentFallback = shiny ? shinyFallbackSrc ?? undefined : fallbackSrc ?? undefined;

  return (
    <div className="relative h-full w-full">
      <PokemonImage
        src={current}
        fallbackSrc={currentFallback}
        alt={alt}
        className={className}
      />
      {shinySrc && (
        <button
          type="button"
          aria-label={shiny ? "切换普通形态" : "切换闪光形态"}
          title={shiny ? "切换普通形态" : "切换闪光形态"}
          onClick={() => setShiny((s) => !s)}
          className={
            "absolute bottom-2 right-2 inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm transition hover:scale-105 " +
            (shiny
              ? "border-blue-400 text-blue-600"
              : "border-line text-muted hover:border-blue-300 hover:text-blue-600")
          }
        >
          <Sparkles className={"h-4 w-4 " + (shiny ? "fill-blue-500 text-blue-600" : "")} />
        </button>
      )}
    </div>
  );
}
