import { prisma } from "@/lib/prisma";
import { FavoritesClient } from "@/components/FavoritesClient";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const pokemon = await prisma.pokemon.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      nameZh: true,
      nameEn: true,
      type1: true,
      type2: true,
      artworkUrl: true,
      spriteUrl: true,
      generation: true,
      legendary: true,
      mythical: true,
    },
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">我的收藏</h1>
      <p className="mt-1 text-sm text-muted">收藏保存在本机浏览器，无需登录</p>
      <div className="mt-5">
        <FavoritesClient pokemon={pokemon} />
      </div>
    </main>
  );
}
