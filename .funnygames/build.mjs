import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function releaseEnvironment(env = process.env) {
  const releaseId = env.GAME_RELEASE_ID;
  if (
    typeof releaseId !== "string" ||
    releaseId !== releaseId.trim() ||
    !/^[a-f0-9]{40}-[1-9][0-9]*-[1-9][0-9]*$/.test(releaseId)
  ) {
    throw new Error(
      "GAME_RELEASE_ID must be {lowercase sha40}-{positive run id}-{positive attempt}.",
    );
  }
  const basePath = env.GAME_BASE_PATH;
  if (basePath !== `/releases/${releaseId}/`) {
    throw new Error(
      "GAME_BASE_PATH must exactly match /releases/{GAME_RELEASE_ID}/.",
    );
  }
  return { releaseId, basePath };
}

export async function finalizeRelease(root) {
  await copyFile(
    path.join(root, ".funnygames/portal-bridge.js"),
    path.join(root, "dist/js/portal-bridge.js"),
  );
  await copyFile(
    path.join(root, "LICENSE"),
    path.join(root, "dist/LICENSE.txt"),
  );
  await mkdir(path.join(root, "dist/notices"), { recursive: true });
  await copyFile(
    path.join(root, "node_modules/phaser/LICENSE.md"),
    path.join(root, "dist/notices/phaser.txt"),
  );
  await writeFile(
    path.join(root, "dist/notices/art-and-source.txt"),
    "Super Noob Parkour by Dmitry Mozgin (m039). Original art licensed CC-BY 4.0: https://creativecommons.org/licenses/by/4.0/. Original assets retained unchanged. Code GPL-3.0. Source and portal modifications: https://github.com/michael-nguyen79/NoobParkour/tree/" +
      (process.env.GITHUB_SHA || "codex/r2-wave4") +
      "\n",
  );
}
function compile(root, args) {
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `Release compilation failed (${result.signal ?? result.status}).`,
    );
}
async function build() {
  releaseEnvironment();
  const root = fileURLToPath(new URL("../", import.meta.url));
  compile(root, [
    "node_modules/rollup/dist/bin/rollup",
    "--config",
    "rollup.config.dist.mjs",
  ]);
  await finalizeRelease(root);
}
if (import.meta.main) await build();
