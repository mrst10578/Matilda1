# Engine continuation / integration handoff

Preserved and improved existing `src/engine.js`; public interface unchanged. Sibling integration at `/tmp/matilda-v2-integration.B9XNfc` was read only. `.validation/` is a local, uncommitted integration copy with the new engine linked in, not a replacement application.

## Blocking integration fix

`src/main.js:115` reads `event.target.value` **after** `engine.pause()`. Pause synchronously notifies `update()`, which overwrites the slider with the previous progress. Confirmed with real Playwright mouse click at 60% and keyboard End: both stayed at 0/initiation on original code. Fix in coordinator-owned main.js:

```js
on($('#progress'), 'input', (event) => {
  const progress = Number(event.target.value) / 1000;
  engine?.pause();
  engine?.setProgress(progress);
});
```

Only the local validation copy has this fix. The engine now avoids redundant notifications when already paused; that helps paused scrubbing but is NOT a substitute for the main.js fix while playing. Capturing the primitive before any notifying call is essential. No learning.js change is required for this failure.

## Engine improvements

- Nucleotide letter sprites are pick targets, matching their front-layer visible rendering; retain base-specific Persian explanations and selection halo.
- Recompute deforming instance raycast bounds on demand before picking (not every animation frame). Update world matrices and pending geometry before raycasting.
- Ignore secondary-button/nonprimary pointer starts and clear canceled pointers.
- Continuous enzyme-relative RNA attachment and matching incoming-nucleotide destination eliminate the previous active-end position jumps.
- One nucleotide no longer displays an 80-segment free backbone without corresponding nucleotides.
- Reuse identity quaternion rather than allocate one per sphere per geometry update.
- Skip GPU redraws once paused geometry and guided camera have settled; OrbitControls changes invalidate rendering.

## Verification performed

Commands from engine worktree: `node .validation/check.mjs`, `node .validation/verify.mjs`; build commands run inside `.validation`: `npm run build`, `npm run build:standalone`.

Chrome `/usr/bin/google-chrome`, headless SwiftShader WebGL:
- Real pointer scrubbing while playing + End/Home keyboard input: PASS with recommended main.js fix.
- Stage boundaries .2/.85, exact final GGCCUG, backward seek to empty sequence: PASS.
- RNA letter pointer picking: PASS, nucleotide explanation opens.
- 390px viewport horizontal overflow: none.
- Reduced-motion smoke and disposal of renderer canvas: PASS.
- No uncaught page errors in browser suite.
- Settled paused camera: zero renders across 45 sampled animation frames.
- Playback full-viewport 1440x1000 test: approximately 10–11 rendered fps over 120 animation frames in CPU SwiftShader. This is NOT a hardware-GPU benchmark or a mobile performance certification. Active rendering remains relatively expensive on software WebGL; no 60fps claim.
- Both Vite builds pass. New single-file HTML: 690.03 kB (226.63 kB gzip). Opened via file:// with browser offline: canvas mounts and keyboard End advances title to termination without errors.

Screenshots and runnable validation scripts remain in `.validation/` for local inspection; not part of engine integration commit. Full independent biological review and touch-device/orbit/context-restoration coverage remain coordinator quality gates. Biological review in this pass checked sequence complementarity, one-strand template narrative, reversible local opening/rejoining and final release; molecular geometry remains explicitly schematic.
