import { test } from "node:test";
import assert from "node:assert/strict";
import { toggleFavorite } from "../lib/favorites";

test("toggleFavorite adds and removes ids", () => {
  assert.deepEqual(toggleFavorite([], 25), [25]);
  assert.deepEqual(toggleFavorite([25, 6], 25), [6]);
  assert.deepEqual(toggleFavorite([6], 25), [6, 25]);
});
