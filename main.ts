// Hand-in program: copy game/ and screenshots/ to the output directory and
// write dossier.json with the kit's buildDossier, byte for byte reproducible.

import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

for (const part of ['game', 'screenshots']) {
  const from = join(repoRoot, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ in repository`);
  const to = join(outputDir, part);
  rmSync(to, { recursive: true, force: true });
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to, { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Batik Night Market hand-in: game/ + screenshots/ copied, ` +
  `dossier.json written (${dossier.length} bytes) to ${outputDir}`);
