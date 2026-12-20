// ============================================================
//  V2 · KERN · beziehungWort.js (C3, 20.12.2026) — UN SEUL VOCABULAIRE de la relation (concept 5.3, l. 338 :
//  « Une relation peut être obligatoire, alternative, facultative ou provisoire »).
//  Le mot unique est celui du concept et du dossier (dossier/beziehung.js BINDUNGEN) :
//    pflicht · alternativ · fakultativ · provisorisch.
//  zeit/vertraege.js (RELATION_ARTEN) écrit encore pflicht · alternative · optional · vorlaeufig : cette table les rapporte
//  un à un au mot unique. Les valeurs déjà écrites ne changent PAS : la table n'est lue que pour COMPRENDRE un mot.
//  PUR : aucun import, aucune clé (la porte `dossier/beziehungWortTor.js` lit la clé).
// ============================================================
export const WORT = Object.freeze(["pflicht", "alternativ", "fakultativ", "provisorisch"]);
/** Les mots de zeit/vertraege.js, rapportés au mot unique. */
export const AUS_ZEIT = Object.freeze({ pflicht: "pflicht", alternative: "alternativ", optional: "fakultativ", vorlaeufig: "provisorisch" });
/** Le mot unique, rapporté aux mots de zeit/vertraege.js (sens inverse). */
export const NACH_ZEIT = Object.freeze({ pflicht: "pflicht", alternativ: "alternative", fakultativ: "optional", provisorisch: "vorlaeufig" });

const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** Le mot unique d'un mot de l'un ou l'autre vocabulaire ; mot inconnu (ou non texte) → null, jamais deviné. */
export function einheitlich(wort) {
  if (typeof wort !== "string") return null;
  const w = wort.trim();
  if (WORT.includes(w)) return w;
  return hat(AUS_ZEIT, w) ? AUS_ZEIT[w] : null;
}
export const istWort = (wort) => einheitlich(wort) !== null;
