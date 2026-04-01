# V2 Fallback Service Import Type Bug Reproduction

Demonstrates a bug in workerd's V2 fallback service protocol where the `type`
field is always "import", even when the module was loaded via `require()`.

## Bug Summary

When using `new_module_registry`, the fallback service receives a `type` field
that indicates how the module was imported:

- `"import"` - Static or dynamic ES module import
- `"require"` - CommonJS-style require() call
- `"internal"` - Import originated from inside the runtime

**Actual behavior**: The `type` field is always `"import"`, even for `require()`.

## Root Cause

In `src/workerd/server/workerd-api.c++:1051-1052`, the V2 fallback callback
hardcodes `ImportType::IMPORT`:

```cpp
client->tryResolve(workerd::fallback::Version::V2,
    workerd::fallback::ImportType::IMPORT, normalizedSpecifier,
```

The `ResolveContext.source` field has the correct value but isn't used.

## How This Repro Works

The worker uses `createRequire` from `node:module` to create a CommonJS-style
`require()` function within an ES module context. This is the standard way to
use `require()` in ES modules per Node.js conventions.

## Running

```bash
pnpm install

# Terminal 1
pnpm start

# Terminal 2
pnpm workerd

# Terminal 3
curl http://localhost:8080/
```

## Expected vs Actual

**Expected**:

```json
{
  "type": "require",
  "specifier": "file:///bundle/missing-module.js",
  "referrer": "file:///bundle/worker.js"
}
```

**Actual** (bug):

```json
{
  "type": "import",
  "specifier": "file:///bundle/missing-module.js",
  "referrer": "file:///bundle/worker.js"
}
```
