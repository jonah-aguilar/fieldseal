# Changelog

## 0.1.0 — 2026-12-12

Initial public release, extracted from production security-operations
work in Baja California, Mexico.

- `dhash` / `hammingDistance` / `isNearDuplicate`: 64-bit perceptual
  photo hashing for duplicate and reused-photo detection.
- `sealRecord` / `verifyChain` / `canonicalJson`: SHA-256 hash chaining
  for tamper-evident field records.
- `createClockGuard`: wall-clock vs. monotonic-clock drift detection
  for manual date/time changes.
- Zero dependencies; runs in browsers and Node 19+.
- Example: QR patrol round with photo evidence
  (`examples/patrol-round.mjs`).
