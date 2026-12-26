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
export const WS_LOT = 100; export const WS_TEILEN = 8;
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
  if (status >= 500 || status === 408 || status === 429) return true;   // 23.12.2026 : délai, trop d'appels
  if (status >= 400) return false;
  if (error.code) return false;   // sans statut seulement : un 503 de l'API porte aussi un code (PGRST002), voir mitStatus
  return /fetch|network|load failed|timeout|timed out|abort|offline|ECONN|ENOTFOUND|socket/i.test(String(error.message || error));
}

/** 23.12.2026 (A5) : supabase-js rend le statut À CÔTÉ de l'erreur ; sans lui, un 503 passait pour un refus et la cloche était perdue. */
export const mitStatus = (error, status) => (error && error.status == null && Number(status) > 0 ? { message: error.message, code: error.code, status: Number(status) } : error);

export function anzahl() { return lesen().length; }

/** Das Lot merken — dasselbe Lot desselben Kontos nur einmal ; die ältesten fallen zuerst. */
export function merken(uid, liste, jetzt = Date.now(), mehr = null) {
  if (!uid || !Array.isArray(liste) || !liste.length) return;
  const sig = JSON.stringify(liste);
  const l = lesen().filter((e) => !(e.uid === uid && JSON.stringify(e.liste) === sig));
  l.push({ uid, am: jetzt, liste, ...(mehr || {}) });
  schreiben(l.slice(-WS_MAX));
}

/** Nachspielen, was DIESES Konto gemerkt hat. `senden(liste)` → { data, error } — die Tür
 *  bleibt in repository.js (die einzige Stelle, die glocke_senden ruft). */
