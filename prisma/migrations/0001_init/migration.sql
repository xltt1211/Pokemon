-- CreateTable
CREATE TABLE "Pokemon" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameJp" TEXT NOT NULL,
    "pinyin" TEXT NOT NULL,
    "generation" INTEGER NOT NULL,
    "category" TEXT,
    "height" REAL,
    "weight" REAL,
    "legendary" BOOLEAN NOT NULL DEFAULT false,
    "mythical" BOOLEAN NOT NULL DEFAULT false,
    "flavor" TEXT,
    "artworkUrl" TEXT,
    "spriteUrl" TEXT,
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
    "chainRootId" INTEGER
);

-- CreateTable
CREATE TABLE "Move" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "typeName" TEXT NOT NULL,
    "cat" TEXT NOT NULL,
    "power" INTEGER,
    "accuracy" INTEGER,
    "pp" INTEGER,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "contact" BOOLEAN NOT NULL DEFAULT false,
    "desc" TEXT
);

-- CreateTable
CREATE TABLE "Ability" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "desc" TEXT
);

-- CreateTable
CREATE TABLE "Type" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "generation" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "damageRelations" JSONB NOT NULL
);

-- CreateTable
CREATE TABLE "Evolution" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "chainRootId" INTEGER NOT NULL,
    "fromId" INTEGER,
    "toId" INTEGER,
    "method" TEXT,
    CONSTRAINT "Evolution_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "Pokemon" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Evolution_toId_fkey" FOREIGN KEY ("toId") REFERENCES "Pokemon" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Learnset" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "pokemonId" INTEGER NOT NULL,
    "moveId" INTEGER NOT NULL,
    "method" TEXT NOT NULL,
    "level" INTEGER,
    CONSTRAINT "Learnset_pokemonId_fkey" FOREIGN KEY ("pokemonId") REFERENCES "Pokemon" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Learnset_moveId_fkey" FOREIGN KEY ("moveId") REFERENCES "Move" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Pokemon_generation_idx" ON "Pokemon"("generation");

-- CreateIndex
CREATE INDEX "Pokemon_chainRootId_idx" ON "Pokemon"("chainRootId");

-- CreateIndex
CREATE INDEX "Pokemon_type1_idx" ON "Pokemon"("type1");

-- CreateIndex
CREATE INDEX "Move_typeName_idx" ON "Move"("typeName");

-- CreateIndex
CREATE UNIQUE INDEX "Type_name_key" ON "Type"("name");

-- CreateIndex
CREATE INDEX "Evolution_chainRootId_idx" ON "Evolution"("chainRootId");

-- CreateIndex
CREATE INDEX "Learnset_moveId_idx" ON "Learnset"("moveId");

-- CreateIndex
CREATE UNIQUE INDEX "Learnset_pokemonId_moveId_method_level_key" ON "Learnset"("pokemonId", "moveId", "method", "level");
