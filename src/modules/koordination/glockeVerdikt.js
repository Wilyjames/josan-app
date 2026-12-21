// AUDIT A1 (30.11.2026) — LA CLOCHE TOMBÉE SE DIT.
// Les portes de la Koordination (todoSpeichern, todoStatus, todoOrganisation…)
// écrivent la tâche PUIS sonnent l'Abteilung, best-effort : un échec de la
// cloche ne défait jamais l'écriture. Mais il ne doit plus se taire — l'écran
// disait « ✓ Aufgabe zugewiesen » alors que personne n'avait été prévenu.
// Le verdict voyage avec la pièce rendue, en propriété NON énumérable : il
// n'entre ni dans un `{ ...t }`, ni dans un JSON, donc jamais dans le magasin
// si un appelant réécrit la tâche qu'on lui a rendue.

/** Un témoin par geste : `melde(payload, glocke)` le baisse quand l'envoi tombe. */
export const neueGlocke = () => ({ ok: true });

/** La pièce rendue, marquée `glockeFehler: true` si une cloche du geste est tombée. */
export function mitGlockeFehler(stueck, glocke) {
  if (!glocke || glocke.ok !== false || !stueck || typeof stueck !== "object") return stueck;
  const kopie = Array.isArray(stueck) ? [...stueck] : { ...stueck };
  Object.defineProperty(kopie, "glockeFehler", { value: true, enumerable: false });
  return kopie;
}

/** Le mot de l'écran, sur le modèle de planSenden.js (« … nicht zugestellt »). */
export const GLOCKE_FEHLER_TEXT = "Aufgabe gespeichert — Benachrichtigung nicht zugestellt";

/** Le toast d'un geste réussi : la confirmation habituelle, ou l'avertissement quand la cloche est tombée. */
export function glockeToast(toast, r, okText, tt = (s) => s) {
  if (!toast) return;
  if (r && r.glockeFehler) toast(tt(GLOCKE_FEHLER_TEXT), "warn");
  else toast(okText);
}
