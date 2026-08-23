import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PokemonCard } from "@/components/PokemonCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [count, moveCount, featured] = await Promise.all([
    prisma.pokemon.count(),
    prisma.move.count(),
    prisma.pokemon.findMany({ orderBy: { id: "asc" }, take: 12 }),
  ]);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="rounded-lg border border-line bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">宝可梦图鉴</h1>
            <p className="mt-1 text-sm text-muted">
              全世代宝可梦资料，收录 {count} 只宝可梦与 {moveCount} 个招式
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/pokedex" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
              浏览图鉴
            </Link>
            <Link href="/type-chart" className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700">
              属性克制
            </Link>
          </div>
        </div>
      </section>
      <section className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold">精选宝可梦</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {featured.map((p) => (
            <PokemonCard key={p.id} pokemon={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
