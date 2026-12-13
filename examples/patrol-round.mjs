// Example: QR patrol round with photo evidence, offline-first.
//
// A guard scans a checkpoint QR, takes a live photo, and the app seals
// the record locally. When signal returns, the chain syncs to the
// server, which re-verifies every seal and flags reused photos or
// clock manipulation. Run with: node examples/patrol-round.mjs

import {
  dhash,
  isNearDuplicate,
  sealRecord,
  verifyChain,
  GENESIS_SEAL,
  createClockGuard,
} from "../src/index.mjs";

// Stand-in for Canvas ImageData captured from the phone camera.
function fakePhoto(seed) {
  const width = 64;
  const height = 64;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = (x * seed + y * 3) % 256;
      const i = (y * width + x) * 4;
      rgba[i] = rgba[i + 1] = rgba[i + 2] = v;
      rgba[i + 3] = 255;
    }
  }
  return { rgba, width, height };
}

const clock = createClockGuard();
const chain = [];
const photoHashes = [];
let previousSeal = GENESIS_SEAL;

for (const point of ["gate-a", "warehouse-1", "yard"]) {
  const photo = fakePhoto(point.length * 7);
  const hash = dhash(photo.rgba, photo.width, photo.height);
  const reused = photoHashes.some((h) => isNearDuplicate(h, hash));
  const stamp = clock.stamp();

  const entry = await sealRecord(
    {
      guard: "guard-014",
      point,
      photoHash: hash,
      photoReused: reused,
      wallTime: stamp.wall,
      clockManipulated: stamp.manipulated,
    },
    previousSeal,
  );
  chain.push(entry);
  photoHashes.push(hash);
  previousSeal = entry.seal;
  console.log(`sealed ${point}: ${entry.seal.slice(0, 12)}… reused=${reused}`);
}

const brokenAt = await verifyChain(chain);
console.log(brokenAt === -1 ? "chain intact ✓" : `chain broken at ${brokenAt}`);
