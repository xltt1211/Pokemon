import Link from "next/link";
import { PokemonImage } from "@/components/PokemonImage";

type ChainMon = {
  id: number;
  nameZh: string;
  nameEn: string;
  spriteUrl: string | null;
};

type ChainEdge = {
  fromId: number | null;
  toId: number | null;
  method: string | null;
};

function MonCard({
  mon,
  id,
  currentId,
}: {
  mon?: ChainMon;
  id: number;
  currentId: number;
}) {
  return (
    <Link
      href={`/pokedex/${id}`}
      className={
        "flex w-28 flex-col items-center gap-1 rounded-lg border bg-slate-50 p-3 text-center " +
        (id === currentId ? "border-blue-400 shadow-md" : "border-line")
      }
    >
      {mon ? (
        <PokemonImage
          src={mon.spriteUrl ?? ""}
          alt={mon.nameZh}
          className="h-16 w-16 object-contain"
        />
      ) : (
        <div className="h-16 w-16" />
      )}
      <span className="text-sm font-extrabold">{mon?.nameZh ?? `#${id}`}</span>
      <span className="text-[11px] text-muted">{mon?.nameEn ?? ""}</span>
    </Link>
  );
}

function Branch({
  id,
  currentId,
  edges,
  mons,
  visited,
}: {
  id: number;
  currentId: number;
  edges: ChainEdge[];
  mons: Map<number, ChainMon>;
  visited: Set<number>;
}) {
  const mon = mons.get(id);
  const children = edges.filter(
    (e): e is ChainEdge & { toId: number } => e.fromId === id && e.toId !== null,
  );
  const nextVisited = new Set(visited);
  nextVisited.add(id);

  return (
    <div className="flex flex-col items-center gap-3">
      <MonCard mon={mon} id={id} currentId={currentId} />
      {children.length > 0 && (
        <div className="flex flex-wrap items-start justify-center gap-6">
          {children.map((child) => (
            <div key={child.toId} className="flex flex-col items-center gap-2">
              <div className="flex flex-col items-center text-center text-xs text-muted">
                <span className="text-lg leading-none">↓</span>
                <span className="mt-1 max-w-32">{child.method ?? "进化"}</span>
              </div>
              {nextVisited.has(child.toId) ? (
                <MonCard
                  mon={mons.get(child.toId)}
                  id={child.toId}
                  currentId={currentId}
                />
              ) : (
                <Branch
                  id={child.toId}
                  currentId={currentId}
                  edges={edges}
                  mons={mons}
                  visited={nextVisited}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EvolutionChain({
  rootId,
  currentId,
  edges,
  mons,
}: {
  rootId: number;
  currentId: number;
  edges: ChainEdge[];
  mons: Map<number, ChainMon>;
}) {
  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max justify-center px-2">
        <Branch
          id={rootId}
          currentId={currentId}
          edges={edges}
          mons={mons}
          visited={new Set()}
        />
      </div>
    </div>
  );
}
