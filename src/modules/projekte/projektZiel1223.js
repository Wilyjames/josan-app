// ============================================================
//  23.12.2026 — UNE CLOCHE DE PROJET OUVRE SON PROJET. « Nachtrag eingereicht: N-001 » menait à la liste de tous les
//  projets : il fallait chercher lequel. App.jsx (oeffneZiel) dépose `ziel.projektId` ici, ProjekteBereich le prend
//  et ouvre la fiche. Mémoire de page seulement ; les droits restent ceux de l'écran.
//  Les cloches LV (« lv-alarm:<projet>:… », « lv-verbrauch:<projet>:… ») portent leur projet dans leur id : il est lu
//  au clic, la cloche elle-même ne change pas (sinon toutes les alarmes ouvertes sonneraient une fois de plus).
// ============================================================
let offen = "";
const hoerer = new Set();

/** Le projet d'une cloche : `ziel.projektId`, sinon celui de l'id LV ; "" si aucun. */
export function projektDerGlocke(n) {
  const z = (n && n.ziel) || {};
  if (typeof z.projektId === "string" && z.projektId) return z.projektId;
  const m = /^lv-(?:alarm|verbrauch):([^:]+):/.exec(String((n && n.id) || ""));
  return m ? m[1] : "";
}
/** Dépose le projet visé ; l'écran déjà ouvert le reçoit tout de suite. */
export function projektZielMerken(id) {
  if (typeof id !== "string" || !id) return false;
  offen = id;
  for (const f of [...hoerer]) { try { f(projektZielNehmen()); } catch { /* un lecteur tombé n'arrête pas l'autre */ } }
  return true;
}
export function projektZielNehmen() { const x = offen; offen = ""; return x; }
/** Écoute ; ce qui a été déposé avant le montage arrive aussitôt. Rend le désabonnement. */
export function projektZielHoeren(f) {
  hoerer.add(f);
  const x = projektZielNehmen(); if (x) f(x);
  return () => hoerer.delete(f);
}

/** Une cloche du cycle Nachtrag : son projet dans la cible ; « 2. Einreichung » dès la deuxième. Un Nachtrag repris puis
 *  renvoyé portait le même texte sous le même id : le serveur garde une cloche retirée muette si rien n'a changé
 *  (glocke:keine_auferstehung_1064), et la Geschäftsführung n'apprenait jamais le renvoi. */
export function nachtragGlocke1223(g, n) {
  const mal = g.typ === "nachtrag_eingereicht" ? ((n && n.verlauf) || []).filter((v) => v && v.nach === "eingereicht").length : 0;
  return { ...g, ...(mal > 1 ? { text: `${g.text} · ${mal}. Einreichung` } : {}), ...(n && n.projektId ? { ziel: { ...g.ziel, projektId: n.projektId } } : {}) };
}
