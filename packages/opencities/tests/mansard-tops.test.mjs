import assert from "node:assert/strict";
import test from "node:test";
import { CONTRIBUTED } from "../src/engine/data.ts";
import { partGeometry } from "../src/engine/parts.ts";
import { STYLES } from "../src/engine/styles.ts";

/** A mansard house 30 m long and `deep` m deep, 20 m tall with 4 m of roof. */
const house = (deep, group = 1) => [[40, 0, 5, 8, 0, 4, "#d9ccb0", "#8b949b", group, "w1", 0, 0, 60, 0, 60, deep * 2, 0, deep * 2]];
const made = (parts, style) => partGeometry(parts, () => 0, () => 0, style);
const lids = (g) => { const { aWall, normal } = g.attributes; return Array.from({ length: aWall.count }, (_, i) => i).filter((i) => aWall.getY(i) < -99).map((i) => ({ v: aWall.getY(i), n: [normal.getX(i), normal.getY(i), normal.getZ(i)] })); };

test("painted slopes on a mansard take no corner and no triangle more", () => {
  const plain = made(house(14), STYLES.london), painted = made(house(14), STYLES.paris);
  assert.equal(painted.attributes.position.count, plain.attributes.position.count);
  assert.equal(painted.index.count, plain.index.count);
  assert.deepEqual([...painted.attributes.position.array], [...plain.attributes.position.array]);
  assert.equal(lids(plain).length, 0);
  assert.equal(lids(painted).length, 4);
});

test("the slopes fall away from a ridge along the house, and a deep house has several", () => {
  const one = lids(made(house(14), STYLES.paris)), across = one.map((c) => c.v);
  assert.ok(Math.abs(Math.max(...across) - Math.min(...across) - 1) < 1e-4);
  for (const { n } of one) { assert.ok(Math.abs(Math.hypot(...n) - 1) < 0.001); assert.ok(Math.abs(n[0]) < 1e-6 && Math.abs(n[2]) > 0.2); }
  const deep = lids(made(house(28), STYLES.paris)).map((c) => c.v);
  assert.ok(Math.abs(Math.max(...deep) - Math.min(...deep) - 2) < 1e-4);
});

test("a contributed roof keeps the shape its author gave it", () => {
  assert.equal(lids(made(house(14, CONTRIBUTED + 1), STYLES.paris)).length, 0);
});
