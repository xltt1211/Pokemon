import { prisma } from "@/lib/prisma";

export type TypeRelationMap = Map<string, Record<string, number>>;

let typeMapPromise: Promise<TypeRelationMap> | null = null;

export function getTypeMap(): Promise<TypeRelationMap> {
  typeMapPromise ??= prisma.type.findMany().then(
    (types) =>
      new Map(
        types.map((t) => [t.name, (t.damageRelations ?? {}) as Record<string, number>]),
      ),
  );
  return typeMapPromise;
}
