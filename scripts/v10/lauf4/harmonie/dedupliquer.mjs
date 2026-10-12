// Les sorties de la phase H se cumulent par paquets (appendFileSync). Un même
// écran mesuré deux fois — un essai de calibrage, puis le paquet complet —
// laisserait deux lignes qui se contredisent. On garde la DERNIÈRE pour chaque
// (vue, profil, largeur, volet) : la plus récente est celle du paquet abouti.
//
//   node scripts/v10/lauf4/harmonie/dedupliquer.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const DOSSIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4");

const cleMesure = (l) => [l.vue, l.profil, l.largeur, l.volet || ""].join("|");
// La clé d'un défaut doit porter TOUT ce qui le distingue. Une première version
// ne regardait que (vue, profil, largeur, volet, art, detail) : les 42 constats
// sur les écrans P5, qui n'ont ni vue ni largeur, tombaient tous sur la même
// clé et 41 étaient effacés. Un identifiant propre au constat passe donc avant.
const cleDefaut = (l) =>
  l.schirm_p5
    ? ["p5", l.art, l.schirm_p5].join("|")
    : [l.vue, l.profil, l.largeur, l.volet || "", l.art, JSON.stringify(l.detail || {})].join("|");

for (const [nom, cle] of [["SCHIRM-HARMONIE.jsonl", cleMesure], ["BEFUNDE-M3-HARMONIE.jsonl", cleDefaut]]) {
  const f = join(DOSSIER, nom);
  if (!existsSync(f)) { console.log(`${nom} : absent`); continue; }
  const brut = readFileSync(f, "utf8").split("\n").filter((s) => s.trim());
  const vu = new Map();
  let fautes = 0;
  for (const s of brut) {
    try { const l = JSON.parse(s); vu.set(cle(l), l); } catch { fautes += 1; }
  }
  const sortie = [...vu.values()];
  writeFileSync(f, sortie.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
  console.log(`${nom} : ${brut.length} lignes → ${sortie.length} (${brut.length - sortie.length} doublons retirés${fautes ? `, ${fautes} illisibles` : ""})`);
}
