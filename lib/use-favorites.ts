"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadFavorites, saveFavorites, toggleFavorite } from "@/lib/favorites";

export const FAVORITES_EVENT = "pokedex:favorites-changed";

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const favoritesRef = useRef<number[]>([]);

  useEffect(() => {
    const sync = () => {
      const next = loadFavorites();
      favoritesRef.current = next;
      setFavorites(next);
    };
    sync();
    window.addEventListener(FAVORITES_EVENT, sync);
    return () => window.removeEventListener(FAVORITES_EVENT, sync);
  }, []);

  const toggle = useCallback((id: number) => {
    const next = toggleFavorite(favoritesRef.current, id);
    favoritesRef.current = next;
    saveFavorites(next);
    window.dispatchEvent(new Event(FAVORITES_EVENT));
    setFavorites(next);
  }, []);

  return { favorites, toggle };
}
