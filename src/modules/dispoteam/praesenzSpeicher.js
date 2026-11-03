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
  const neu = Array.isArray(personen) ? personen.filter((p) => p && em(p.email)) : [];
  const da = new Set(neu.map((p) => em(p.email)));
  const zuletzt = { ...stand.zuletzt };
  for (const p of stand.personen) if (!da.has(em(p.email))) zuletzt[em(p.email)] = jetzt;
  for (const m of da) delete zuletzt[m];
  stand = { personen: neu, zuletzt };
  for (const f of [...hoerer]) { try { f(); } catch { /* ein Schirm bricht nie den Speicher */ } }
}

/** Beim Abbau der Schale (Abmelden) : nichts bleibt vom Team. */
export function praesenzLeeren() {
  stand = LEER;
  for (const f of [...hoerer]) { try { f(); } catch { /* ebenso */ } }
}
