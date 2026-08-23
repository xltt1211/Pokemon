import Link from "next/link";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PokemonCard } from "@/components/PokemonCard";
import { TYPE_ORDER, GENERATIONS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function PokedexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gen?: string; type?: string; cls?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const gen = sp.gen ? Number(sp.gen) : null;
  const type = sp.type ?? "";
  const cls = sp.cls ?? "";
  const page = Math.max(1, Number(sp.page) || 1);
  const pageSize = 24;

  const and: Prisma.PokemonWhereInput[] = [];
  if (gen) and.push({ generation: gen });
  if (type) and.push({ OR: [{ type1: type }, { type2: type }] });
  if (cls === "legendary") and.push({ legendary: true });
  if (cls === "mythical") and.push({ mythical: true });
  if (q) {
    const num = Number(q);
    const or: Prisma.PokemonWhereInput[] = [
      { nameZh: { contains: q } },
      { nameEn: { contains: q } },
      { nameJp: { contains: q } },
      { pinyin: { contains: q.toLowerCase() } },
    ];
    if (Number.isInteger(num) && num > 0) or.push({ id: num });
    and.push({ OR: or });
  }
  const where = and.length ? { AND: and } : {};

  const [total, list] = await Promise.all([
    prisma.pokemon.count({ where }),
    prisma.pokemon.findMany({
      where,
      orderBy: { id: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (gen) params.set("gen", String(gen));
  if (type) params.set("type", type);
  if (cls) params.set("cls", cls);

  const pageUrl = (p: number) => {
    const u = new URLSearchParams(params);
    if (p > 1) u.set("page", String(p));
    return `/pokedex?${u.toString()}`;
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-extrabold">宝可梦图鉴</h1>
        <form method="get" action="/pokedex" className="mt-4 flex flex-wrap items-center gap-3">
          <input
            name="q"
            defaultValue={q}
            placeholder="搜索编号 / 中文名 / 英文名 / 拼音"
            className="min-w-[220px] flex-1 rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
          />
          <select name="gen" defaultValue={gen ?? ""} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
            <option value="">全部世代</option>
            {GENERATIONS.map((g) => (
              <option key={g} value={g}>
                {g} 代
              </option>
            ))}
          </select>
          <select name="type" defaultValue={type} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
            <option value="">全部属性</option>
            {TYPE_ORDER.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select name="cls" defaultValue={cls} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
            <option value="">全部宝可梦</option>
            <option value="legendary">传说宝可梦</option>
            <option value="mythical">幻之宝可梦</option>
          </select>
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
            搜索
          </button>
          <Link href="/pokedex" className="rounded-lg border border-line px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700">
            清空
          </Link>
        </form>
      </section>

      <div className="mt-4 text-sm font-semibold text-muted">共 {total} 只</div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {list.map((p) => (
          <PokemonCard key={p.id} pokemon={p} />
        ))}
      </div>
      {list.length === 0 && (
        <div className="mt-10 text-center text-muted">没有找到匹配的宝可梦</div>
      )}
      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {page > 1 && (
            <Link href={pageUrl(page - 1)} className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700">
              上一页
            </Link>
          )}
          <span className="px-3 py-2 text-sm text-muted">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link href={pageUrl(page + 1)} className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700">
              下一页
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
