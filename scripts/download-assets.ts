import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

const ARTWORK_SRC = (id: number) =>
  `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${id}.png`;
const SPRITE_SRC = (id: number) =>
  `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/${id}.png`;
const ARTWORK_SHINY_SRC = (id: number) =>
  `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
const SPRITE_SHINY_SRC = (id: number) =>
  `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/shiny/${id}.png`;

const PUBLIC_DIR = path.join(process.cwd(), "public");
const ARTWORK_DIR = path.join(PUBLIC_DIR, "artwork");
const SPRITE_DIR = path.join(PUBLIC_DIR, "sprites");
const ARTWORK_SHINY_DIR = path.join(ARTWORK_DIR, "shiny");
const SPRITE_SHINY_DIR = path.join(SPRITE_DIR, "shiny");
const FORM_DIR = path.join(PUBLIC_DIR, "forms");
const FORM_SHINY_DIR = path.join(FORM_DIR, "shiny");
const CONCURRENCY = Number(process.env.ASSET_CONCURRENCY ?? 8);

async function download(url: string, dest: string): Promise<boolean> {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return true;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!res.ok) {
        if (res.status === 404) return false;
        throw new Error(`HTTP ${res.status}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) throw new Error("empty response");
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      return true;
    } catch (err) {
      if (attempt === 3) {
        console.warn(`download failed: ${url} (${(err as Error).message})`);
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  return false;
}

async function main() {
  fs.mkdirSync(ARTWORK_DIR, { recursive: true });
  fs.mkdirSync(SPRITE_DIR, { recursive: true });
  fs.mkdirSync(ARTWORK_SHINY_DIR, { recursive: true });
  fs.mkdirSync(SPRITE_SHINY_DIR, { recursive: true });
  fs.mkdirSync(FORM_DIR, { recursive: true });
  fs.mkdirSync(FORM_SHINY_DIR, { recursive: true });
  const rows = await prisma.pokemon.findMany({ select: { id: true } });
  const queue = rows.map((r) => r.id);
  let done = 0;
  let ok = 0;
  let failed = 0;

  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length > 0) {
      const id = queue.shift()!;
      const [art, sprite, shinyArt, shinySprite] = await Promise.all([
        download(ARTWORK_SRC(id), path.join(ARTWORK_DIR, `${id}.png`)),
        download(SPRITE_SRC(id), path.join(SPRITE_DIR, `${id}.png`)),
        download(ARTWORK_SHINY_SRC(id), path.join(ARTWORK_SHINY_DIR, `${id}.png`)),
        download(SPRITE_SHINY_SRC(id), path.join(SPRITE_SHINY_DIR, `${id}.png`)),
      ]);
      const data: {
        artworkUrl?: string;
        spriteUrl?: string;
        artworkShinyUrl?: string;
        spriteShinyUrl?: string;
      } = {};
      if (art && sprite) {
        data.artworkUrl = `/artwork/${id}.png`;
        data.spriteUrl = `/sprites/${id}.png`;
      }
      if (shinyArt && shinySprite) {
        data.artworkShinyUrl = `/artwork/shiny/${id}.png`;
        data.spriteShinyUrl = `/sprites/shiny/${id}.png`;
      }
      if (Object.keys(data).length > 0) {
        await prisma.pokemon.update({ where: { id }, data });
        ok += 1;
      } else {
        failed += 1;
      }
      done += 1;
      if (done % 100 === 0) console.log(`progress: ${done}/${rows.length}`);
    }
  });

  await Promise.all(workers);

  const formRows = await prisma.pokemonForm.findMany({ select: { id: true } });
  let formOk = 0;
  let formFailed = 0;
  const formQueue = formRows.map((r) => r.id);
  const formWorkers = Array.from({ length: CONCURRENCY }, async () => {
    while (formQueue.length > 0) {
      const id = formQueue.shift()!;
      const [sprite, shinySprite] = await Promise.all([
        download(SPRITE_SRC(id), path.join(FORM_DIR, `${id}.png`)),
        download(SPRITE_SHINY_SRC(id), path.join(FORM_SHINY_DIR, `${id}.png`)),
      ]);
      if (sprite && shinySprite) {
        await prisma.pokemonForm.update({
          where: { id },
          data: {
            spriteUrl: `/forms/${id}.png`,
            spriteShinyUrl: `/forms/shiny/${id}.png`,
          },
        });
        formOk += 1;
      } else {
        formFailed += 1;
      }
    }
  });
  await Promise.all(formWorkers);

  console.log(
    `done: ${ok} localized, ${failed} kept remote (${done}/${rows.length} total)`,
  );
  console.log(`forms: ${formOk} localized, ${formFailed} kept remote`);
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
