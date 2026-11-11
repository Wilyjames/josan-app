// ============================================================
//  06.11.2026 · notif-bout-en-bout A5 (Audit C.aud-notif) — DIE GLOCKE,
//  DIE OHNE NETZ GESCHICKT WURDE, GEHT NICHT MEHR VERLOREN.
//  Vorher : scheiterte glocke_senden am Netz (Funkloch, Tunnel, Server
//  503), blieb nur ein console.warn ; die Absage des Mannes kam bei der
//  Einsatzleitung nie an. Jetzt merkt sich das Gerät das GENAUE Lot, für
//  SEIN Konto, und spielt es nach, sobald das Netz zurück ist (glocke_senden
//  ist über quelle_id idempotent : ein zweites Mal schreibt nichts doppelt).
//  Eine ABWEISUNG des Servers (SQL-Code, Recht, Adresse) wird nie
//  wiederholt. Nach 24 h ist eine Glocke überholt : sie wird verworfen.
// ============================================================
export const WS_KEY = "josan.glocke.warteschlange";
export const WS_MAX = 200;
export const WS_FRIST_MS = 24 * 3600 * 1000;

const lesen = () => {
  try {
    const roh = window.localStorage.getItem(WS_KEY);
    const l = roh ? JSON.parse(roh) : [];
    return Array.isArray(l) ? l.filter((e) => e && e.uid && Array.isArray(e.liste)) : [];
  } catch { return []; }
};
const schreiben = (l) => {
  try {
    if (l.length) window.localStorage.setItem(WS_KEY, JSON.stringify(l));
    else window.localStorage.removeItem(WS_KEY);
  } catch { /* privates Fenster : die Glocke bleibt so verloren wie vorher, nie ein Fehler */ }
};

/** Netz weg, Zeitüberschreitung, 5xx : vorläufig. Alles mit einem Code des Servers : eine Abweisung. */
export function istVorlaeufig(error) {
  if (!error) return false;
  const status = Number(error.status || 0);
  if (status >= 500) return true;
  if (status >= 400) return false;
  if (error.code) return false;
  return /fetch|network|load failed|timeout|timed out|abort|offline|ECONN|ENOTFOUND|socket/i.test(String(error.message || error));
}

export function anzahl() { return lesen().length; }

/** Das Lot merken — dasselbe Lot desselben Kontos nur einmal ; die ältesten fallen zuerst. */
export function merken(uid, liste, jetzt = Date.now()) {
  if (!uid || !Array.isArray(liste) || !liste.length) return;
  const sig = JSON.stringify(liste);
  const l = lesen().filter((e) => !(e.uid === uid && JSON.stringify(e.liste) === sig));
  l.push({ uid, am: jetzt, liste });
  schreiben(l.slice(-WS_MAX));
}

/** Nachspielen, was DIESES Konto gemerkt hat. `senden(liste)` → { data, error } — die Tür
 *  bleibt in repository.js (die einzige Stelle, die glocke_senden ruft). */
export async function abspielen({ uid, senden, jetzt = Date.now() } = {}) {
  const aus = { gesendet: 0, offen: 0, verworfen: 0 };
  const alle = lesen();
  if (!uid || !alle.length) return aus;
  const bleibt = [];
  for (const e of alle) {
    if (e.uid !== uid) { bleibt.push(e); continue; }
    if (jetzt - Number(e.am || 0) > WS_FRIST_MS) { aus.verworfen++; continue; }
    let r;
    try { r = await senden(e.liste); }
    catch (err) { r = { error: { message: String((err && err.message) || err) } }; }
    if (!r || !r.error) { aus.gesendet++; for (const n of e.liste) if (ohneKennung(n)) nachgespieltMerk.set(inhalt(n), { am: Date.now(), n }); continue; }   // audit 11.11 (D2) : voir `nachgespielt`, en bas
    if (istVorlaeufig(r.error)) { aus.offen++; bleibt.push(e); continue; }
    aus.verworfen++;
    console.warn("[notifications] nachgeholte Glocke abgewiesen", r.error.message || r.error);
  }
  // Was während des Nachspielens neu gemerkt wurde, bleibt erhalten.
  const neu = lesen().filter((e) => !alle.some((a) => a.uid === e.uid && a.am === e.am && JSON.stringify(a.liste) === JSON.stringify(e.liste)));
  schreiben([...bleibt, ...neu].slice(-WS_MAX));
  return aus;
}

