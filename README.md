# fieldseal

**Tamper-evident field evidence for offline-first PWAs.** Zero dependencies,
runs in the browser and Node 19+.

Field teams — security guards on patrol, warehouse inspectors, maintenance
crews — file reports from phones with unstable signal. The classic frauds are
simple: reuse yesterday's photo, backdate a record by changing the phone's
clock, or edit a report after the fact. fieldseal gives an offline-first app
three small, auditable primitives against exactly that:

1. **Perceptual photo hashing (dHash)** — detect duplicate or reused photos,
   including recompressed, resized, or re-photographed copies.
2. **SHA-256 record chaining** — every sealed record commits to the previous
   one, so editing or deleting an earlier entry breaks the chain.
3. **Clock-manipulation detection** — compare wall-clock vs. monotonic-clock
   drift to flag manual date/time changes between stamps.

It was extracted from production security-operations work in Baja California,
Mexico, where patrol evidence has to hold up for clients, insurers, and labor
disputes — often captured offline and synced hours later.

## Usage

```js
import {
  dhash,
  isNearDuplicate,
  sealRecord,
  verifyChain,
  GENESIS_SEAL,
  createClockGuard,
} from "fieldseal";

// 1. Photo duplicate check (rgba = Canvas ImageData.data)
const hash = dhash(imageData.data, imageData.width, imageData.height);
if (isNearDuplicate(hash, previousPhotoHash)) {
  // same photo reused — flag the report
}

// 2. Seal records into a tamper-evident chain
const entry1 = await sealRecord({ guard: "A", point: 1, photo: hash }, GENESIS_SEAL);
const entry2 = await sealRecord({ guard: "A", point: 2 }, entry1.seal);
const brokenAt = await verifyChain([entry1, entry2]); // -1 = chain intact

// 3. Detect manual clock changes between stamps
const guard = createClockGuard();
guard.stamp(); // at shift start
const stamp = guard.stamp(); // at each report
if (stamp.manipulated) {
  // wall clock was moved by stamp.driftMs since the last stamp
}
```

## Design principles

- **Zero dependencies, no build step.** Plain ES modules; audit the whole
  library in one sitting.
- **Offline-first.** No network, no server trust required at capture time;
  verification can happen later, anywhere.
- **Honest limits.** A hash chain proves records weren't edited after
  sealing; it does not prove the first record was true. Pair it with
  live-capture-only photos and server-side timestamping (e.g. NOM-151 in
  Mexico) for legal-grade evidence.

## Roadmap

- pHash (DCT) variant alongside dHash
- IndexedDB outbox adapter for offline record queues
- TypeScript types
- Worked example: QR patrol rounds with photo evidence

## License

MIT © Jonathan Aguilar
