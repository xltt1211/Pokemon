import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calcDamage,
  damageRange,
  statAfterStages,
  weatherMultiplier,
} from "../lib/damage";

test("statAfterStages applies stage multipliers", () => {
  assert.equal(statAfterStages(100, 0), 100);
  assert.equal(statAfterStages(100, 2), 200);
  assert.equal(statAfterStages(100, -2), 50);
  assert.equal(statAfterStages(100, -4), 33);
});

test("calcDamage follows the generation damage formula", () => {
  const dmg = calcDamage({
    level: 50,
    power: 80,
    attack: 150,
    defense: 100,
    stab: 1.5,
    effectiveness: 2,
    random: 1,
    critical: false,
    burn: false,
    weather: 1,
    other: 1,
  });
  const base =
    Math.floor(
      Math.floor(Math.floor(((2 * 50) / 5 + 2) * 80 * 150) / 100) / 50,
    ) + 2;
  const expected = Math.max(1, Math.floor(base * 1.5 * 2));
  assert.ok(dmg > 0);
  assert.equal(dmg, expected);
});

test("damageRange min is not greater than max", () => {
  const range = damageRange({
    level: 50,
    power: 90,
    attack: 120,
    defense: 90,
    stab: 1.5,
    effectiveness: 1,
    critical: false,
    burn: false,
    weather: 1,
    other: 1,
  });
  assert.ok(range.min <= range.max);
  assert.ok(range.min > 0);
});

test("weatherMultiplier boosts matching types", () => {
  assert.equal(weatherMultiplier("sun", "火"), 1.5);
  assert.equal(weatherMultiplier("sun", "水"), 0.5);
  assert.equal(weatherMultiplier("rain", "水"), 1.5);
  assert.equal(weatherMultiplier("rain", "火"), 0.5);
  assert.equal(weatherMultiplier("none", "火"), 1);
});
