import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TypeBadge } from "@/components/TypeBadge";
import { TYPE_ORDER } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function MovesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; cat?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const type = sp.type ?? "";
  const cat = sp.cat ?? "";
  const page = Math.max(1, Number(sp.page) || 1);
  const pageSize = 50;

  const where = {
    ...(type ? { typeName: type } : {}),
    ...(cat ? { cat } : {}),
    ...(q
      ? { OR: [{ nameZh: { contains: q } }, { nameEn: { contains: q } }] }
      : {}),
  };
  const [total, list] = await Promise.all([
    prisma.move.count({ where }),
    prisma.move.findMany({
      where,
      orderBy: { id: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (type) params.set("type", type);
  if (cat) params.set("cat", cat);
  const pageUrl = (p: number) => {
    const u = new URLSearchParams(params);
    if (p > 1) u.set("page", String(p));
    return `/moves?${u.toString()}`;
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-extrabold">招式库</h1>
        <form method="get" action="/moves" className="mt-4 flex flex-wrap items-center gap-3">
          <input
            name="q"
            defaultValue={q}
            placeholder="搜索招式"
            className="min-w-[220px] flex-1 rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white"
          />
          <select name="type" defaultValue={type} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
            <option value="">全部属性</option>
            {TYPE_ORDER.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select name="cat" defaultValue={cat} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
            <option value="">全部分类</option>
            <option value="物理">物理</option>
            <option value="特殊">特殊</option>
            <option value="变化">变化</option>
          </select>
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
            搜索
          </button>
          <Link href="/moves" className="rounded-lg border border-line px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700">
            清空
          </Link>
        </form>
      </section>

      <div className="mt-4 text-sm font-semibold text-muted">共 {total} 个招式</div>
      <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold text-muted">
            <tr>
              <th className="px-3 py-2">名称</th>
              <th className="px-3 py-2">属性</th>
              <th className="px-3 py-2">分类</th>
              <th className="px-3 py-2">威力</th>
              <th className="px-3 py-2">命中</th>
              <th className="px-3 py-2">PP</th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id} className="border-t border-line hover:bg-blue-50">
                <td className="px-3 py-2">
                  <Link href={`/moves/${m.id}`} className="font-bold hover:text-blue-700">
                    {m.nameZh}
                  </Link>
                  <span className="block text-xs text-muted">{m.nameEn}</span>
                </td>
                <td className="px-3 py-2">
                  <TypeBadge type={m.typeName} />
                </td>
                <td className="px-3 py-2">{m.cat}</td>
                <td className="px-3 py-2">{m.power ?? "—"}</td>
                <td className="px-3 py-2">{m.accuracy ?? "—"}</td>
                <td className="px-3 py-2">{m.pp ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.length === 0 && <div className="mt-8 text-center text-muted">没有找到匹配的招式</div>}
      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {page > 1 && (
            <Link href={pageUrl(page - 1)} className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold hover:border-blue-300 hover:text-blue-700">
              上一页
            </Link>
          )}
          <span className="px-3 py-2 text-sm text-muted">{page} / {totalPages}</span>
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
