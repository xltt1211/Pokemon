import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import { pinyin } from "pinyin-pro";

const prisma = new PrismaClient();
const BASE = "https://pokeapi.co/api/v2";

const TYPE_COLORS: Record<string, string> = {
  normal: "#9096a0",
  fire: "#ee8130",
  water: "#6390f0",
  electric: "#f7d02c",
  grass: "#7ac74c",
  ice: "#96d9d6",
  fighting: "#c22e28",
  poison: "#a33ea1",
  ground: "#e2bf65",
  flying: "#a98ff3",
  psychic: "#f95587",
  bug: "#a6b91a",
  rock: "#b6a136",
  ghost: "#735797",
  dragon: "#6f35fc",
  dark: "#705746",
  steel: "#b7b7ce",
  fairy: "#d685ad",
};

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

const TRIGGER_METHODS: Record<string, string> = {
  "level-up": "等级",
  "use-item": "使用道具",
  trade: "通信交换",
  happiness: "亲密度",
  "shed": "特殊",
  "time-of-day": "时间条件",
  "three-critical-hits": "连续击中要害",
  "take-damage": "受到伤害",
  "other": "特殊条件",
  "agile-style-move": "迅疾招式",
  "strong-style-move": "刚猛招式",
  "recoil-damage": "反作用力伤害",
  "spin-out": "旋转",
  "tower-of-darkness": "黑暗之塔",
  "tower-of-waters": "水流之塔",
};

const LEARN_METHODS: Record<string, string> = {
  "level-up": "等级",
  machine: "招式机",
  egg: "蛋招式",
  tutor: "教学",
  "form-change": "形态变化",
  "light-ball-egg": "蛋招式",
};

function zhName(names: Array<{ language: { name: string }; name: string }> | undefined, fallback: string) {
  const zh = names?.find((n) => n.language.name === "zh-Hans")?.name;
  return zh ?? fallback;
}

function jpName(names: Array<{ language: { name: string }; name: string }> | undefined, fallback: string) {
  const jp = names?.find((n) => n.language.name === "ja-Hrkt" || n.language.name === "ja")?.name;
  return jp ?? fallback;
}

function zhFlavor(entries: Array<{ language: { name: string }; flavor_text: string }> | undefined, fallback: string) {
  const zh = entries?.find((e) => e.language.name === "zh-Hans")?.flavor_text;
  return (zh ?? fallback).replace(/[\n\f\r]+/g, " ").slice(0, 300);
}

function pinyinOf(zh: string) {
  return pinyin(zh, { toneType: "none", type: "array" }).join("");
}