export async function abspielen({ uid, senden, jetzt = Date.now() } = {}) {
  const aus = { gesendet: 0, offen: 0, verworfen: 0 };
  const alle = lesen();
  if (!uid || !alle.length) return aus;
  const bleibt = [], dran = [];
  for (const e of alle) {
    if (e.uid !== uid) { bleibt.push(e); continue; }
    if (e.vorab && (VORAB_LEBT.has(e.vorab) || jetzt - Number(e.am || 0) < VORAB_RUHE_MS)) { bleibt.push(e); aus.offen++; continue; }   // Z3 26.12 : ihr eigenes Senden läuft noch (hier oder in einem anderen Fenster)
    if (jetzt - Number(e.am || 0) > WS_FRIST_MS) { aus.verworfen++; continue; }
    dran.push(e);
  }
  // 23.12.2026 (A5) : ce qui attend part en lots (au plus WS_LOT cloches), plus un appel par geste. Un lot refusé, ou un 500 (une seule cloche
  // peut en être la cause), est coupé en deux jusqu'à elle, WS_TEILEN fois au plus ; ensuite un refus se cherche geste par geste, un 500 vaut
  // une panne. Une panne arrête le passage : le reste attend le suivant (repository.js, `nachholTakt` : 2, 6, 18, 54, 120 s).
  let panne = false, teilen = WS_TEILEN;
  const spielen = async (lot) => {
    if (panne) { aus.offen += lot.length; bleibt.push(...lot); return; }
    let r;
    try { const l = lot.flatMap((e) => e.liste); r = await (lot[0].karte || lot[0].vorab ? senden(l, lot[0]) : senden(l)); }
    catch (err) { r = { error: { message: String((err && err.message) || err) } }; }
    if (!r || !r.error) {
      aus.gesendet += lot.length;
      for (const n of lot.flatMap((e) => e.liste)) if (ohneKennung(n)) nachgespieltMerk.set(inhalt(n), { am: Date.now(), n });   // audit 11.11 (D2) : voir `nachgespielt`, en bas
      return;
    }
    const fehler = mitStatus(r.error, r.status), spaeter = istVorlaeufig(fehler);
    if (spaeter && (Number(fehler.status) !== 500 || (lot.length > 1 && teilen <= 0))) { panne = true; aus.offen += lot.length; bleibt.push(...lot); return; }
    if (lot.length > 1 && teilen > 0) { teilen--; const m = Math.ceil(lot.length / 2); await spielen(lot.slice(0, m)); await spielen(lot.slice(m)); return; }
    if (lot.length > 1) { for (const e of lot) await spielen([e]); return; }
    if (spaeter) { aus.offen++; bleibt.push(...lot); if (teilen <= 0) panne = true; return; }
    aus.verworfen++;
    console.warn("[notifications] nachgeholte Glocke abgewiesen", fehler.message || fehler);
  };
  for (let i = 0; i < dran.length;) {
    const lot = [dran[i++]]; let zahl = lot[0].liste.length;
    while (i < dran.length && !dran[i].karte === !lot[0].karte && !dran[i].vorab === !lot[0].vorab && zahl + dran[i].liste.length <= WS_LOT) { zahl += dran[i].liste.length; lot.push(dran[i++]); }
    await spielen(lot);
  }
  // Was während des Nachspielens neu gemerkt wurde, bleibt erhalten.
  // Eine vorgemerkte erkennt man an ihrer Marke, nicht am Inhalt : ihr eigenes Senden nimmt schon Zeilen heraus (`vergessen`). Gemessen : « Problem » an drei Profile, EIN Empfänger,
  // der Rest der Zeile galt als neu und läutete noch zweimal.
  const neu = lesen().filter((e) => !alle.some((a) => (e.vorab ? a.vorab === e.vorab : a.uid === e.uid && a.am === e.am && JSON.stringify(a.liste) === JSON.stringify(e.liste))));
  const jetztDa = new Map(lesen().filter((e) => e.vorab).map((e) => [e.vorab, e]));   // eine vorgemerkte, die inzwischen angekommen ist, steht nicht wieder auf
  schreiben([...bleibt.map((e) => (e.vorab ? jetztDa.get(e.vorab) : e)).filter(Boolean), ...neu].slice(-WS_MAX));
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

// ------------------------------------------------------------
//  21.11.2026 · n°188 E (M8, nuit) — LE RETRAIT HORS RÉSEAU SE PERDAIT.
//  `tabelleZurueckziehen` (repository.js) appelle glocke_zurueckziehen ; sans réseau l'appel échoue, l'erreur
//  est levée et l'appelant (tâche de fond, erreurs avalées) perd le retrait : la cloche reste allumée chez le
//  destinataire alors que le fait est réglé. L'envoi, lui, est gardé ci-dessus. Le retrait l'est désormais
//  aussi, sous la clé neuve AUS `notifications:rueckzug_warteschlange_1121` (fiche docs/schalter) :
//   · un échec PROVISOIRE (istVorlaeufig) garde les ids, pour SON compte ; un refus du serveur, jamais ;
//   · `glockenNachholen` rejoue au retour du réseau (glocke_zurueckziehen est idempotent : déjà retirée → 0) ;
//   · une cloche RENVOYÉE ensuite avec le même id (le fait revient) sort de la file : on ne retire pas le plus neuf ;
//   · 24 h passées, le retrait est oublié (même délai que l'envoi).
//  AUS : rien n'est gardé, rien n'est rejoué — aujourd'hui, octet pour octet.
// ------------------------------------------------------------
import { schalterAn } from "../../lib/schalterKarte.js";
export const RUECKZUG_SCHALTER = "notifications:rueckzug_warteschlange_1121";
export const RZ_KEY = "josan.glocke.rueckzug";
export function rueckzugAn() { try { return schalterAn(RUECKZUG_SCHALTER) === true; } catch { return false; } }
const rzLesen = () => {
  try { const roh = window.localStorage.getItem(RZ_KEY); const l = roh ? JSON.parse(roh) : []; return Array.isArray(l) ? l.filter((e) => e && e.uid && Array.isArray(e.ids) && e.ids.length) : []; } catch { return []; }
};
const rzSchreiben = (l) => {
  try { if (l.length) window.localStorage.setItem(RZ_KEY, JSON.stringify(l.slice(-WS_MAX))); else window.localStorage.removeItem(RZ_KEY); } catch { /* privates Fenster */ }
};
/** Combien de retraits attendent (0 sous AUS). */
export function rueckzugAnzahl() { return rueckzugAn() ? rzLesen().length : 0; }
/** Garde les ids d'un retrait qui n'a pas pu partir (sous la clé seulement). */
export function rueckzugMerken(uid, ids, jetzt = Date.now()) {
  if (!rueckzugAn()) return;
  const liste = [...new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String))];
  if (!uid || !liste.length) return;
  const sig = JSON.stringify(liste);
  rzSchreiben([...rzLesen().filter((e) => !(e.uid === uid && JSON.stringify(e.ids) === sig)), { uid, am: jetzt, ids: liste }]);
}
/** Une cloche (re)envoyée avec ces ids est plus neuve que leur retrait : les ids sortent de la file. */
export function rueckzugVergessen(ids) {
  if (!rueckzugAn()) return;
  const weg = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
  if (!weg.size) return;
  const alle = rzLesen(); if (!alle.length) return;
  const neu = alle.map((e) => ({ ...e, ids: e.ids.filter((i) => !weg.has(i)) })).filter((e) => e.ids.length);
  if (neu.length !== alle.length || neu.some((e, i) => e.ids.length !== alle[i].ids.length)) rzSchreiben(neu);
}
/** Rejoue les retraits de CE compte. `ruecknehmen(ids)` → { data, error } (la porte reste dans repository.js). */
export async function rueckzugAbspielen({ uid, ruecknehmen, jetzt = Date.now() } = {}) {
  const aus = { gesendet: 0, offen: 0, verworfen: 0 };
  if (!rueckzugAn()) return aus;
  const alle = rzLesen();
  if (!uid || !alle.length) return aus;
  const bleibt = []; let probe = WS_TEILEN;   // 23.12.2026 (A5) : une panne arrête le passage ; un 500, après huit
  for (const e of alle) {
    if (e.uid !== uid) { bleibt.push(e); continue; }
    if (e.vorab && (VORAB_LEBT.has(e.vorab) || jetzt - Number(e.am || 0) < VORAB_RUHE_MS)) { bleibt.push(e); aus.offen++; continue; }   // Z3 26.12 : ihr eigenes Senden läuft noch (hier oder in einem anderen Fenster)
    if (jetzt - Number(e.am || 0) > WS_FRIST_MS) { aus.verworfen++; continue; }
    if (probe <= 0) { aus.offen++; bleibt.push(e); continue; }
    let r;
    try { r = await ruecknehmen(e.ids); } catch (err) { r = { error: { message: String((err && err.message) || err) } }; }
    if (!r || !r.error) { aus.gesendet++; continue; }
    if (istVorlaeufig(mitStatus(r.error, r.status))) { probe = Number(mitStatus(r.error, r.status).status) === 500 ? probe - 1 : 0; aus.offen++; bleibt.push(e); continue; }
    aus.verworfen++;
    console.warn("[notifications] nachgeholter Rückzug abgewiesen", r.error.message || r.error);
  }
  const neu = rzLesen().filter((e) => !alle.some((a) => a.uid === e.uid && a.am === e.am && JSON.stringify(a.ids) === JSON.stringify(e.ids)));
  rzSchreiben([...bleibt, ...neu]);
  return aus;
}
/** 23.12.2026 : liegt dieses Lot dieses Kontos wirklich in der Warteschlange ? (privates Fenster, Speicher voll : nein) */
export function enthaelt(uid, liste) { const sig = JSON.stringify(liste); return lesen().some((e) => e.uid === uid && JSON.stringify(e.liste) === sig); }

