// ============================================================
//  PUPITRE · lesenPur.js (fenêtre P, LOT D-2, 18.12.2026) — la LECTURE PURE du Stopp par Bereich, pour les autres
//  écrans (V2-TERRAIN : crise, écran 16 h 40, Belastungsprobe). Aucune écriture, aucun appel réseau, aucun import :
//  l'appelant passe la réponse qu'il a déjà lue de `zwilling_bereich_stopp_lesen` (migration 20261218450000, pose l) —
//  { an, gestoppt: { <domaene>: { seit, grund } }, darf }. Le motif (`grund`) est un texte de la Geschäftsführung : il
//  n'est JAMAIS rendu ici. Réponse absente ou illisible → `gelesen: false` (« nicht gelesen »), jamais « läuft ».
//  Lohn n'est jamais stoppé (règle maison) : `bereichGestoppt(…, "lohn")` vaut toujours false.
// ============================================================
/** Les codes EXACTS de la table zwilling_bereich_stopp (check de la migration 20261218450000) ; « lohn » n'y est pas. */
export const STOPP_DOMAENEN = Object.freeze(["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation"]);

const obj = (x) => x && typeof x === "object" && !Array.isArray(x);

/** → { gelesen, an, gestoppt: string[] (triés), seit: { <domaene>: iso } } — figé. */
export function stoppStand(antwort) {
  if (!obj(antwort) || typeof antwort.an !== "boolean") return Object.freeze({ gelesen: false, an: false, gestoppt: Object.freeze([]), seit: Object.freeze({}) });
  const g = obj(antwort.gestoppt) ? antwort.gestoppt : {};
  const ids = antwort.an ? Object.keys(g).filter((d) => d !== "lohn" && STOPP_DOMAENEN.includes(d)).sort() : [];
  const seit = Object.fromEntries(ids.map((d) => [d, obj(g[d]) && typeof g[d].seit === "string" ? g[d].seit : null]));
  return Object.freeze({ gelesen: true, an: antwort.an, gestoppt: Object.freeze(ids), seit: Object.freeze(seit) });
}

/** Le Bereich est-il stoppé ? `null` si l'état n'est pas lu (l'écran dit alors « nicht gelesen »). */
export function bereichGestoppt(stand, domaene) {
  if (!stand || !stand.gelesen) return null;
  if (domaene === "lohn") return false;
  return stand.gestoppt.includes(domaene);
}

/** Le mot à afficher (allemand) : « gestoppt », « läuft » ou « nicht gelesen ». */
export function stoppWort(stand, domaene) {
  const g = bereichGestoppt(stand, domaene);
  return g == null ? "nicht gelesen" : g ? "gestoppt" : "läuft";
}