/** m-A5 (C.aud-notif) : ce qui a été RETIRÉ, ou renvoyé plus récent avec le même
 *  id, sort de la file — un rejeu ne fait jamais renaître ni écraser un état
 *  plus neuf. Les autres avis du lot restent ; un lot vidé disparaît. */
export function vergessen(ids) {
  const weg = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
  if (!weg.size) return;
  const alle = lesen();
  if (!alle.length) return;
  const neu = alle.map((e) => ({ ...e, liste: e.liste.filter((n) => !(n && n.id != null && weg.has(String(n.id)))) }))
    .filter((e) => e.liste.length);
  if (neu.length !== alle.length || neu.some((e, i) => e.liste.length !== alle[i].liste.length)) schreiben(neu);
}

// ------------------------------------------------------------
//  Audit 11.11.2026 · mod-notifications — OHNE EIGENE KENNUNG ZÄHLT DER INHALT.
//  `vergessen(ids)` räumt nur, was eine FESTE Kennung trägt. Eine Glocke ohne
//  Kennung — oder mit der erfundenen `nx-<zeit>-<zufall>` (repository.js,
//  ohneKvMeldung : bei JEDEM Versuch eine neue) — blieb nach dem Funkloch in
//  der Warteschlange, auch wenn der Mensch denselben Tipp im Netz wiederholt
//  hatte : das Nachspielen schickte sie ein zweites Mal, und der Empfänger las
//  sie doppelt. Was eben mit GLEICHEM Inhalt gesendet wurde (ohne `id`, ohne
//  `created_at` verglichen), verlässt deshalb die Warteschlange DIESES Kontos.
//  Dieselbe Regel wie am Server für eine Glocke ohne Schlüssel (glocke_senden,
//  BLANC-O4-NOTIF-02 : « sans clef, l'idempotence porte sur le sens »).
// ------------------------------------------------------------
const ERFUNDEN = /^nx-\d+-[a-z0-9]+$/;
const ohneKennung = (n) => !!n && (n.id == null || n.id === "" || ERFUNDEN.test(String(n.id)));
const inhalt = (n) => JSON.stringify(Object.keys(n).filter((k) => k !== "id" && k !== "created_at").sort().map((k) => [k, n[k]]));
export function vergessenGleiche(uid, liste) {
  const gesendet = new Set((Array.isArray(liste) ? liste : []).filter(ohneKennung).map(inhalt));
  if (!uid || !gesendet.size) return;
  const alle = lesen();
  if (!alle.length) return;
  let geaendert = false;
  const neu = alle.map((e) => {
    if (e.uid !== uid) return e;
    const l = e.liste.filter((n) => !(ohneKennung(n) && gesendet.has(inhalt(n))));
    if (l.length !== e.liste.length) geaendert = true;
    return { ...e, liste: l };
  }).filter((e) => e.liste.length);
  if (geaendert) schreiben(neu);
}

// ------------------------------------------------------------
//  Audit 11.11.2026 · mod-notifications (D2) — L'AUTRE ORDRE : REJOUÉ D'ABORD,
//  RETAPÉ ENSUITE. Le rejeu a remis la cloche ; la personne, qui n'a vu que
//  l'erreur, refait le geste. Sous « table seule », chaque essai reçoit un
//  nouvel identifiant inventé : le serveur écrivait une seconde ligne. Le
//  poste retient donc, 15 minutes, ce qu'il vient de REJOUER sans identifiant
//  propre ; le même contenu redemandé dans ce délai rend la cloche déjà
//  partie au lieu de la renvoyer. Passé le délai, c'est une cloche neuve.
//  ÉCARTÉ : dériver l'identifiant du contenu — le serveur tiendrait alors pour
//  « inchangée » toute cloche identique envoyée plus tard et ne la remettrait
//  plus jamais (un avis perdu à la place d'un doublon).
// ------------------------------------------------------------
export const NACHGESPIELT_MS = 15 * 60_000;
const nachgespieltMerk = new Map();   // contenu → { am, n }
export function nachgespielt(n, jetzt = Date.now()) {
  if (!ohneKennung(n)) return null;
  const k = inhalt(n);
  const e = nachgespieltMerk.get(k);
  if (!e) return null;
  if (jetzt - e.am >= NACHGESPIELT_MS) { nachgespieltMerk.delete(k); return null; }
  return e.n;
}
/** Pour les bancs. */
export function _nachgespieltVergessen() { nachgespieltMerk.clear(); }