// ------------------------------------------------------------
//  23.12.2026 · C4-ABNAHME-3 (Folge) — DIE GESTEN AN DER CLOCHE, die ohne Schalterkarte getippt wurden (gelesen, Quittung, Ablehnung, Rückzug …).
//  Je Konto, in der Reihenfolge des Tippens. Eine Quittung ist ein Nachweis : 14 Tage (ein Tablet bleibt über das Wochenende zu) ;
//  ein Rückzug 24 h wie das Senden (danach kann dieselbe Kennung etwas Neues sagen). Das Nachspielen steht in repository.js (gestenNachspielen).
// ------------------------------------------------------------
export const GESTEN_KEY = "josan.glocke.gesten";
export const GESTE_FRIST_MS = 14 * 24 * 3600 * 1000;
const istRueckzug = (e) => /^(zurueckziehen|mitarbeiterEntfernt)/.test(e.geste);
export function gestenLesen(uid = null, jetzt = Date.now()) {
  try {
    const roh = window.localStorage.getItem(GESTEN_KEY); const l = roh ? JSON.parse(roh) : [];
    return (Array.isArray(l) ? l : []).filter((e) => e && e.uid && e.geste && Array.isArray(e.args) && jetzt - Number(e.am || 0) <= (istRueckzug(e) ? WS_FRIST_MS : GESTE_FRIST_MS) && (!uid || e.uid === uid));
  } catch { return []; }
}
const gestenSchreiben = (l) => { try { if (l.length) window.localStorage.setItem(GESTEN_KEY, JSON.stringify(l)); else window.localStorage.removeItem(GESTEN_KEY); } catch { /* gesteMerken prüft, ob es drin ist */ } };
/** true = die Geste liegt wirklich auf dem Gerät (privates Fenster, Speicher voll : false, der Aufrufer sagt es der Person). */
export function gesteMerken(e) {
  const k = e.am + "-" + Math.random().toString(36).slice(2, 10);
  gestenSchreiben([...gestenLesen(), { ...e, k }]);
  return gestenLesen().some((x) => x.k === k);
}
export function gesteErledigt(k) { gestenSchreiben(gestenLesen().filter((e) => e.k !== k)); }
/** Dieselbe Kennung wurde danach neu gesendet : ihr wartender Rückzug gilt nicht mehr. */
export function gestenRueckzugVergessen(ids) {
  const neu = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String)); const alle = gestenLesen(); if (!neu.size || !alle.some(istRueckzug)) return;
  gestenSchreiben(alle.map((e) => (e.geste.startsWith("zurueckziehen") ? { ...e, geste: "zurueckziehenAlle", args: [[].concat(e.args[0]).filter((i) => !neu.has(String(i)))] } : e)).filter((e) => !e.geste.startsWith("zurueckziehen") || e.args[0].length));
}

