import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TYPE_EN_ZH: Record<string, string> = {
  normal: "一般",
  fire: "火",
  water: "水",
  electric: "电",
  grass: "草",
  ice: "冰",
  fighting: "格斗",
  poison: "毒",
  ground: "地面",
  flying: "飞行",
  psychic: "超能力",
  bug: "虫",
  rock: "岩石",
  ghost: "幽灵",
  dragon: "龙",
  dark: "恶",
  steel: "钢",
  fairy: "妖精",
  stellar: "星晶",
  unknown: "？？？",
  shadow: "暗影",
};

async function main() {
  const types = await prisma.type.findMany();
  for (const t of types) {
    const name = TYPE_EN_ZH[t.nameEn] ?? t.name;
    const rel = (t.damageRelations ?? {}) as Record<string, number>;
    const damageRelations: Record<string, number> = {};
    for (const [key, value] of Object.entries(rel)) {
      damageRelations[TYPE_EN_ZH[key] ?? key] = value;
    }
    if (name !== t.name || JSON.stringify(damageRelations) !== JSON.stringify(rel)) {
      await prisma.type.update({
        where: { id: t.id },
        data: { name, damageRelations },
      });
    }
  }

  const pokemon = await prisma.pokemon.findMany({
    select: { id: true, type1: true, type2: true },
  });
  for (const p of pokemon) {
    const type1 = TYPE_EN_ZH[p.type1] ?? p.type1;
    const type2 = p.type2 ? (TYPE_EN_ZH[p.type2] ?? p.type2) : null;
    if (type1 !== p.type1 || type2 !== p.type2) {
      await prisma.pokemon.update({
        where: { id: p.id },
        data: { type1, type2 },
      });
    }
  }

  const moves = await prisma.move.findMany({
    select: { id: true, typeName: true },
  });
  for (const m of moves) {
    const typeName = TYPE_EN_ZH[m.typeName] ?? (m.typeName === "一般" ? "？？？" : m.typeName);
    if (typeName !== m.typeName) {
      await prisma.move.update({
        where: { id: m.id },
        data: { typeName },
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
