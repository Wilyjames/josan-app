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

export const KATALOG_1217_SCHALTER = "planspiel:katalog_1217_1218";
export const KATALOG_1217 = K1217;

/** Le catalogue que la ville lit : 1217 si la clé est AN, sinon `heute` (le catalogue d'aujourd'hui, même référence). */
export function verteilungFuer(an, heute) {
  return an === true ? K1217 : heute;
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