// ------------------------------------------------------------
//  26.12.2026 (Z3, netz:nicht_warten_1226) — VORGEMERKT : die Glocke liegt hier, WÄHREND sie gesendet wird (vorabDepot1226.js). Kommt ihr Senden zu einem Ende,
//  geht sie ; ist die App vorher zu, spielt das nächste Öffnen sie nach. Bis VORAB_RUHE_MS lässt das Nachspielen sie in Ruhe : ihr Senden läuft vielleicht noch in einem anderen Fenster (doppelt gesendet schriebe der Server trotzdem nur eine Zeile).
// ------------------------------------------------------------
export const VORAB_RUHE_MS = 5_000;
const VORAB_LEBT = new Set();
/** → die Marke, oder null (Gerät ohne Speicher, Warteschlange halb voll : die Wartenden gehen vor). */
export function vorabMerken(uid, liste, jetzt = Date.now()) {
  const alle = lesen(); if (!uid || !liste.length || alle.length >= WS_MAX / 2) return null;
  const vorab = `${jetzt.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const ids = new Set(liste.map((n) => String(n.id))); // dieselbe Glocke, die schon wartet : die neue Fassung tritt an ihre Stelle
  schreiben([...alle.filter((e) => !(e.uid === uid && e.vorab && !VORAB_LEBT.has(e.vorab) && e.liste.every((n) => ids.has(String(n.id))))), { uid, am: jetzt, liste, vorab }]); VORAB_LEBT.add(vorab); return vorab;
}
/** Das Senden ist zu Ende. `bleibt` : das Netz fehlte ; die Glocke wartet, und nur das Nachspielen fasst sie noch an. */
export function vorabWeg(vorab, bleibt = false) { if (!vorab) return; VORAB_LEBT.delete(vorab); if (bleibt) return; const alle = lesen(), neu = alle.filter((e) => e.vorab !== vorab); if (neu.length !== alle.length) schreiben(neu); }
/** Nur für Bancs : die App wurde geschlossen (der Speicher bleibt, das laufende Senden nicht). */
export function _vorabAppZu() { VORAB_LEBT.clear(); }
