# Immutable R2 release

Run `npm ci`, `node --test .funnygames/*.test.mjs`, then provide paired
`GAME_RELEASE_ID={sha40}-{run}-{attempt}` and
`GAME_BASE_PATH=/releases/{GAME_RELEASE_ID}/` to `node .funnygames/build.mjs`.
Relative runtime references resolve inside this release directory. Build output
retains the game license and runtime/art notices. Workflow tooling is pinned by
the central rollout after review.

Run `PLATFORM_ROOT=/absolute/path/to/funny-games-infra node .funnygames/verify-persistence.mjs`
after building. It serves actual built files under two release prefixes, embeds
the game with the real portal sandbox, exercises physical player input, reloads,
and checks the original origin-wide storage identities at the second prefix.
It rejects missing assets and external runtime requests. `.platform` is the default
platform path used by CI.

The original Phaser 3.60.0/Rollup 3 toolchain is pinned and locked. The standalone
entry page loads a local platform adapter and never loads analytics or external
SDKs. Cloud, leaderboards and ads are unavailable; no synthetic reward is granted.
Real local preferences/progression keep `current_language`, `sound_enabled`,
`music_enabled`, `completed_level` and `star_levels`. Visibility events remain real.
