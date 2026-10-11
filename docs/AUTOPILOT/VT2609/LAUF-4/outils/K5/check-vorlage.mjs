import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
const [REPO, VDIR] = process.argv.slice(2);
const { liesDrehbuch } = await import(join(REPO, "scripts/v10/lauf4/geste-schema.mjs"));
const TMP = join(VDIR, "_schema"); rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP);
for (const f of readdirSync(VDIR).filter((n) => n.endsWith(".vorlage.json"))) {
  const v = JSON.parse(readFileSync(join(VDIR, f), "utf8"));
  writeFileSync(join(TMP, `${v.tag}.v3.json`), JSON.stringify({ tag: v.tag, quelle: "v3", gesten: v.gesten }));
}
const { gesten, fehler } = liesDrehbuch(TMP);
console.log(gesten.length, "gestes,", fehler.length, "fautes"); for (const x of fehler.slice(0, 30)) console.log(x);
