// Hand-in program for the Black Friday deal finder entry (Node 22, standard
// library only). The site is the static app/ directory beside this file; this
// program copies app/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library, byte for byte the
// way the scorer builds it. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-frontend.ts";
import type { DossierCaps } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps for this bounty: the dossier text cap shapes the bytes,
// the rest refuse an entry the scorer would refuse anyway.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// Start from a clean output tree: the program runs twice and both runs must
// write the same bytes, so nothing from an earlier run may leak through.
mkdirSync(out, { recursive: true });
rmSync(join(out, "app"), { recursive: true, force: true });
rmSync(join(out, "screenshots"), { recursive: true, force: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  const appFiles = readdirSync(join(out, "app")).length;
  const shots = readdirSync(join(out, "screenshots")).length;
  console.log(`main.ts: handed in ${appFiles} app files and ${shots} screenshots; dossier.json written to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
