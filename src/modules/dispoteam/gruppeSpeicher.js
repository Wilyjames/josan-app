// ============================================================
//  06.11.2026 · DISPO-TEAM — die Gruppe « Dispo » im Speicher des Tabs.
//  Geladen beim Aufbau der Dispo-Schale (DispoTeamKopf), nach jedem eigenen
//  Senden, bei einem Signal « gruppe » im Präsenzkanal (ein anderer hat
//  geschrieben) und wenn der Tab wieder sichtbar wird. Nach jeder Lesung :
//  EIN Vermerk « zugestellt » für alles Neue (die Haken der anderen).
// ============================================================
import { useSyncExternalStore } from "react";
import { dispoGruppeRepository, gruppeZuzustellen, gruppeProfil, gruppeLeseFehler } from "./gruppe.js"; import { gruppeSeitVergessen } from "../chat/gruppeSeit.js";

const LEER = Object.freeze({ nachrichten: Object.freeze([]), mitglieder: Object.freeze([]), stumm: false, bereit: false, profil: Object.freeze(gruppeProfil(null)) });   /* KOMM-12 : un nom même avant la première lecture */
let stand = LEER;
const hoerer = new Set();
let melder = null;     // der Kanal setzt ihn : « gruppe » an alle
let laeuft = null, nochmal = false, kontext = null, gelesen = false;
/** 25.12 (netz:letzter_stand_1225) : noch keine Antwort vom Server, weder ja noch nein. Ein Nein (kein Mitglied) ist eine Antwort. */
export const gruppeUnklar = () => !stand.bereit && (!gelesen || gruppeLeseFehler());
const melden = () => { for (const f of [...hoerer]) { try { f(); } catch { /* nie den Speicher brechen */ } } };

export const gruppeJetzt = () => stand;
export const gruppeAbonnieren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const useDispoGruppe = () => useSyncExternalStore(gruppeAbonnieren, gruppeJetzt, gruppeJetzt);
export function gruppeSetzen(r) { stand = r ? { ...r, bereit: true } : LEER; melden(); }
export function gruppeLeeren() { stand = LEER; kontext = null; gelesen = false; gruppeSeitVergessen(); melden(); }
export function gruppeMelderSetzen(f) { melder = typeof f === "function" ? f : null; }
/** Nach meinem Senden : die anderen laden neu (best-effort). */
export function gruppeAnkuendigen() { try { if (melder) Promise.resolve(melder()).catch(() => {}); } catch { /* best-effort */ } }

/** 24.12.2026 (Zwilling löst) : wer der Tab in der Gruppe ist, so wie DispoTeamKopf es gesetzt hat ; { ich: null } davor. */
export const gruppeKontext = () => ({ ich: (kontext && kontext.ich) || null, dispoProfiles: (kontext && kontext.dispoProfiles) || {} });

/** Neu laden (zusammengelegt : läuft eine Lesung, folgt GENAU eine weitere). */
export async function gruppeLaden(ich = kontext && kontext.ich, dispoProfiles = kontext && kontext.dispoProfiles) {
  if (!ich || !ich.email) return null;
  kontext = { ich, dispoProfiles };
  if (laeuft) { nochmal = true; return laeuft; }
  laeuft = (async () => {
    try {
      const r = await dispoGruppeRepository.lesen(ich, dispoProfiles); gelesen = true;
      const setzen = (x) => { if (x || !gruppeLeseFehler() || !stand.bereit) gruppeSetzen(x); }; setzen(r);   // 11.11 (Audit D3) : ein LESEFEHLER leert nicht, was der Tab schon hat ; « kein Mitglied » (null ohne Fehler) leert wie bisher
      const neu = r ? gruppeZuzustellen(r.nachrichten, ich) : [];
      if (neu.length) { try { await dispoGruppeRepository.vermerken(ich, neu, false); gruppeAnkuendigen(); setzen(await dispoGruppeRepository.lesen(ich, dispoProfiles)); } catch (e) { console.warn("[dispoteam] Gruppe zugestellt", e); } }   // D3 : der Vermerk ist best-effort — er bricht weder das Laden noch ein geglücktes Senden
      return stand;
    } finally {
      laeuft = null;
      if (nochmal) { nochmal = false; gruppeLaden(); }
    }
  })();
  return laeuft;
}
