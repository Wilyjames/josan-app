// Tout changement de geste n'invalide pas la preuve du banc. Le banc JOUE `tor`, `akteur` et
// `eingabe` ; le juge LIT `erwartet`, `kontrollen`, `lesen`. Si seul ce que le juge lit a changé,
// la preuve reste valable et c'est l'attendu qui a bougé. Si ce que le banc JOUE a changé, la
// preuve a été produite pour un AUTRE geste et la ligne n'est pas jugeable avant un rejeu.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
const D = "docs/AUTOPILOT/VT2609/LAUF-4/";
const mien = JSON.parse(readFileSync(process.argv[2], "utf8"));
const lignes = [];
for (const [fam, b] of Object.entries(mien)) if (b && b.je) for (const r of b.je) lignes.push({ ...r, famille: fam });
const lire = (sha) => {
  const m = new Map();
  for (const p of execFileSync("git", ["ls-tree", "-r", "--name-only", sha, "--", `${D}drehbuch/`], { encoding: "utf8" }).split("\n").filter((x) => x.endsWith(".json"))) {
    let t; try { t = execFileSync("git", ["show", `${sha}:${p}`], { encoding: "utf8", maxBuffer: 1 << 28 }); } catch { continue; }
    for (const g of (JSON.parse(t).gesten || [])) if (g.id) m.set(g.id, g);
  }
  return m;
};
const A = lire("72fb3858a"), B = lire("ea7fb3f93");
const gespielt = (g) => JSON.stringify({ tor: g.tor, akteur: g.akteur, eingabe: g.eingabe });
const gelesen = (g) => JSON.stringify({ erwartet: g.erwartet, kontrollen: g.kontrollen, lesen: g.lesen });
const c = { spielTeilGeaendert: [], nurLeseTeil: [], unveraendert: [] };
for (const r of lignes) {
  const a = A.get(r.id), b = B.get(r.id);
  if (!a || !b) continue;
  if (gespielt(a) !== gespielt(b)) c.spielTeilGeaendert.push(r);
  else if (gelesen(a) !== gelesen(b)) c.nurLeseTeil.push(r);
  else c.unveraendert.push(r);
}
const par = (l, k) => l.reduce((o, r) => { const v = k === "corpus" ? (String(r.id).split("#")[1] || "(sans)") : r.famille; o[v] = (o[v] || 0) + 1; return o; }, {});
import { writeFileSync } from "node:fs";
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify({
  _: "La sixieme famille, mesuree : une ligne dont la PREUVE DE BANC a ete produite pour un AUTRE geste. Le banc a joue sur 72fb3858a, le juge est 638ef9096. Le banc JOUE tor, akteur et eingabe ; le juge LIT erwartet, kontrollen et lesen. Si ce que le banc joue a change, la ligne n'est pas jugeable avant un rejeu du banc, et son remede n'est dans aucune fenetre de conversion.",
  bancGespieltAuf: "72fb3858a", richterAuf: "638ef9096 (sauber: false)",
  nichtBeurteilbar: { n: c.spielTeilGeaendert.length, je: c.spielTeilGeaendert.map((r) => ({ id: r.id, tag: r.tag, tor: r.tor, famille: r.famille })) },
  nurAttenduGeaendert: { n: c.nurLeseTeil.length, je: c.nurLeseTeil.map((r) => ({ id: r.id, famille: r.famille })) },
  unveraendert: { n: c.unveraendert.length, je: c.unveraendert.map((r) => ({ id: r.id, famille: r.famille })) },
}, null, 1));
console.log("CE QUE LE BANC JOUE a changé  :", c.spielTeilGeaendert.length, "→ preuve produite pour un AUTRE geste, ligne non jugeable avant rejeu");
console.log("   par corpus :", JSON.stringify(par(c.spielTeilGeaendert, "corpus")), "\n   par famille:", JSON.stringify(par(c.spielTeilGeaendert, "fam")));
console.log("SEUL ce que le juge LIT a changé :", c.nurLeseTeil.length, "→ la preuve reste valable, c'est l'attendu qui a bougé");
console.log("   par famille:", JSON.stringify(par(c.nurLeseTeil, "fam")));
console.log("INCHANGÉ                         :", c.unveraendert.length);
console.log("   par famille:", JSON.stringify(par(c.unveraendert, "fam")));
