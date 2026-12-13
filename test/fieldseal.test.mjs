import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dhash,
  hammingDistance,
  isNearDuplicate,
  sealRecord,
  verifyChain,
  GENESIS_SEAL,
  createClockGuard,
} from "../src/index.mjs";

// Build an RGBA buffer from a per-pixel brightness function.
function image(width, height, brightness) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = brightness(x, y);
      const i = (y * width + x) * 4;
      rgba[i] = rgba[i + 1] = rgba[i + 2] = v;
      rgba[i + 3] = 255;
    }
  }
  return rgba;
}

test("identical photos hash identically", () => {
  const a = image(64, 64, (x, y) => (x * 4 + y * 2) % 256);
  const b = image(64, 64, (x, y) => (x * 4 + y * 2) % 256);
  assert.equal(dhash(a, 64, 64), dhash(b, 64, 64));
  assert.equal(hammingDistance(dhash(a, 64, 64), dhash(b, 64, 64)), 0);
});

test("a resized copy is still a near-duplicate", () => {
  const big = image(128, 128, (x, y) => (x < 64 ? 30 : 220) + (y % 7));
  const small = image(32, 32, (x, y) => (x < 16 ? 30 : 220) + (y % 7));
  assert.ok(isNearDuplicate(dhash(big, 128, 128), dhash(small, 32, 32)));
});

test("different scenes are not near-duplicates", () => {
  const left = image(64, 64, (x) => (x < 32 ? 20 : 230));
  const right = image(64, 64, (x) => (x < 32 ? 230 : 20));
  assert.ok(!isNearDuplicate(dhash(left, 64, 64), dhash(right, 64, 64)));
});

test("sealed chain verifies, tampering is detected", async () => {
  const e1 = await sealRecord({ guard: "A", point: 1 }, GENESIS_SEAL);
  const e2 = await sealRecord({ guard: "A", point: 2 }, e1.seal);
  const e3 = await sealRecord({ guard: "A", point: 3 }, e2.seal);
  assert.equal(await verifyChain([e1, e2, e3]), -1);

  const tampered = { ...e2, record: { guard: "A", point: 99 } };
  assert.equal(await verifyChain([e1, tampered, e3]), 1);
});

test("clock guard flags manual time changes", () => {
  let wall = 1_000_000;
  let mono = 0;
  const guard = createClockGuard({
    wallNow: () => wall,
    monoNow: () => mono,
  });
  assert.equal(guard.stamp().manipulated, false);

  wall += 60_000; // one real minute passes
  mono += 60_000;
  assert.equal(guard.stamp().manipulated, false);

  wall -= 3_600_000; // user sets the clock back one hour
  mono += 5_000;
  const stamp = guard.stamp();
  assert.equal(stamp.manipulated, true);
  assert.ok(stamp.driftMs < -3_500_000);
});
