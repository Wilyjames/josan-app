// ============================================================
//  PLANSPIEL-2 · D1 (décision COORD 18.12. 21:55) — LE CATALOGUE 1217 POUR LA VILLE (clé planspiel:katalog_1217_1218, AUS).
//  Un seul catalogue d'Abläufe pour la ville et le Steuerpult : les 700 Abläufe de docs/ablaeufe-1217/KATALOG.json, au format que
//  lit lesen/ablaeufe.js#ablaufModelle (ablaeufeKatalog1217.gen.json, généré par scripts/planspiel-1218/katalog1217-bauen.mjs,
//  --check), avec la table de passage 1216 → 1217 (même geste) ; un id 1216 sans geste commun = « ohne Gegenstück », jamais inventé.
//  Pour l'hôte (PLANSPIEL, host/quellenLeser.js:155) : `verteilungFuer(an, heute)` rend le catalogue 1217 si la clé est AN,
//  sinon l'objet reçu TEL QUEL (même référence : clé AUS = la ville d'aujourd'hui, à l'octet).
//  Pur : ni React, ni réseau, ni horloge.
// ============================================================
import { katalog1217Roh, KATALOG_D1_QUELLEN } from "./katalogD1Schalter1222.js";   // fix:planspiel_katalog_d1_1222 (AUS) : AUS → le fichier d'hier, à l'octet
import K1216 from "./ablaeufeV2_1216.gen.json";
import { katalogText, schirmDeutschAn } from "./schirmDe1221.js";   // fix:planspiel_schirm_deutsch_1221 : AUS → les « schirm » d'hier, à l'octet

export const KATALOG_1217_SCHALTER = "planspiel:katalog_1217_1218";
// fix:planspiel_schirm_deutsch_1221 : le fichier généré porte les « schirm » en allemand ; l'export reste l'objet d'hier
// (les 16 « schirm » en français, calculé une fois, toujours la même référence), comme avant la clé.
// fix:planspiel_katalog_d1_1222 (p14) : le catalogue brut vient de katalog1217Roh() — AUS : le fichier d'hier (700), AN : D1
// réassemblé (705). Les deux clés se combinent : la copie aux « schirm » d'hier est calculée une fois par fichier brut.
const FRANZ = new Map();
const franz = (roh) => { if (!FRANZ.has(roh)) FRANZ.set(roh, katalogText(roh, false)); return FRANZ.get(roh); };
export const KATALOG_1217 = franz(KATALOG_D1_QUELLEN.K1217_GESTERN);

/** Le catalogue que la ville lit : 1217 si la clé est AN, sinon `heute` (le catalogue d'aujourd'hui, même référence). */
export function verteilungFuer(an, heute) {
  return an === true ? k1217Gelesen() : heute;
}

/** Clé schirm AN → le fichier brut (allemand) ; AUS → sa copie aux « schirm » d'hier. Les deux clés AUS → KATALOG_1217 (même référence). */
function k1217Gelesen() {
  const roh = katalog1217Roh();
  return schirmDeutschAn() ? roh : franz(roh);
}

/** Un id 1216 → { nach: id 1217 | null, gemeinsam?, von?, mehrdeutig?, grund? } ; id inconnu → null. */
export function passage1216(id) {
  const K1217 = katalog1217Roh();
  const p = K1217.passage && Object.prototype.hasOwnProperty.call(K1217.passage, id) ? K1217.passage[id] : null;
  return p ? { ...p } : null;
}

/** Un id d'Ablauf (1216 ou 1217) → l'id 1217 ; 1216 sans pendant → null ; inconnu → null. */
export function id1217(id) {
  const s = typeof id === "string" ? id : "";
  const K1217 = katalog1217Roh();
  if (K1217.ablaeufe.some((a) => a.id === s)) return s;
  const p = passage1216(s);
  return p ? p.nach : null;
}

/** Le catalogue 1217 enrichi pour les intérieurs : chaque pas reprend l'écran (schirm, chemin du code), le droit et le
 *  déclencheur du pas 1216 qui porte le MÊME geste (les liens profonds des intérieurs en dépendent) ; sans pendant : schirm null
 *  (le lien dit « nicht gelesen »). Le nom d'écran du 1217 reste dans `ecran`. Calculé une fois (déterministe). */
let ANGEREICHERT = null, ANGEREICHERT_VON = null;
export function katalog1217Angereichert() {
  const K1217 = k1217Gelesen();   // un objet par combinaison des deux clés (schirm, D1)
  if (ANGEREICHERT && ANGEREICHERT_VON === K1217) return ANGEREICHERT;
  ANGEREICHERT_VON = K1217;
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
  const K1217 = katalog1217Roh();   // fix:planspiel_katalog_d1_1222 : AUS → 700 (le libellé d'hier, à l'octet), AN → 705
  return {
    an, quelle: an ? `docs/ablaeufe-1217/KATALOG.json (${K1217.zahl}, Steuerpult)` : "lesen/ablaeufeV2_1216.gen.json (533)",
    ablaeufe: an ? K1217.zahl : null,
    passage: { ...K1217.zaehlung },
    ohneGegenstueck: [...K1217.ohneGegenstueck],
  };
}
