import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const BASE = "https://pokeapi.co/api/v2";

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

const REAL_MEGA_SPECIES = new Set([
  3, 6, 9, 15, 18, 65, 80, 94, 115, 127, 130, 142, 150, 181, 208, 212, 214,
  229, 248, 254, 257, 260, 282, 302, 303, 306, 308, 310, 319, 323, 334, 354,
  359, 362, 373, 376, 380, 381, 384, 428, 445, 448, 460, 475, 531, 719,
]);

function spriteUrl(id: number) {
  return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/${id}.png`;
}

function spriteShinyUrl(id: number) {
  return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/shiny/${id}.png`;
}

function zhName(
  names: Array<{ language: { name: string }; name: string }> | undefined,
  fallback: string,
) {
  return names?.find((n) => n.language.name === "zh-Hans")?.name ?? fallback;
}

async function getJson<T>(url: string): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(120000),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
      return res.json() as Promise<T>;
    } catch (err) {
      lastError = err;
      if (attempt < 5) {
        await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

async function main() {
  const limit = Number(process.argv.find((a) => /^\d+$/.test(a)) || 0);
  const species = await prisma.pokemon.findMany({
    select: { id: true, nameZh: true },
    orderBy: { id: "asc" },
  });
  await prisma.pokemonForm.deleteMany({});
  let formCount = 0;
  let skipped = 0;

  for (const base of species) {
    if (limit && formCount >= limit) break;
    const speciesDetail = await getJson<any>(`${BASE}/pokemon-species/${base.id}`);
    const varieties = (speciesDetail.varieties ?? []).filter((v: any) => {
      if (v.is_default) return false;
      const formName = v.pokemon.name.match(/-(mega[^/]*|gmax)$/)?.[1] ?? "";
      if (formName.startsWith("mega") && !REAL_MEGA_SPECIES.has(base.id)) return false;
      return true;
    });
    for (const variety of varieties) {
      try {
        const pokemonDetail = await getJson<any>(variety.pokemon.url);
        const id = pokemonDetail.id;
        const formDetail = await getJson<any>(
          `${BASE}/pokemon-form/${pokemonDetail.name}`,
        );
        const types = pokemonDetail.types
          .sort((a: any, b: any) => a.slot - b.slot)
          .map((t: any) => TYPE_EN_ZH[t.type.name] ?? t.type.name);
        const abilities: string[] = [];
        let hiddenAbility = "";
        for (const ab of pokemonDetail.abilities) {
          const abDetail = await getJson<any>(ab.ability.url);
          const abZh = zhName(abDetail.names, ab.ability.name);
          if (ab.is_hidden) hiddenAbility = abZh;
          else abilities.push(abZh);
        }
        const statsMap: Record<string, number> = {};
        for (const s of pokemonDetail.stats) statsMap[s.stat.name] = s.base_stat;
        const formName = formDetail.form_name ?? pokemonDetail.name;
        const nameZh = zhName(
          formDetail.names,
          `${base.nameZh}·${formName || pokemonDetail.name}`,
        );

        await prisma.pokemonForm.upsert({
          where: { id },
          create: {
            id,
            pokemonId: base.id,
            nameZh,
            nameEn: pokemonDetail.name,
            formName,
            type1: types[0] ?? "normal",
            type2: types[1] ?? null,
            abilities: abilities.join("|"),
            hiddenAbility: hiddenAbility || null,
            statsHp: statsMap.hp ?? 0,
            statsAtk: statsMap.attack ?? 0,
            statsDef: statsMap.defense ?? 0,
            statsSpa: statsMap["special-attack"] ?? 0,
            statsSpd: statsMap["special-defense"] ?? 0,
            statsSpe: statsMap.speed ?? 0,
            spriteUrl: spriteUrl(id),
            spriteShinyUrl: spriteShinyUrl(id),
          },
          update: {
            pokemonId: base.id,
            nameZh,
            nameEn: pokemonDetail.name,
            formName,
            type1: types[0] ?? "normal",
            type2: types[1] ?? null,
            abilities: abilities.join("|"),
            hiddenAbility: hiddenAbility || null,
            statsHp: statsMap.hp ?? 0,
            statsAtk: statsMap.attack ?? 0,
            statsDef: statsMap.defense ?? 0,
            statsSpa: statsMap["special-attack"] ?? 0,
            statsSpd: statsMap["special-defense"] ?? 0,
            statsSpe: statsMap.speed ?? 0,
            spriteUrl: spriteUrl(id),
            spriteShinyUrl: spriteShinyUrl(id),
          },
        });
        formCount += 1;
        if (formCount % 50 === 0 || formCount === 1) {
          console.log(`  synced ${formCount} forms...`);
        }
      } catch (err) {
        skipped += 1;
        console.warn(
          `  skip form for ${base.nameZh} (${variety.pokemon.name}): ${(err as Error).message}`,
        );
      }
    }
  }

  console.log(`forms: ${formCount} synced, ${skipped} skipped`);
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
