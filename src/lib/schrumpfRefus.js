// ============================================================
//  EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LE REFUS DE LA SCHRUMPF-WACHE.
//
//  Le serveur (Notbremse 20261030250000, trg_19) refuse toute écriture de
//  `state:dokumente` qui RETIRERAIT des fiches, sauf la geste nommée
//  `dokumente_entfernen` (20261030250100). Le refus : SQLSTATE P0001, message
//  « dokumente_schrumpfen_verboten … ».
//
//  Ce que le client en fait (storage.js) : il NE réécrit PAS. La liste qu'il
//  tenait était partielle ou périmée — la réécrire, même plus tard depuis la
//  file, retirerait les mêmes fiches. La saisie sort de la file, la version
//  est oubliée (n°428 : aucune écriture avant relecture) et les lecteurs de
//  la clé relisent le serveur (`schrumpfRefusMelden`).
//
//  SANS IMPORT STATIQUE : storage.js l'importe, et ce module ne doit pas le
//  réimporter (leçon n°98, ordre d'évaluation des chunks). Le client des
//  requêtes n'arrive qu'à l'appel, par import dynamique.
// ============================================================

export const SCHRUMPF_MARKE = "dokumente_schrumpfen_verboten";
export const SCHRUMPF_SCHLUESSEL = /^(demo:)?state:dokumente$/;

/** Le refus de la Notbremse (P0001 est le code générique de RAISE : c'est la MARQUE du message qui le nomme). */
export const istSchrumpfRefus = (e) => !!e && String((e && e.message) || "").includes(SCHRUMPF_MARKE);

const HOERER = new Set();
/** Banc / écran : être prévenu d'un refus (rend la fonction de retrait). */
export function aufSchrumpfRefus(f) { HOERER.add(f); return () => HOERER.delete(f); }

/** NEU LADEN : les requêtes qui lisent la clé repartent du serveur. Jamais de réécriture. */
export function schrumpfRefusMelden(key, { invalidieren = standardInvalidieren } = {}) {
  console.warn("[storage] Dokumente-Schutz: Schreiben abgelehnt (würde Dokumente entfernen) — neu laden, nicht erneut senden:", key);
  for (const f of [...HOERER]) { try { f(key); } catch { /* un écouteur ne bloque pas les autres */ } }
  try { return Promise.resolve(invalidieren(key)).catch(() => undefined); } catch { return Promise.resolve(); }
}

async function standardInvalidieren(key) {
  const [{ queryClient }, { ECHTZEIT_KARTE }] = await Promise.all([import("../data/queryClient.js"), import("./echtzeitKarte.js")]);
  const wurzeln = ECHTZEIT_KARTE[String(key || "").replace(/^demo:/, "")] || [];
  if (!wurzeln.length) return queryClient.invalidateQueries();
  for (const qk of wurzeln) queryClient.invalidateQueries({ queryKey: qk });
}

/** Les ids de `alt` qui manquent à `neu` (fiches sans id ignorées : le serveur les compte, la geste ne peut pas les nommer). */
export function fehlendeIds(alt, neu) {
  const bleibt = new Set((Array.isArray(neu) ? neu : []).map((d) => d && d.id).filter(Boolean));
  return [...new Set((Array.isArray(alt) ? alt : []).map((d) => d && d.id).filter((id) => id && !bleibt.has(id)))];
}
