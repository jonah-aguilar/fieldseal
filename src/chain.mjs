// SHA-256 hash chaining for tamper-evident field records.
// Each sealed entry commits to the previous seal, so editing or
// deleting an earlier record breaks every seal after it.
// Uses WebCrypto: available in browsers and Node 19+. Zero dependencies.

const encoder = new TextEncoder();

export async function sha256Hex(text) {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(text),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Deterministic JSON: object keys sorted recursively, so the same
// record always seals to the same hash regardless of key order.
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k])).join(",") +
    "}"
  );
}

export const GENESIS_SEAL = "0".repeat(64);

// Seal one record onto a chain. `previousSeal` is the seal of the
// entry before it, or GENESIS_SEAL for the first entry.
export async function sealRecord(record, previousSeal = GENESIS_SEAL) {
  const seal = await sha256Hex(previousSeal + "|" + canonicalJson(record));
  return { record, previous: previousSeal, seal };
}

// Recompute every seal in order. Returns the index of the first
// broken entry, or -1 when the whole chain verifies.
export async function verifyChain(entries) {
  let previous = GENESIS_SEAL;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry.previous !== previous) return i;
    const expected = await sha256Hex(previous + "|" + canonicalJson(entry.record));
    if (expected !== entry.seal) return i;
    previous = entry.seal;
  }
  return -1;
}
