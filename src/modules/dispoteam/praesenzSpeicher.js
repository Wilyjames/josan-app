// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE PRÄSENZ IM SPEICHER DES TABS.
//
//  Kein Schlüssel, keine Datenbank : was der Kanal (praesenzKanal.js) gerade
//  sagt — oder, in der Demo, was die Demo-Welt sät —, gehalten für alle
//  Schirme des Tabs (Kopfleiste, Leiste, Fenster) und für die Glocke der
//  Direktnachricht (das Konto des Empfängers, nachrichtenRepository.js).
//  « zuletzt gesehen » merkt sich nur dieser Tab : wer den Kanal verlässt,
//  während ich da bin.
// ============================================================
import { em } from "./logic.js";
import { SCHREIBT_AUS_MS, schreibtFaellig } from "./modern.js";

const LEER = Object.freeze({ personen: Object.freeze([]), zuletzt: Object.freeze({}) });
let stand = LEER;
const hoerer = new Set();

/** Was die Schirme lesen : { personen: [{ email, name, kontoId, ansicht, seit }], zuletzt: { email: ms } }. */
export function praesenzJetzt() { return stand; }

/** Für useSyncExternalStore. */
export function praesenzAbonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }

/** Neuer Stand aus dem Kanal (oder der Demo). Wer vorher da war und jetzt
 *  fehlt, bekommt « zuletzt » = jetzt. */
export function praesenzSetzen(personen, jetzt = Date.now()) {
  const neu = Array.isArray(personen) ? personen.filter((p) => p && (em(p.email) || p.kontoId)) : [];   // 11.11 (Audit D4) : im Kanal ohne Register-Eintrag — sichtbar, ohne Adresse (logic.js teamListe)
  const da = new Set(neu.map((p) => em(p.email)).filter(Boolean));
  const zuletzt = { ...stand.zuletzt };
  for (const p of stand.personen) if (em(p.email) && !da.has(em(p.email))) zuletzt[em(p.email)] = jetzt;
  for (const m of da) delete zuletzt[m];
  stand = { personen: neu, zuletzt };
  for (const f of [...hoerer]) { try { f(); } catch { /* ein Schirm bricht nie den Speicher */ } }
}

/** Beim Abbau der Schale (Abmelden) : nichts bleibt vom Team. */
export function praesenzLeeren() {
  stand = LEER;
  signale = Object.freeze({});
  for (const f of [...hoerer]) { try { f(); } catch { /* ebenso */ } }
}

// ------------------------------------------------------------
//  06.11.2026 · Teil 4.5 — « schreibt… » : ein Broadcast im SELBEN Kanal
//  (hooks.js), nie gespeichert. { konto: { an, ts } } ; nach 6 s erloschen.
// ------------------------------------------------------------
let signale = Object.freeze({});
const schreibtHoerer = new Set();
let sender = null;
let letzteMeldung = 0;
const uhren = new Map();
const melden = () => { for (const f of [...schreibtHoerer]) { try { f(); } catch { /* nie den Speicher brechen */ } } };
export function schreibtJetzt() { return signale; }
export function schreibtAbonnieren(f) { schreibtHoerer.add(f); return () => { schreibtHoerer.delete(f); }; }
/** Ein Signal kam an (oder die Demo sät eines). */
export function schreibtEmpfangen(p, jetzt = Date.now()) {
  const von = em(p && p.von), an = em(p && p.an);
  if (!von || !an) return;
  signale = Object.freeze({ ...signale, [von]: Object.freeze({ an, ts: jetzt }) });
  if (uhren.has(von)) clearTimeout(uhren.get(von));
  uhren.set(von, setTimeout(() => {
    uhren.delete(von);
    const rest = { ...signale }; delete rest[von];
    signale = Object.freeze(rest);
    melden();
  }, SCHREIBT_AUS_MS));
  melden();
}
/** Nur der Kanal setzt den Sender (null beim Abbau). */
export function schreibtSenderSetzen(f) { sender = typeof f === "function" ? f : null; letzteMeldung = 0; }
/** Ich tippe an `an` (Konto) : höchstens eine Meldung je 3 s. Rendet true, wenn eine ging. */
export function schreibtMelden(an, jetzt = Date.now()) {
  if (!sender || !em(an) || !schreibtFaellig(letzteMeldung, jetzt)) return false;
  letzteMeldung = jetzt;
  try { Promise.resolve(sender(em(an))).catch(() => {}); } catch { /* best-effort */ }
  return true;
}

/** m6 (relecture P4) : un « schreibt » reçu ne compte que si `von` est une clé de présence du
 *  canal (pas moi) et s'il s'adresse à moi ou à la Gruppe « Dispo ». */
export function schreibtPruefen(p, praesenzStand, meinKonto) {
  const von = em(p && p.von), an = em(p && p.an), ich = em(meinKonto);
  if (!von || !an || !ich || von === ich) return false;
  if (!Object.prototype.hasOwnProperty.call(praesenzStand || {}, von)) return false;
  return an === ich || an === "gruppe:dispo";
}
