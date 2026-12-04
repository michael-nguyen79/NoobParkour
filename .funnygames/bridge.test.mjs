import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";
test("standalone bridge never enables SDKs or grants ad rewards and preserves local saves", async () => {
  const source = await readFile(
    new URL("../dist/js/portal-bridge.js", import.meta.url),
    "utf8",
  );
  const listeners = {};
  const saves = new Map([["completed_level", "3"]]);
  const window = {};
  const document = {
    hidden: false,
    addEventListener: (name, cb) => (listeners[name] = cb),
  };
  vm.runInNewContext(source, {
    window,
    document,
    navigator: { language: "en", maxTouchPoints: 0 },
    matchMedia: () => ({ matches: false }),
    localStorage: {
      getItem: (k) => saves.get(k) ?? null,
      setItem: (k, v) => saves.set(k, String(v)),
    },
  });
  const b = window.bridge;
  assert.equal(b.platform.sdk, null);
  assert.equal(b.advertisement.isInterstitialReady, false);
  let rewards = 0;
  b.advertisement.on(
    window.instantGamesBridge.EVENT_NAME.REWARDED_STATE_CHANGED,
    (s) => {
      if (s === "rewarded") rewards++;
    },
  );
  b.advertisement.showRewarded();
  b.advertisement.showInterstitial();
  assert.equal(rewards, 0);
  assert.equal(b.leaderboard.isGetScoreSupported, false);
  assert.equal(b.leaderboard.isSetScoreSupported, false);
  assert.deepEqual(
    Array.from(await b.storage.get(["completed_level", "star_levels"])),
    [null, null],
  );
  await b.storage.set(["completed_level"], [0]);
  assert.equal(saves.get("completed_level"), "3");
  let visibility;
  b.game.on("visibility_state_changed", (s) => (visibility = s));
  document.hidden = true;
  listeners.visibilitychange();
  assert.equal(visibility, "hidden");
});
