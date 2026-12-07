// main.ts — hand in "Wren and the Tide-Lamp" (best-point-and-click-game-v3).
// Copies game/ and screenshots/ from this repository into the output directory and
// writes dossier.json with buildDossier from vendor/makefun-game.ts.
//
// The grader runs this as user 65534 with a read-only repo and an /output mount
// owned by root (mode 0777). So this program NEVER touches the output directory
// itself: no mkdir, no chmod, no rm on it. It only creates entries INSIDE it —
// directories it creates at 0755, files it writes at 0644 — which the mount's
// permissions allow. All paths resolve from this file's own location, never from
// the working directory.

import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

/** Copy a directory tree into the output dir, creating only entries inside it. */
function copyTree(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  chmodSync(destDir, 0o755);
  for (const name of readdirSync(srcDir).sort()) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const st = lstatSync(src);
    if (st.isDirectory()) {
      copyTree(src, dest);
    } else if (st.isFile()) {
      copyFileSync(src, dest);
      chmodSync(dest, 0o644);
    }
    // Anything else (symlink, socket, ...) is skipped: game/ must be plain files.
  }
}

function main() {
  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameSrc) || !lstatSync(gameSrc).isDirectory()) {
    throw new Error('game/ directory not found in repository: ' + gameSrc);
  }
  if (!existsSync(shotsSrc) || !lstatSync(shotsSrc).isDirectory()) {
    throw new Error('screenshots/ directory not found in repository: ' + shotsSrc);
  }
  // Only entries INSIDE the output dir are ever created or chmodded.
  copyTree(gameSrc, join(OUTPUT_DIR, 'game'));
  copyTree(shotsSrc, join(OUTPUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUTPUT_DIR, CAPS);
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
}

main();
