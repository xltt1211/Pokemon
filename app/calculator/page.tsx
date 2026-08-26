import { prisma } from "@/lib/prisma";
import { DamageCalculator } from "@/components/DamageCalculator";

export const dynamic = "force-dynamic";

export default async function CalculatorPage() {
  const [pokemon, moves, types] = await Promise.all([
    prisma.pokemon.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        nameZh: true,
        nameEn: true,
        type1: true,
        type2: true,
        spriteUrl: true,
        statsHp: true,
        statsAtk: true,
        statsDef: true,
        statsSpa: true,
        statsSpd: true,
        statsSpe: true,
      },
    }),
    prisma.move.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        nameZh: true,
        nameEn: true,
        typeName: true,
        cat: true,
        power: true,
        accuracy: true,
      },
    }),
    prisma.type.findMany({ select: { name: true, damageRelations: true } }),
  ]);
  const typeMap = Object.fromEntries(
    types.map((t) => [t.name, (t.damageRelations ?? {}) as Record<string, number>]),
  );
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">伤害计算器</h1>
      <p className="mt-1 text-sm text-muted">
        第九世代伤害公式 · 支持会心、天气、能力等级与灼伤
      </p>
      <div className="mt-5">
        <DamageCalculator pokemon={pokemon} moves={moves} typeMap={typeMap} />
      </div>
    </main>
  );
}
