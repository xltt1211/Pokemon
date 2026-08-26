import { test } from "node:test";
import assert from "node:assert/strict";
import {
  monDefensiveMultipliers,
  teamDefense,
  type TeamMember,
  type TypeMap,
} from "../lib/team";

const typeMap: TypeMap = {
  火: { 水: 2, 草: 0.5 },
  飞行: { 电: 2, 格斗: 0.5 },
};

const members: TeamMember[] = [
  { id: 6, nameZh: "喷火龙", nameEn: "charizard", type1: "火", type2: "飞行" },
  { id: 25, nameZh: "皮卡丘", nameEn: "pikachu", type1: "电", type2: null },
];

test("monDefensiveMultipliers combines dual types", () => {
  const mults = monDefensiveMultipliers(["火", "飞行"], typeMap);
  assert.equal(mults["水"], 2);
  assert.equal(mults["电"], 2);
  assert.equal(mults["格斗"], 0.5);
});

test("teamDefense groups weaknesses and resists", () => {
  const rows = teamDefense(members, typeMap);
  const water = rows.find((r) => r.type === "水")!;
  const electric = rows.find((r) => r.type === "电")!;
  const fighting = rows.find((r) => r.type === "格斗")!;
  assert.deepEqual(water.weak.map((m) => m.id), [6]);
  assert.deepEqual(electric.weak.map((m) => m.id), [6]);
  assert.deepEqual(fighting.resist.map((m) => m.id), [6]);
  assert.equal(fighting.weak.length, 0);
});
