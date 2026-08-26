"use client";

import { useEffect, useState } from "react";

export function PokemonImage({
  src,
  fallbackSrc,
  alt,
  className,
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}) {
  const [current, setCurrent] = useState(src);
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    setCurrent(src);
    setTriedFallback(false);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (!triedFallback && fallbackSrc) {
          setTriedFallback(true);
          setCurrent(fallbackSrc);
        } else {
          setCurrent(
            "data:image/svg+xml;charset=utf-8," +
              encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#eef1f6"/><text x="80" y="96" font-size="42" text-anchor="middle" fill="#9aa3b2" font-family="sans-serif">?</text></svg>`,
              ),
          );
        }
      }}
    />
  );
}
