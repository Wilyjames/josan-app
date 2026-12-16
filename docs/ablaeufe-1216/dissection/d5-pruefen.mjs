// DISSECTION-5 — relit le code du périmètre avec les motifs de d5-muster.mjs.
//   node docs/ablaeufe-1216/dissection/d5-pruefen.mjs --liste   → les occurrences (JSON)
//   node docs/ablaeufe-1216/dissection/d5-pruefen.mjs           → vérifie que chacune figure dans D5.json (code de sortie)
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PERIMETER, MUSTER, istKommentar, ausgeschlossen } from "./d5-muster.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");

export function treffer() {
  const files = execSync(`git ls-files ${PERIMETER.join(" ")}`, { cwd: WURZEL, encoding: "utf8" }).split("\n").filter((f) => f && !ausgeschlossen(f));
  const out = [];
  for (const f of files) {
    const z = fs.readFileSync(path.join(WURZEL, f), "utf8").split("\n");
    z.forEach((l, i) => {
      if (istKommentar(l)) return;
      const m = MUSTER.find((x) => x.re.test(l));
      if (m) out.push({ wo: `${f}:${i + 1}`, muster: m.id, t: l.trim().slice(0, 160) });
    });
  }
  return out;
}

export function d5Lesen() { return JSON.parse(fs.readFileSync(path.join(HIER, "D5.json"), "utf8")); }

export function fehlende(d5 = d5Lesen(), t = treffer()) {
  const gedeckt = new Set([...d5.gestes.flatMap((g) => g.wo || []), ...d5.techniques.flatMap((x) => x.wo || [])]);
  return t.filter((h) => !gedeckt.has(h.wo));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  if (process.argv.includes("--liste")) { process.stdout.write(JSON.stringify(treffer())); process.exit(0); }
  const f = fehlende();
  for (const h of f) console.log("NON COUVERT", h.wo, h.t);
  console.log(f.length ? `ROUGE : ${f.length} occurrence(s) hors D5.json` : "VERT : toutes les occurrences sont dans D5.json");
  process.exit(f.length ? 1 : 0);
}
