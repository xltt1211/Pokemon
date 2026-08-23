import { prisma } from "@/lib/prisma";

export type TypeRelationMap = Map<string, Record<string, number>>;

export async function getTypeMap(): Promise<TypeRelationMap> {
  const types = await prisma.type.findMany();
  return new Map(
    types.map((t) => [t.name, (t.damageRelations ?? {}) as Record<string, number>]),
  );
}
