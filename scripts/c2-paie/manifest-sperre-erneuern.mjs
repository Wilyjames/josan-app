// C2 1219e (ordre COORD2 13:30Z) — renouvelle scripts/messung-schalter-manifest.gesperrt.json pour la règle LARGE (« lohn »
// n'importe où dans le chemin, + toute migration *lohn*) SANS OUVRIR UN SEUL FICHIER DE PAIE :
//   · sortie NON-paie = manifestBauen(…, { ohneSperre: true }) (la paie n'y est ni lue ni parcourue) ;
//   · part figée = manifeste committé (src/modules/zwillingRegler/messung/schalterManifest.json, non-paie) MOINS cette sortie :
//       schalterPlus       = schalter committé − clés non-paie ;
//       ohneFicheWeg       = empreintes sans fiche côté non-paie, mais AVEC fiche dans le manifeste committé (leur fiche est de la paie) ;
//       ohneFicheDazu      = empreintes sans fiche du manifeste committé que la sortie non-paie n'a pas : leur NOM est retrouvé par
//                            empreinte (sha1[0..10]) parmi les chaînes en forme de clé des fichiers NON-paie (ancien instantané d'abord) ;
//       idem Rückweg.
//   · paieNamen : NOMS seuls (readdir), jamais un texte.
// Preuve : à la fin, manifestBauen() (avec la part figée) doit rendre le manifeste committé À L'OCTET ; sinon rien n'est écrit.
// Usage : node --import ./scripts/paie-garde.wache.mjs scripts/c2-paie/manifest-sperre-erneuern.mjs [--schreiben]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { manifestBauen, paieNamen, PAIE_PFAD } from "../messung-schalter-manifest.mjs";

const WURZEL = process.cwd();
const ZIEL = "src/modules/zwillingRegler/messung/schalterManifest.json";
const GESPERRT = "scripts/messung-schalter-manifest.gesperrt.json";
const id = (k) => crypto.createHash("sha1").update(k).digest("hex").slice(0, 10);

const m = JSON.parse(fs.readFileSync(ZIEL, "utf8"));
const alt = JSON.parse(fs.readFileSync(GESPERRT, "utf8"));
const o = manifestBauen(WURZEL, { ohneSperre: true })._namen;

// noms candidats par empreinte : ancien instantané, puis chaînes en forme de clé des fichiers NON-paie (src, scripts, docs, migrations)
const kandidaten = new Map();
for (const d of [...alt.ohneFicheDazu, ...alt.ohneRueckwegDazu]) kandidaten.set(d.id, d.schluessel);
const FORM = /[a-z][a-z0-9_]*[:.][a-z0-9_.:]+/g;
const lauf = (d) => { let ein = []; try { ein = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
  for (const e of ein) { const p = path.join(d, e.name); if (PAIE_PFAD.test(p)) continue;
    if (e.isDirectory()) { if (e.name !== "node_modules" && !e.name.startsWith(".")) lauf(p); continue; }
    if (!/\.(js|jsx|mjs|sql|md|json)$/.test(e.name)) continue;
    for (const k of fs.readFileSync(p, "utf8").match(FORM) || []) { const h = id(k); if (!kandidaten.has(h)) kandidaten.set(h, k); } } };
const name = (h) => { if (!kandidaten.has(h) && !name.voll) { name.voll = true; for (const d of ["src", "scripts", "docs", "supabase/migrations"]) lauf(path.join(WURZEL, d)); } return kandidaten.get(h); };

function teil(nonPaieNamen, committedIds) {
  const nonIds = nonPaieNamen.map(id);
  const weg = nonIds.filter((h) => !committedIds.includes(h));
  const dazu = [];
  for (let i = 0; i < committedIds.length; i++) {
    const h = committedIds[i]; if (nonIds.includes(h)) continue;
    const s = name(h); if (!s) throw new Error(`empreinte ${h} : aucun nom de clé retrouvé parmi les fichiers non-paie — NON PROUVÉ, rien n'est écrit`);
    dazu.push({ id: h, nach: i ? committedIds[i - 1] : null, schluessel: s });
  }
  return { weg, dazu };
}
const f = teil(o.ohneFiche, m.ohneFiche), r = teil(o.ohneRueckweg, m.ohneRueckweg);
const neu = {
  warum: `${alt.warum} — C2 1219e : renouvelé pour la règle LARGE (« lohn » n'importe où dans le chemin, + toute migration *lohn*) par scripts/c2-paie/manifest-sperre-erneuern.mjs : manifeste committé moins sortie non-paie ; noms des clés figées retrouvés par empreinte dans les fichiers NON-paie ; aucun fichier de paie ouvert.`,
  paieNamen: paieNamen(WURZEL),
  schalterPlus: m.schalter - o.keys.length,
  ohneFicheWeg: f.weg, ohneFicheDazu: f.dazu, ohneRueckwegWeg: r.weg, ohneRueckwegDazu: r.dazu,
};
console.log(`paieNamen ${alt.paieNamen.length} → ${neu.paieNamen.length} ; schalterPlus ${alt.schalterPlus} → ${neu.schalterPlus} ; ohneFicheWeg ${alt.ohneFicheWeg.length} → ${f.weg.length} ; ohneFicheDazu ${alt.ohneFicheDazu.length} → ${f.dazu.length} ; Rückweg weg/dazu ${r.weg.length}/${r.dazu.length}`);
if (process.argv.includes("--schreiben")) {
  const vorher = fs.readFileSync(GESPERRT, "utf8");
  fs.writeFileSync(GESPERRT, JSON.stringify(neu, null, 1) + "\n");
  const ergebnis = `${JSON.stringify(manifestBauen(), null, 1)}\n`;
  if (ergebnis !== fs.readFileSync(ZIEL, "utf8")) { fs.writeFileSync(GESPERRT, vorher); throw new Error("manifeste ≠ manifeste committé : instantané NON écrit (restauré)"); }
  console.log("écrit ; manifestBauen() = manifeste committé à l'octet");
}
