import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import { pinyin } from "pinyin-pro";

const prisma = new PrismaClient();

type ZhRecord = {
  nameZh?: string;
  nameJp?: string;
  category?: string;
  flavor?: string;
  desc?: string;
};

function load(name: string): Record<string, ZhRecord> {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "zh", `${name}.json`), "utf8"));
}

async function main() {
  const pokemonMap = load("pokemon");
  const moveMap = load("moves");
  const abilityMap = load("abilities");

  let pokemonCount = 0;
  for (const [id, zh] of Object.entries(pokemonMap)) {
    const result = await prisma.pokemon.updateMany({
      where: { id: Number(id) },
      data: {
        ...(zh.nameZh
          ? { nameZh: zh.nameZh, pinyin: pinyin(zh.nameZh, { toneType: "none", type: "array" }).join("") }
          : {}),
        ...(zh.nameJp ? { nameJp: zh.nameJp } : {}),
        ...(zh.category ? { category: zh.category } : {}),
        ...(zh.flavor ? { flavor: zh.flavor } : {}),
      },
    });
    pokemonCount += result.count;
  }

  let moveCount = 0;
  for (const [id, zh] of Object.entries(moveMap)) {
    if (!zh.nameZh) continue;
    const result = await prisma.move.updateMany({
      where: { id: Number(id) },
      data: { nameZh: zh.nameZh },
    });
    moveCount += result.count;
  }

  let abilityCount = 0;
  for (const [id, zh] of Object.entries(abilityMap)) {
    const result = await prisma.ability.updateMany({
      where: { id: Number(id) },
      data: {
        ...(zh.nameZh ? { nameZh: zh.nameZh } : {}),
        ...(zh.desc ? { desc: zh.desc } : {}),
      },
    });
    abilityCount += result.count;
  }

  console.log(`更新宝可梦 ${pokemonCount} 只`);
  console.log(`更新招式 ${moveCount} 个`);
  console.log(`更新特性 ${abilityCount} 个`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
