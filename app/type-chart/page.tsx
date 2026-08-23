import { prisma } from "@/lib/prisma";
import { TypeChart } from "@/components/TypeChart";

export const dynamic = "force-dynamic";

export default async function TypeChartPage() {
  const types = await prisma.type.findMany({
    select: { name: true, nameEn: true, damageRelations: true },
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">属性克制</h1>
      <p className="mt-1 text-sm text-muted">第九世代规则 · 攻击 / 防御双视角</p>
      <div className="mt-5">
        <TypeChart
          types={types.map((t) => ({
            name: t.name,
            nameEn: t.nameEn,
            damageRelations: (t.damageRelations ?? {}) as Record<string, number>,
          }))}
        />
      </div>
    </main>
  );
}
