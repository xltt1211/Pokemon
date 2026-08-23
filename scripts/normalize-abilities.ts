import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const abilities = await prisma.ability.findMany({
    select: { nameEn: true, nameZh: true },
  });
  const zhByEn = new Map(abilities.map((a) => [a.nameEn, a.nameZh]));

  const pokemon = await prisma.pokemon.findMany({
    select: { id: true, abilities: true, hiddenAbility: true },
  });
  for (const p of pokemon) {
    const names = p.abilities.split("|").filter(Boolean);
    const mapped = names.map((n) => zhByEn.get(n) ?? n);
    const hidden = p.hiddenAbility ? (zhByEn.get(p.hiddenAbility) ?? p.hiddenAbility) : null;
    const abilitiesStr = mapped.join("|");
    if (abilitiesStr !== p.abilities || hidden !== p.hiddenAbility) {
      await prisma.pokemon.update({
        where: { id: p.id },
        data: { abilities: abilitiesStr, hiddenAbility: hidden },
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
