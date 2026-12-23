// ============================================================
//  MA-TELEFON · 23.12.2026 — SANS RÉSEAU, PERSONNE N'A ÉTÉ « PLUS RAPIDE ».
//  Vu sur l'app montée (Mitarbeiter, réseau coupé, message à la Disposition) : « Ein anderes Gerät war schneller —
//  deine Änderung wurde NICHT gespeichert », en rouge, alors que le message était gardé et repartirait. Une clé lue en part
//  dont la dernière lecture est tombée rendait une COLLISION sans rien demander au serveur. On redemande d'abord : si c'est
//  encore le réseau qui manque, c'est une panne de réseau (la saisie attend, storage.js), pas une collision.
//  Le serveur répond : comme avant. Banc : src/lib/__tests__/ma-telefon-netz-ist-keine-kollision-1223-pglite.test.js
// ============================================================
export async function netzOderWeiter(lesen) {
  const ohne = typeof navigator !== "undefined" && navigator.onLine === false;
  if (ohne) throw new TypeError("Failed to fetch");
  try { await lesen(); } catch (e) { if (/failed to fetch|networkerror|load failed|fetch failed|network request failed/i.test(String((e && e.message) || e)) && !(e && Number(e.status) >= 400)) throw e; }
}
