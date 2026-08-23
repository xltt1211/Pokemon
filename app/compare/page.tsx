import { prisma } from "@/lib/prisma";
import { CompareTool } from "@/components/CompareTool";

export const dynamic = "force-dynamic";

export default async function ComparePage() {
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
      statsHp: true,
      statsAtk: true,
      statsDef: true,
      statsSpa: true,
      statsSpd: true,
      statsSpe: true,
    },
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">宝可梦对比</h1>
      <p className="mt-1 text-sm text-muted">选择 2-4 只宝可梦，对比六维种族值</p>
      <div className="mt-5">
        <CompareTool pokemon={pokemon} />
      </div>
    </main>
  );
}
