// ============================================================
//  29.10.2026 · KOLLISIONS-SPUR (K3-KOLLISION-SPUR ; Koordinator #20
//  6491754570, Vorschlag #36 6491728180 §5) — LA COLLISION QUE LE SERVEUR
//  NE VOIT PAS. Un CAS qui touche 0 ligne ne déclenche aucun trigger, une RPC
//  qui répond `{ok:false, grund:'kollision'}` n'écrit rien : la reprise de
//  `mitWiederholung` (storage.js) efface la trace. Ce module en garde le
//  COMPTE, rien d'autre :
//   · `kollisionMerken(key)` retient le NOM de la clé en mémoire (un Set) ;
//   · au plus UN envoi par minute, au plus 20 clés par envoi
//     (`window.storage.kollisionZaehlen` → rpc kollision_zaehlen) ; la
//     FALTUNG (ids, semaines) se fait au serveur, jamais de valeur envoyée ;
//   · Schalter `app_config.kollision_spur` (lu par data/backendFlag.js avec
//     `read_from`), ÉTEINT par défaut : éteint, rien n'est retenu, rien ne part ;
//   · fire-and-forget : toute erreur est avalée ici, aucune écriture n'attend
//     ni ne tombe à cause de la spur.
//  Banc : __tests__/kollision/spur-client.test.js, spur-pglite.test.js
// ============================================================
export const SPUR_TAKT_MS = 60 * 1000;
export const SPUR_MAX_JE_AUFRUF = 20;
const SPUR_MAX_OFFEN = 200;   // borne mémoire : au-delà, les clés neuves attendent le prochain envoi

let an = false;
const offen = new Set();
let zeitgeber = null;

/** Le Schalter tel que backendFlag.js le lit (`app_config.kollision_spur`). Éteint : la mémoire est vidée. */
export function kollisionSpurSetzen(wert) {
  an = wert === "an";
  if (!an) { offen.clear(); if (zeitgeber) { clearTimeout(zeitgeber); zeitgeber = null; } }
}
export const kollisionSpurAn = () => an;

export function kollisionMerken(key) {
  try {
    if (!an || typeof key !== "string" || !key) return;
    if (offen.size < SPUR_MAX_OFFEN) offen.add(key);
    if (!zeitgeber) zeitgeber = setTimeout(kollisionSpurSenden, SPUR_TAKT_MS);
  } catch { /* la spur ne gêne jamais une écriture */ }
}

/** Envoie le lot en attente (appelé par le minuteur ; exporté pour le banc). */
export function kollisionSpurSenden() {
  zeitgeber = null;
  try {
    if (!an || !offen.size) { offen.clear(); return; }
    const s = typeof window !== "undefined" && window.storage;
    if (!s || typeof s.kollisionZaehlen !== "function") { offen.clear(); return; }
    const los = [...offen].slice(0, SPUR_MAX_JE_AUFRUF);
    for (const k of los) offen.delete(k);
    if (offen.size) zeitgeber = setTimeout(kollisionSpurSenden, SPUR_TAKT_MS);
    Promise.resolve().then(() => s.kollisionZaehlen(los)).catch(() => { /* fire-and-forget */ });
  } catch { /* idem */ }
}

/** Pour les bancs uniquement. */
export function kollisionSpurZuruecksetzen() {
  an = false; offen.clear();
  if (zeitgeber) { clearTimeout(zeitgeber); zeitgeber = null; }
}
export const kollisionSpurOffen = () => [...offen];
