// ============================================================
//  REV-LN 1111 · P062-4 (parcours 062, part de l'écran LN) — UNE DÉCISION
//  LN EN COURS SE VOIT.
//
//  Mesuré hors ligne : « ✓ Akzeptieren » ou « ↩ Entscheidung zurücknehmen »
//  restaient 23 à 36 s sans un signe, bouton actif (les lectures rejouées
//  de src/supabase.js — hors de ce domaine, décrites au rapport). L'écran,
//  lui, doit dire « läuft » et ne pas relancer le geste.
//
//  `entscheidungMitLauf` : un seul geste par carte à la fois ; hors ligne,
//  il le dit d'abord (« wird gesendet, sobald Netz da ist ») ; la marque
//  « läuft » tombe dans tous les cas (succès, refus, exception).
// ============================================================
export const LN_OFFLINE_HINWEIS = "Kein Netz — die Entscheidung wird gesendet, sobald wieder Netz da ist";

export function istOffline(nav = typeof navigator === "undefined" ? null : navigator) {
  return !!nav && nav.onLine === false;
}

/** @returns la valeur de `fn`, ou `undefined` si un geste court déjà sur `key`. */
export async function entscheidungMitLauf({ key, laeuft, setLaeuft, fn, toast = null, offline = istOffline(), tt = (s) => s }) {
  if (laeuft && laeuft.current === key) return undefined;
  if (laeuft) laeuft.current = key;
  setLaeuft && setLaeuft(key);
  if (offline && toast) toast(tt(LN_OFFLINE_HINWEIS), "warn");
  try { return await fn(); }
  finally {
    if (laeuft && laeuft.current === key) laeuft.current = null;
    setLaeuft && setLaeuft((x) => (x === key ? null : x));
  }
}
