-- Add shiny image URLs to Pokemon
ALTER TABLE "Pokemon" ADD COLUMN "artworkShinyUrl" TEXT;
ALTER TABLE "Pokemon" ADD COLUMN "spriteShinyUrl" TEXT;

-- CreateTable
CREATE TABLE "PokemonForm" (
    "id" INTEGER NOT NULL PRIMARY KEY,
    "pokemonId" INTEGER NOT NULL,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "formName" TEXT NOT NULL,
    "type1" TEXT NOT NULL,
    "type2" TEXT,
    "abilities" TEXT NOT NULL,
    "hiddenAbility" TEXT,
    "statsHp" INTEGER NOT NULL DEFAULT 0,
    "statsAtk" INTEGER NOT NULL DEFAULT 0,
    "statsDef" INTEGER NOT NULL DEFAULT 0,
    "statsSpa" INTEGER NOT NULL DEFAULT 0,
    "statsSpd" INTEGER NOT NULL DEFAULT 0,
    "statsSpe" INTEGER NOT NULL DEFAULT 0,
    "artworkUrl" TEXT,
    "spriteUrl" TEXT,
    "artworkShinyUrl" TEXT,
    "spriteShinyUrl" TEXT,
    CONSTRAINT "PokemonForm_pokemonId_fkey" FOREIGN KEY ("pokemonId") REFERENCES "Pokemon" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "PokemonForm_pokemonId_idx" ON "PokemonForm"("pokemonId");
