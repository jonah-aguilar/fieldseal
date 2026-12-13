# Contributing to fieldseal

Thanks for your interest. fieldseal is deliberately tiny and
dependency-free; contributions that keep it that way are welcome.

## Ground rules

- **Zero dependencies.** No runtime or dev dependencies; tests use the
  built-in Node test runner (`node --test`).
- **Browser + Node.** Code must run in modern browsers and Node 19+.
  Prefer WebCrypto and plain ES modules over platform-specific APIs.
- **Honest limits.** If a change affects what the library can and
  cannot prove, say so in the README. Evidence tooling must not
  overclaim.
- **Tests required.** Every behavior change ships with a test in
  `test/`.

## Workflow

1. Fork and create a branch.
2. Make the change, run `node --test`.
3. Open a pull request describing the field problem it solves —
   real patrol, inspection, or audit scenarios beat abstract ones.

## Reporting issues

Include the environment (browser/Node version), a minimal reproduction,
and — for hash-threshold questions — the two images involved if you can
share them.
