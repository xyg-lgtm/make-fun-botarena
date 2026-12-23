import { buildDossier } from "./vendor/makefun-game.ts";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

try {
  // Locate the repository relative to this script, regardless of the working directory.
  const repoRoot = path.dirname(fileURLToPath(import.meta.url));

  // Prepare the destination, including any missing parent directories.
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outputDir, { recursive: true });

  // Preserve both directory trees and overwrite files from previous runs.
  for (const folder of ["game", "screenshots"]) {
    fs.cpSync(path.join(repoRoot, folder), path.join(outputDir, folder), {
      recursive: true,
      force: true,
    });
  }

  // Build the dossier from the original repository using the submission limits.
  const dossier = buildDossier(repoRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });

  // Write the dossier bytes exactly as buildDossier produced them, then report the destination.
  fs.writeFileSync(path.join(outputDir, "dossier.json"), dossier);
  console.log(`Copied game and screenshots and wrote dossier.json to ${outputDir}`);
} catch (error) {
  // Report the failure and signal it to the calling process.
  console.error("BotArena export failed:", error);
  process.exitCode = 1;
}
