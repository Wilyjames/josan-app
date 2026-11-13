import { readFileSync } from "node:fs"; import { join } from "node:path";
const { DREHBUCH_DIR } = await import(process.cwd()+"/scripts/v10/lauf4/geste-schema.mjs");
const { erzeugeKontrollen, tagesDatei, QUELLE } = await import(process.cwd()+"/scripts/v10/lauf4/kontrollen.mjs");
const E = erzeugeKontrollen();
for (const [tag, g] of Object.entries(E.tage)) { const a = readFileSync(join(DREHBUCH_DIR, `${tag}.${QUELLE}.json`), "utf8").split("\n"), b = tagesDatei(tag, g).split("\n");
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { console.log(tag, i, "\n- " + (a[i]||"").slice(0,300) + "\n+ " + (b[i]||"").slice(0,300)); } }
