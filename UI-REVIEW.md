# UI integration review — 2026-12-08

## Scope and coordination

Continued existing UI/build implementation without restarting. Read `/tmp/matilda-v2-integration.B9XNfc` only. Engine and learning modules remain sibling-owned; Vite resolves their current files read-only through the existing workspace bridge. No interface changes. No generated output or dependencies committed.

## Reproduced defect and correction

A real Chromium mouse click at 60% reproduced the title remaining at initiation. The input handler called `engine.pause()` before reading `event.target.value`. Pause synchronously notifies the UI, which restores the previous range value. Capture the requested value before pause, then call setProgress. This fixes mouse, drag, keyboard and synthetic input without changing engine behavior.

Regression test was run before the fix and failed with initiation instead of elongation. It passes after the fix. Continuous dragging across the termination boundary is also tested.

## Presentation and accessibility

Preserved the restrained observatory design and actual WebGL scene. Added a translucent caption backing, restrained instrument frame, stage-boundary marks at 20% and 85%, a 44px timeline target, an explicit scrubbing hint and clearer selected chapter. Improved small-screen captions and chapter contrast; increased projector text and timeline annotations. Percent output has aria-live off so continuous playback does not flood announcements; the slider retains descriptive aria-valuetext and stages retain polite announcements.

Manual code review: native buttons/range/dialog, meaningful labels, visible focus, no positive tabindex, stage announcements, reduced-motion CSS, tab-accessible camera alternatives. Real browser checks cover dialog Escape and focus restoration, range Home/End, focus-mode Escape and responsive overflow. This is not a claim of a full WCAG audit or real assistive-technology testing.

## Verification

- `npm run build`: PASS, production assets built.
- `npm run build:standalone`: PASS, single HTML 691.70 kB (226.90 kB gzip).
- `npm run test:browser`: PASS against Vite and sibling engine/learning.
- `TEST_OFFLINE=1 TEST_URL=file:///tmp/Matilda1-webgl.0Zb4LK/experience/dist-standalone/index.html npm test`: PASS with browser offline; zero HTTP(S) requests.
- Actual canvas created using Chromium WebGL / SwiftShader, no page errors.
- Pointer click and continuous drag, keyboard range, all chapters and camera buttons, playback/pause, reset, help dialog and focus restoration, focus mode, projector mode, reduced-motion reset: PASS.
- No horizontal overflow at 1440, 1024, 390 and 320px (including projector mode).
- Screenshots inspected: `/tmp/opencode/matilda-ui-desktop.png`, `/tmp/opencode/matilda-ui-mobile.png`.

## Remaining coordinator gates

The existing integrated snapshot is unchanged and needs these UI files applied before its next review. Engine/learning biological accuracy and molecular visual review belong to their owners. Camera tests verify control activation, not numerical camera coordinates. Mobile dimensions were emulated, not tested on physical touch hardware. SwiftShader is software WebGL, not representative GPU performance; no hardware frame-rate claim is made. Final integration should benchmark frame performance and test real screen readers before release. No publication or push performed.

## Reproduction

Run `npm ci`, then `npm run dev -- --host 127.0.0.1` and `npm test` (default port 5173). Set TEST_URL for another origin, and CHROME_PATH if Chrome is not at `/usr/bin/google-chrome`. Standalone test uses a file URL and TEST_OFFLINE=1. Production integration must include local `src/engine.js` and `src/learning.js`; in this independent worktree, their sibling paths supply them read-only.