function artworkUrl(id: number) {
  return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function spriteUrl(id: number) {
  return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/${id}.png`;
}

function artworkShinyUrl(id: number) {
  return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
}

function spriteShinyUrl(id: number) {
  return `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/shiny/${id}.png`;
}

function methodText(details: any) {
  if (!details || details.length === 0) return "进化";
  const d = details[0];
  const trigger = d.trigger?.name ?? "other";
  const base = TRIGGER_METHODS[trigger] ?? "进化";
  if (trigger === "level-up" && d.min_level) return `等级 ${d.min_level}`;
  if (trigger === "use-item" && d.item) {
    const itemZh = zhName(d.item.names, d.item.name);
    return `${itemZh}`;
  }
  if (trigger === "trade" && d.trade_species) return "通信交换特定宝可梦";
  if (trigger === "time-of-day") return `${base} · ${d.time_of_day === "day" ? "白天" : "夜晚"}`;
  if (d.known_move) return `${base} · 学会 ${zhName(d.known_move.names, d.known_move.name)}`;
  if (d.location) return `${base} · ${zhName(d.location.names, d.location.name)}`;
  return base;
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
      console.warn(`  请求失败，稍后重试 (${attempt + 1}/6): ${url} (${(err as Error).message})`);
      if (attempt < 5) await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

function loadZhMaps() {
  const dir = path.join(process.cwd(), "data", "zh");
  const read = (name: string) =>
    JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), "utf8")) as Record<
      string,
      { nameZh?: string; nameJp?: string; category?: string; flavor?: string; desc?: string }
    >;
  return { pokemon: read("pokemon"), moves: read("moves"), abilities: read("abilities") };
}

async function syncEvolutions(urls: string[]) {
  let evoCount = 0;
  await mapLimit(urls, 8, async (url) => {
    const chainDetail = await getJson<any>(url);
    const rootId = Number(chainDetail.chain.species.url.split("/").filter(Boolean).pop());
    const pending: Array<{ node: any; fromId: number | null; method: string | null }> = [
      { node: chainDetail.chain, fromId: null, method: null },
    ];
    const rows: Array<{ chainRootId: number; fromId: number | null; toId: number; method: string | null }> = [];
    while (pending.length) {
      const cur = pending.shift()!;
      const toId = Number(cur.node.species.url.split("/").filter(Boolean).pop());
      if (cur.fromId !== null) {
        rows.push({ chainRootId: rootId, fromId: cur.fromId, toId, method: cur.method });
      }
      for (const evo of cur.node.evolves_to ?? []) {
        const method = methodText(evo.evolution_details);
        pending.push({ node: evo, fromId: toId, method });
      }
    }
    await enqueueWrite(() => prisma.evolution.deleteMany({ where: { chainRootId: rootId } }));
    if (rows.length) {
      await enqueueWrite(() => prisma.evolution.createMany({ data: rows }));
    }
    await enqueueWrite(() =>
      prisma.pokemon.updateMany({
        where: { id: { in: rows.map((r) => r.toId).concat(rootId) } },
        data: { chainRootId: rootId },
      })
    );
    evoCount += 1;
    if (evoCount % 100 === 0) console.log(`  进化链 ${evoCount} 条...`);
  });
  console.log(`  进化链 ${evoCount} 条`);
}

async function main() {
  const only = process.argv.find((a) => a.startsWith("--only="))?.split("=")[1] ?? "all";
  const limit = Number(process.argv.find((a) => /^\d+$/.test(a)) || 0);
  const zh = loadZhMaps();

  if (only === "evolutions") {
    console.log("[补] 同步进化链...");
    const evoList = await getJson<{ results: Array<{ url: string }> }>(`${BASE}/evolution-chain?limit=100000`);
    await syncEvolutions(evoList.results.map((r) => r.url));
    console.log("同步完成。");
    return;
  }

  console.log("[1/4] 同步属性...");
  const typeList = await getJson<{ results: Array<{ name: string; url: string }> }>(`${BASE}/type?limit=100`);
  let typeCount = 0;
  await mapLimit(typeList.results, 8, async (t) => {
    if (t.name === "unknown" || t.name === "shadow") return;
    const detail = await getJson<any>(t.url);
    const nameZh = zhName(detail.names, detail.name);
    const rel = detail.damage_relations;
    const damageRelations: Record<string, number> = {};
    for (const x of rel.double_damage_to ?? []) damageRelations[TYPE_EN_ZH[x.name] ?? x.name] = 2;
    for (const x of rel.half_damage_to ?? []) damageRelations[TYPE_EN_ZH[x.name] ?? x.name] = 0.5;
    for (const x of rel.no_damage_to ?? []) damageRelations[TYPE_EN_ZH[x.name] ?? x.name] = 0;
    await enqueueWrite(() =>
      prisma.type.upsert({
        where: { id: detail.id },
        create: {
          id: detail.id,
          name: TYPE_EN_ZH[detail.name] ?? nameZh,
          nameEn: detail.name,
          generation: detail.generation?.id ?? 1,
          color: TYPE_COLORS[detail.name] ?? "#9096a0",
          damageRelations,
        },
        update: {
          name: TYPE_EN_ZH[detail.name] ?? nameZh,
          nameEn: detail.name,
          generation: detail.generation?.id ?? 1,
          color: TYPE_COLORS[detail.name] ?? "#9096a0",
          damageRelations,
        },
      })
    );
    typeCount += 1;
    if (typeCount % 5 === 0 || typeCount === 1) console.log(`  已同步 ${typeCount} 个属性...`);
  });
  console.log(`  属性 ${typeList.results.length} 个`);

  console.log("[2/4] 同步招式...");
  const moveList = await getJson<{ results: Array<{ name: string; url: string }> }>(`${BASE}/move?limit=1000`);
  let moveCount = 0;
  await mapLimit(moveList.results, 8, async (m) => {
    const detail = await getJson<any>(m.url);
    const typeDetail = detail.type ?? { name: "normal" };
    const typeName = await enqueueWrite(() => prisma.type.findFirst({ where: { nameEn: typeDetail.name } }));
    const nameZh = zh.moves[detail.id]?.nameZh || zhName(detail.names, detail.name);
    await enqueueWrite(() =>
      prisma.move.upsert({
        where: { id: detail.id },
        create: {
          id: detail.id,
          nameZh,
          nameEn: detail.name,
          typeName: TYPE_EN_ZH[typeDetail.name] ?? typeName?.name ?? "？？？",
          cat: detail.damage_class?.name === "physical" ? "物理" : detail.damage_class?.name === "special" ? "特殊" : "变化",
          power: detail.power,
          accuracy: detail.accuracy,
          pp: detail.pp,
          priority: detail.priority ?? 0,
          contact: false,
          desc: zhFlavor(detail.flavor_text_entries, ""),
        },
        update: {
          nameZh,
          nameEn: detail.name,
          typeName: TYPE_EN_ZH[typeDetail.name] ?? typeName?.name ?? "？？？",
          cat: detail.damage_class?.name === "physical" ? "物理" : detail.damage_class?.name === "special" ? "特殊" : "变化",
          power: detail.power,
          accuracy: detail.accuracy,
          pp: detail.pp,
          priority: detail.priority ?? 0,
          contact: false,
          desc: zhFlavor(detail.flavor_text_entries, ""),
        },
      })
    );
    moveCount += 1;
    if (moveCount % 100 === 0 || moveCount === 1) console.log(`  已同步 ${moveCount} 个招式...`);
  });
  console.log(`  招式 ${moveList.results.length} 个`);

  console.log("[3/4] 同步特性...");
  const abilityList = await getJson<{ results: Array<{ name: string; url: string }> }>(`${BASE}/ability?limit=400`);
  let abilityCount = 0;
  await mapLimit(abilityList.results, 8, async (a) => {
    const detail = await getJson<any>(a.url);
    if (detail.is_main_series === false) return;
    const descZh = zhFlavor(detail.flavor_text_entries, "");
    const nameZh = zh.abilities[detail.id]?.nameZh || zhName(detail.names, detail.name);
    const desc = zh.abilities[detail.id]?.desc || descZh;
    await enqueueWrite(() =>
      prisma.ability.upsert({
        where: { id: detail.id },
        create: {
          id: detail.id,
          nameZh,
          nameEn: detail.name,
          desc,
        },
        update: {
          nameZh,
          nameEn: detail.name,
          desc,
        },
      })
    );
    abilityCount += 1;
    if (abilityCount % 100 === 0 || abilityCount === 1) console.log(`  已同步 ${abilityCount} 个特性...`);
  });
  console.log(`  特性 ${abilityList.results.length} 个`);

  console.log("[4/4] 同步宝可梦...");
  const chainUrls = new Set<string>();
  let count = 0;
  const genList = await getJson<{ results: Array<{ name: string; url: string }> }>(`${BASE}/generation?limit=30`);
  for (const g of genList.results) {
    const genDetail = await getJson<any>(g.url);
    const batch: Array<{ genId: number; species: any }> = [];
    for (const species of genDetail.pokemon_species) {
      if (limit && count >= limit) break;
      batch.push({ genId: genDetail.id, species });
    }
    await mapLimit(batch, 8, async ({ genId, species }) => {
      const speciesDetail = await getJson<any>(species.url);
      const variety = speciesDetail.varieties?.find((v: any) => v.is_default);
      if (!variety) return;
      const pokemonDetail = await getJson<any>(variety.pokemon.url);
      const id = pokemonDetail.id;
      const zhInfo = zh.pokemon[id];
      const nameZh = zhInfo?.nameZh || zhName(speciesDetail.names, speciesDetail.name);
      const nameJp = zhInfo?.nameJp || jpName(speciesDetail.names, speciesDetail.name);
      const types = pokemonDetail.types
        .sort((a: any, b: any) => a.slot - b.slot)
        .map((t: any) => TYPE_EN_ZH[t.type.name] ?? t.type.name);
      const abilities: string[] = [];
      let hiddenAbility = "";
      await Promise.all(
        pokemonDetail.abilities.map(async (ab: any) => {
          const abDetail = await getJson<any>(ab.ability.url);
          const abZh = zh.abilities[abDetail.id]?.nameZh || zhName(abDetail.names, ab.ability.name);
          if (ab.is_hidden) hiddenAbility = abZh;
          else abilities.push(abZh);
        })
      );
      const statsMap: Record<string, number> = {};
      for (const s of pokemonDetail.stats) statsMap[s.stat.name] = s.base_stat;
      const genera = speciesDetail.genera?.find((x: any) => x.language.name === "zh-Hans")?.genus
        ?? speciesDetail.genera?.find((x: any) => x.language.name === "en")?.genus
        ?? "";
      const flavor = zhFlavor(speciesDetail.flavor_text_entries, "");
      const category = zhInfo?.category || genera;
      const flavorZh = zhInfo?.flavor || flavor;
      chainUrls.add(speciesDetail.evolution_chain.url);

      await enqueueWrite(() =>
        prisma.pokemon.upsert({
          where: { id },
          create: {
            id,
            nameZh,
            nameEn: speciesDetail.name,
            nameJp,
            pinyin: pinyinOf(nameZh),
            generation: genId,
            category,
            height: pokemonDetail.height ? pokemonDetail.height / 10 : null,
            weight: pokemonDetail.weight ? pokemonDetail.weight / 10 : null,
            legendary: speciesDetail.is_legendary,
            mythical: speciesDetail.is_mythical,
            flavor: flavorZh,
            artworkUrl: artworkUrl(id),
            spriteUrl: spriteUrl(id),
            artworkShinyUrl: artworkShinyUrl(id),
            spriteShinyUrl: spriteShinyUrl(id),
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
          },
          update: {
            nameZh,
            nameEn: speciesDetail.name,
            nameJp,
            pinyin: pinyinOf(nameZh),
            generation: genId,
            category,
            height: pokemonDetail.height ? pokemonDetail.height / 10 : null,
            weight: pokemonDetail.weight ? pokemonDetail.weight / 10 : null,
            legendary: speciesDetail.is_legendary,
            mythical: speciesDetail.is_mythical,
            flavor: flavorZh,
            artworkUrl: artworkUrl(id),
            spriteUrl: spriteUrl(id),
            artworkShinyUrl: artworkShinyUrl(id),
            spriteShinyUrl: spriteShinyUrl(id),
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
          },
        })
      );

      const learnsetRows: Array<{ moveId: number; method: string; level: number | null }> = [];
      for (const mv of pokemonDetail.moves) {
        const moveId = Number(mv.move.url.split("/").filter(Boolean).pop());
        const levels = mv.version_group_details
          .filter((d: any) => d.move_learn_method.name === "level-up")
          .map((d: any) => d.level_learned_at)
          .filter((l: number) => l > 0);
        if (levels.length) {
          learnsetRows.push({ moveId, method: "等级", level: Math.min(...levels) });
        }
        for (const method of ["machine", "egg", "tutor"]) {
          if (mv.version_group_details.some((d: any) => d.move_learn_method.name === method)) {
            learnsetRows.push({ moveId, method: LEARN_METHODS[method] ?? method, level: null });
          }
        }
      }
      await enqueueWrite(() => prisma.learnset.deleteMany({ where: { pokemonId: id } }));
      if (learnsetRows.length) {
        await enqueueWrite(() =>
          prisma.learnset.createMany({
            data: learnsetRows.map((r) => ({ pokemonId: id, moveId: r.moveId, method: r.method, level: r.level })),
          })
        );
      }

      count += 1;
      if (count % 50 === 0 || count === 1) console.log(`  已同步 ${count} 只...`);
    });
    if (limit && count >= limit) break;
  }
  console.log(`  宝可梦 ${count} 只`);

  console.log("[补] 同步进化链...");
  await syncEvolutions(Array.from(chainUrls));

  console.log("同步完成。");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
