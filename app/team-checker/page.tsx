import { prisma } from "@/lib/prisma";
import { TeamChecker } from "@/components/TeamChecker";

export const dynamic = "force-dynamic";

export default async function TeamCheckerPage() {
  const [pokemon, types] = await Promise.all([
    prisma.pokemon.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        nameZh: true,
        nameEn: true,
        type1: true,
        type2: true,
      },
    }),
    prisma.type.findMany({ select: { name: true, damageRelations: true } }),
  ]);
  const typeMap = Object.fromEntries(
    types.map((t) => [t.name, (t.damageRelations ?? {}) as Record<string, number>]),
  );
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">组队盲点检查</h1>
      <p className="mt-1 text-sm text-muted">
        选择最多 6 只宝可梦，查看队伍防守盲点与本系打击面
      </p>
      <div className="mt-5">
        <TeamChecker pokemon={pokemon} typeMap={typeMap} />
      </div>
    </main>
  );
}
