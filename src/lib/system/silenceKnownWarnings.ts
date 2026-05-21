/**
 * Surgically silence a single known, harmless third-party deprecation warning.
 *
 * react-three-fiber 9.6.1 instantiates `new THREE.Clock()` inside its own render loop,
 * and three@0.184 has deprecated `Clock` in favor of `THREE.Timer`. The warning therefore
 * originates entirely inside a dependency we don't control — there is no app-side code that
 * touches `THREE.Clock`. This filter drops ONLY that exact message and passes every other
 * console warning through untouched.
 *
 * Remove this once react-three-fiber adopts `THREE.Timer` (or `three` is pinned below the
 * version that deprecated `Clock`). Importing this module is the only thing that activates it.
 */

const SILENCED = ["Clock: This module has been deprecated"];

if (typeof window !== "undefined") {
  type PatchedWarn = typeof console.warn & { __knownWarningsPatched?: boolean };
  const current = console.warn as PatchedWarn;

  if (!current.__knownWarningsPatched) {
    const original = console.warn.bind(console);
    const patched: PatchedWarn = (...args: unknown[]) => {
      const first = args[0];
      if (typeof first === "string" && SILENCED.some((needle) => first.includes(needle))) {
        return;
      }
      original(...(args as Parameters<typeof console.warn>));
    };
    patched.__knownWarningsPatched = true;
    console.warn = patched;
  }
}

export {};
