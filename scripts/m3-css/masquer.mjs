// =============================================================================
//  M3.audit-admin · 12.11.2026 — MASQUAGE avant commit (règle permanente : aucun nom
//  de personne, aucune donnée de paie dans le dépôt). Sélecteurs et mesures chiffrées
//  restent intacts ; seuls les TEXTES relevés par la sonde sont remplacés par « [masqué] ».
//   · écrans de paie (lohn, lohnauto, lohnmonat, loehne, + leurs onglets et modales) :
//     TOUT texte entre guillemets « … » de chaque mesure est masqué, sans exception.
//   · partout ailleurs : noms de personnes du monde de démonstration, « Hr./Fr. <nom> »,
//     téléphones, adresses e-mail, IBAN, et le nom de fichier d'un document nominatif.
//  node masquer.mjs <fichier.json>
// =============================================================================
import fs from "node:fs";
import { nomsDe, motifDe } from "./noms.mjs";

const [f, racine = process.cwd()] = process.argv.slice(2);
if (!f) { console.error("usage : masquer.mjs <fichier.json> [racine du worktree d'audit]"); process.exit(2); }
const doc = JSON.parse(fs.readFileSync(f, "utf8"));

const PAIE = /^(lohn|lohnauto|lohnmonat|loehne)(›|⧉|$)/;         // écran de paie, ses onglets (›) et ses modales (⧉)
// Les noms sont RELUS dans les sources mesurées (noms.mjs), jamais écrits à la main : ma liste
// manquait deux collègues de plus, que seule la relecture des sources attrape.
const PERSONNES = nomsDe(racine);
const MOTIFS_NOMS = PERSONNES.map(motifDe);   // sous-chaîne, casse ignorée, formes collées
const CIVILITE = /\b(?:Hr\.|Fr\.|Herr|Frau)\s+[A-ZÄÖÜ][a-zäöüß]+/g;
const TEL = /(?<![\d.])\b0\d{2,4}[\s/-]?\d{3,10}\b/g;
const MAIL = /\b[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}\b/g;
const IBAN = /\b[A-Z]{2}\d{2}[\sA-Z0-9]{10,32}\b/g;
const GUILLEMETS = /«\s[^»]*\s»/g;                          // « … » posé par audit-json.mjs

let nPaie = 0, nNom = 0, nEntier = 0;
// 12.11 (décision M3.chef-css, point 1 ; mesuré par M3.audit-dispo : 66 moignons sur 8 430 défauts)
// MASQUER EN PLACE FABRIQUE DES MOIGNONS. Un nom COLLÉ à un suffixe — « Mitarbeiter<Prénom><Nom>3 » —
// devient « Mitarbeiter[masqué]3 » : le nom a bien disparu, mais ce qui reste se LIT COMME UNE MESURE
// et ment. Aucune porte ne le rattrapera jamais, quelle que soit sa liste : le moignon est le résidu
// d'un masquage RÉUSSI, pas d'un masquage raté. D'où la règle : dans un texte PEINT (entre « »), dès
// qu'une forme de nom ou un contact apparaît, le texte part EN ENTIER. Hors des « » on masque en
// place : c'est de la structure, et la couper la rendrait illisible.
const aUnNom = (s) => {
  if (CIVILITE.test(s)) { CIVILITE.lastIndex = 0; return true; }
  for (const re of [MAIL, IBAN, TEL]) { re.lastIndex = 0; if (re.test(s)) return true; }
  for (const m of MOTIFS_NOMS) { m.lastIndex = 0; if (m.test(s)) return true; }
  return false;
};
const enPlace = (s) => {
  let r = String(s);
  const avant = r;
  // la civilité D'ABORD : sinon « Hr. <nom> » perd le nom et garde un « Hr. » orphelin
  r = r.replace(CIVILITE, "[masqué]").replace(MAIL, "[masqué]").replace(IBAN, "[masqué]").replace(TEL, "[masqué]");
  for (const m of MOTIFS_NOMS) r = r.replace(m, "[masqué]");
  r = r.replace(/\[masqué\](?:[\s-]*\[masqué\])+/g, "[masqué]");
  if (r !== avant) nNom++;
  return r;
};
// le texte peint part en entier ; le reste est masqué en place
const horsPaie = (s) => String(s).split(/(«[^»]*»)/).map((p) => {
  if (!p.startsWith("«")) return enPlace(p);
  if (!aUnNom(p)) return p;
  nEntier++; nNom++; return "« [masqué] »";
}).join("");
const paie = (s) => { const r = String(s).replace(GUILLEMETS, "« [masqué] »"); if (r !== String(s)) nPaie++; return r; };

for (const c of doc.cases || []) {
  const estPaie = PAIE.test(c.ecran);
  for (const d of c.defauts || []) {
    for (const k of ["mesure", "selecteur"]) {
      if (typeof d[k] !== "string") continue;
      d[k] = estPaie && k === "mesure" ? horsPaie(paie(d[k])) : horsPaie(d[k]);
    }
  }
  if (typeof c.erreur === "string") c.erreur = horsPaie(c.erreur);
}
// les noms d'écran eux-mêmes (un onglet peut porter un nom : « stamm›<nom d'une personne> »)
const renomme = new Map();
for (const c of doc.cases || []) { const n = horsPaie(c.ecran); if (n !== c.ecran) { renomme.set(c.ecran, n); c.ecran = n; } }
if (doc.matrice) doc.matrice.ecrans = (doc.matrice.ecrans || []).map((e) => renomme.get(e) || e);

fs.writeFileSync(f, JSON.stringify(doc, null, 1) + "\n");
console.log(`masquage : ${nPaie} mesures de paie, ${nNom} textes avec un nom/contact (dont ${nEntier} textes peints remplacés EN ENTIER, donc 0 moignon) ; écrans renommés : ${renomme.size} ; ${PERSONNES.length} noms relus dans ${racine}/src/lib`);
