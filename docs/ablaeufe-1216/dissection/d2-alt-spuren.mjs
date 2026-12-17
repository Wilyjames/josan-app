// B1 (17.12) · pour chaque ancien Ablauf « veraltet » de d2-alt-zuordnung.json, écrit `spuren` : la liste exacte des
// fichiers de src/ et supabase/ (hors tests) qui portent encore l'id — c'est la liste d'effacement (B3/B4 ⑦).
// Idempotent. Usage : node docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
export const spurenVon = (id) => {
  let out = "";
  try { out = execFileSync("git", ["grep", "-l", "-w", id, "--", "src", "supabase"], { cwd: RACINE, encoding: "utf8" }); } catch { out = ""; }
  return out.split("\n").filter(Boolean).filter((f) => !/__tests__|\.test\.|\/tests?\//.test(f)).sort();
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const P = path.join(HIER, "d2-alt-zuordnung.json");
  const Z = JSON.parse(readFileSync(P, "utf8"));
  for (const v of Z.verdikte) if (v.verdikt === "veraltet") v.spuren = spurenVon(v.id);
  writeFileSync(P, JSON.stringify(Z, null, 1) + "\n");
  console.log(Z.verdikte.filter((v) => v.spuren).map((v) => `${v.id} ${v.spuren.length}`).join(" · "));
}
