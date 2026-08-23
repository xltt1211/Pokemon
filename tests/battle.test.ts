import { test } from "node:test";
import assert from "node:assert/strict";
import { effectiveness, monDefenseMultiplier, statTotal } from "../lib/battle";

const typeMap = new Map<string, Record<string, number>>([
  ["火", { 水: 2, 草: 0.5 }],
  ["飞行", { 电: 2, 格斗: 0.5 }],
]);

test("effectiveness returns the damage multiplier", () => {
  assert.equal(effectiveness("水", "火", typeMap), 2);
  assert.equal(effectiveness("草", "火", typeMap), 0.5);
  assert.equal(effectiveness("电", "火", typeMap), 1);
});

test("monDefenseMultiplier combines dual types", () => {
  assert.equal(monDefenseMultiplier("电", ["火", "飞行"], typeMap), 2);
  assert.equal(monDefenseMultiplier("格斗", ["火", "飞行"], typeMap), 0.5);
  assert.equal(monDefenseMultiplier("草", ["火", "飞行"], typeMap), 0.5);
});

test("statTotal sums all six stats", () => {
  assert.equal(
    statTotal({
      statsHp: 45,
      statsAtk: 49,
      statsDef: 49,
      statsSpa: 65,
      statsSpd: 65,
      statsSpe: 45,
    }),
    318,
  );
});
