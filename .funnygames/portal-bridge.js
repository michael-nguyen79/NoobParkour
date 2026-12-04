// Standalone portal adapter. Platform services are unavailable; preferences and
// progression continue to use the game's original localStorage keys.
(() => {
  const events = {
    INTERSTITIAL_STATE_CHANGED: "interstitial_state_changed",
    REWARDED_STATE_CHANGED: "rewarded_state_changed",
    VISIBILITY_STATE_CHANGED: "visibility_state_changed",
  };
  const visibility = { VISIBLE: "visible", HIDDEN: "hidden" };
  const states = { OPENED: "opened", CLOSED: "closed", FAILED: "failed" };
  const listeners = new Map();
  const on = (name, callback) => {
    if (!listeners.has(name)) listeners.set(name, []);
    listeners.get(name).push(callback);
  };
  document.addEventListener("visibilitychange", () => {
    for (const callback of listeners.get(events.VISIBILITY_STATE_CHANGED) ||
      []) {
      callback(document.hidden ? visibility.HIDDEN : visibility.VISIBLE);
    }
  });
  window.instantGamesBridge = {
    EVENT_NAME: events,
    INTERSTITIAL_STATE: states,
    REWARDED_STATE: { ...states, REWARDED: "rewarded" },
    VISIBILITY_STATE: visibility,
    DEVICE_TYPE: { DESKTOP: "desktop", MOBILE: "mobile" },
    PLATFORM_MESSAGE: { GAME_READY: "game_ready" },
  };
  window.bridge = {
    platform: {
      sdk: null,
      language: navigator.language?.split("-")[0] || "en",
      sendMessage() {},
    },
    device: {
      type:
        matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0
          ? "mobile"
          : "desktop",
    },
    // Cloud sync is unavailable. Returning no cloud data prevents overwriting
    // Prefs' already-loaded local progress with defaults or simulated values.
    storage: {
      async get(keys) {
        return Array.isArray(keys) ? keys.map(() => null) : null;
      },
      async set() {},
    },
    advertisement: {
      isInterstitialReady: false,
      on() {},
      showInterstitial() {},
      showRewarded() {},
    },
    leaderboard: { isGetScoreSupported: false, isSetScoreSupported: false },
    game: {
      on,
      get visibilityState() {
        return document.hidden ? visibility.HIDDEN : visibility.VISIBLE;
      },
    },
  };
})();
