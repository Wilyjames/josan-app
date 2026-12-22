// ============================================================
//  PLANSPIEL-2 · D1 (décision COORD 18.12. 21:55) — LE CATALOGUE 1217 POUR LA VILLE (clé planspiel:katalog_1217_1218, AUS).
//  Un seul catalogue d'Abläufe pour la ville et le Steuerpult : les 700 Abläufe de docs/ablaeufe-1217/KATALOG.json, au format que
//  lit lesen/ablaeufe.js#ablaufModelle (ablaeufeKatalog1217.gen.json, généré par scripts/planspiel-1218/katalog1217-bauen.mjs,
//  --check), avec la table de passage 1216 → 1217 (même geste) ; un id 1216 sans geste commun = « ohne Gegenstück », jamais inventé.
//  Pour l'hôte (PLANSPIEL, host/quellenLeser.js:155) : `verteilungFuer(an, heute)` rend le catalogue 1217 si la clé est AN,
//  sinon l'objet reçu TEL QUEL (même référence : clé AUS = la ville d'aujourd'hui, à l'octet).
//  Pur : ni React, ni réseau, ni horloge.
// ============================================================
import K1217 from "./ablaeufeKatalog1217.gen.json";
import K1216 from "./ablaeufeV2_1216.gen.json";
import { katalogText, schirmDeutschAn } from "./schirmDe1221.js";   // fix:planspiel_schirm_deutsch_1221 : AUS → les « schirm » d'hier, à l'octet

export const KATALOG_1217_SCHALTER = "planspiel:katalog_1217_1218";
// fix:planspiel_schirm_deutsch_1221 : le fichier généré porte les « schirm » en allemand ; l'export reste l'objet d'hier
// (les 16 « schirm » en français, calculé une fois, toujours la même référence), comme avant la clé.
const K1217_GESTERN = katalogText(K1217, false);
export const KATALOG_1217 = K1217_GESTERN;

/** Le catalogue que la ville lit : 1217 si la clé est AN, sinon `heute` (le catalogue d'aujourd'hui, même référence). */
export function verteilungFuer(an, heute) {
  return an === true ? k1217Gelesen() : heute;
}

/** Clé schirm AN → le fichier généré (allemand) ; AUS → KATALOG_1217, l'objet d'hier (même référence). */
function k1217Gelesen() {
  return schirmDeutschAn() ? K1217 : K1217_GESTERN;
}

/** Un id 1216 → { nach: id 1217 | null, gemeinsam?, von?, mehrdeutig?, grund? } ; id inconnu → null. */
export function passage1216(id) {
  const p = K1217.passage && Object.prototype.hasOwnProperty.call(K1217.passage, id) ? K1217.passage[id] : null;
  return p ? { ...p } : null;
}

/** Un id d'Ablauf (1216 ou 1217) → l'id 1217 ; 1216 sans pendant → null ; inconnu → null. */
export function id1217(id) {
  const s = typeof id === "string" ? id : "";
  if (K1217.ablaeufe.some((a) => a.id === s)) return s;
  const p = passage1216(s);
  return p ? p.nach : null;
}

/** Le catalogue 1217 enrichi pour les intérieurs : chaque pas reprend l'écran (schirm, chemin du code), le droit et le
 *  déclencheur du pas 1216 qui porte le MÊME geste (les liens profonds des intérieurs en dépendent) ; sans pendant : schirm null
 *  (le lien dit « nicht gelesen »). Le nom d'écran du 1217 reste dans `ecran`. Calculé une fois (déterministe). */
let ANGEREICHERT = null, ANGEREICHERT_AN = null;
export function katalog1217Angereichert() {
  const an = schirmDeutschAn();
  if (ANGEREICHERT && ANGEREICHERT_AN === an) return ANGEREICHERT;
  ANGEREICHERT_AN = an;
  const K1217 = k1217Gelesen();
  const g = new Map();
  for (const a of K1216.ablaeufe || []) for (const s of a.schritte || []) if (s.gesteId && !g.has(s.gesteId)) g.set(s.gesteId, s);
  ANGEREICHERT = { ...K1217, ablaeufe: K1217.ablaeufe.map((a) => ({ ...a, schritte: a.schritte.map((s) => {
    const alt = g.get(s.gesteId);
    return { ...s, ecran: s.schirm, schirm: alt ? alt.schirm || null : null, ...(alt && alt.recht ? { recht: alt.recht } : {}), ...(alt && alt.ausloeser ? { ausloeser: alt.ausloeser } : {}), ...(alt && Array.isArray(alt.auch) && alt.auch.length ? { auch: alt.auch } : {}) };
  }) })) };
  return ANGEREICHERT;
}

/** Contrat des lecteurs (garde H4 ④) : l'état du catalogue de la ville. */
export function lesenKatalog1217(quellen = {}, { profil = null, heute = null } = {}) {   // eslint-disable-line no-unused-vars
  const an = !!quellen && quellen.an === true;
  return {
    an, quelle: an ? "docs/ablaeufe-1217/KATALOG.json (700, Steuerpult)" : "lesen/ablaeufeV2_1216.gen.json (533)",
    ablaeufe: an ? K1217.zahl : null,
    passage: { ...K1217.zaehlung },
    ohneGegenstueck: [...K1217.ohneGegenstueck],
  };
}
