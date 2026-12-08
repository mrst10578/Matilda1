# Learning round 2 — integration handoff

## Root cause confirmed (not guided-pause interception)

Reviewed `/tmp/matilda-v2-integration.B9XNfc` read-only. Its `src/main.js:115` reads the range value **after** `engine.pause()`. Engine `pause()` synchronously calls `notify()`, and main `update()` writes the previous progress back into the same input. Therefore the selected value is lost before `setProgress()` reads it.

Actual Chromium pointer click at approximately 60%: range stayed `0`, main title `آغاز`, learning stage `آغاز`. Keyboard End: same result. Direct chapter navigation with guided pauses checked: range `200`, main `طویل‌شدن`, learning `طویل شدن`. No page errors. Tested offline single-file artifact with actual WebGL initialized, using software ANGLE; this is interaction evidence, not a physical-GPU performance benchmark.

The experience worktree already has the correct fix on readback: capture `Number(event.currentTarget.value) / 1000` before calling pause, then seek with the captured number. No sibling files changed here.

## Changes in this worktree

- Preserve existing implementation and exact public interface.
- Visible, dismissible-by-resume/navigation guided-pause explanation; learners can continue without answering.
- Each evidence seek now exposes a stage-specific observation/revision prompt. Prediction → evidence → explanation, without another quiz list or score.
- More precise initiation wording: hydrogen bonds between strands are locally **گسسته** rather than “opened”.
- Guidance explicitly states that manual timeline navigation remains free.
- No new automatic seek or camera movement. Existing guided pauses preserve current progress; reentrant synchronous pause notifications remain guarded.

## Verification and reproducibility

Run from this worktree with an installed Playwright package and Chrome:

```sh
PLAYWRIGHT_PATH=/tmp/matilda-v2-integration.B9XNfc/node_modules/@playwright/test node tests/learning-browser.cjs
PLAYWRIGHT_PATH=/tmp/matilda-v2-integration.B9XNfc/node_modules/@playwright/test node tests/timeline-review.cjs
```

`CHROME_PATH` can override `/usr/bin/google-chrome`. `REVIEW_URL` can target an integrated preview; `EXPECT_FIXED=1` additionally asserts pointer and keyboard timeline results. Default timeline target is the original offline export; its old bug is intentionally recorded rather than falsely marked fixed.

RED: learning test executed and failed on absent visible pause notice (false !== true). GREEN after changes: notice/resume, paused manual seeks crossing stops, explicit evidence seek, reflection prompts, all stage boundaries, guided stops once per pass with synchronous callbacks/no seek, six complementary bases and T correction, replay, 390px overflow, reduced-motion environment, disposal, and zero browser page errors all pass. Tests do not quantify coverage. Full integrated rebuild belongs to the integration owner; not rerun here because sibling tree is read-only.

## Review notes / remaining contract limits

Learning derives chapter from authoritative numeric progress, not a potentially stale stage label. Paused manual seeks do not invoke pause or seek; explicit notebook navigation intentionally pauses first. A large playing jump is ignored by the existing guided guard. Without a seek-origin field, a tiny programmatic jump while still playing is indistinguishable from playback. The agreed host contract avoids ambiguity by pausing before manual seeks; no interface change is necessary.

Scientific self-review stays inside the provided excerpt: partial single-strand transcription, local opening/rejoining, complementary addition and U opposite A, special termination sequences, and textbook polymerase examples. Molecular directions are explicitly unspecified in the six-base schematic. No claim of biological scale or geometry accuracy.

No additional model agents launched. Review was performed locally, not independently by another reviewer. No publishing, server configuration changes, or sibling writes.
