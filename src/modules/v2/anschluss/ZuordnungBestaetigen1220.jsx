// ============================================================
//  V2 · ANSCHLUSS · ZuordnungBestaetigen1220.jsx (compte 3, lot c3/v2-zuordnung-bestaetigen-1220, 20.12.2026) — le geste « Zuordnung
//  bestätigen » (concept 12.2, 16.5) dans le dossier d'un signal. Monté par SignalMarken.jsx (ligne complétée : banc app-tor-a61 ④).
//  Clé concept:v2_zuordnung_bestaetigen_1220 AUS : rend null (le dossier d'hier, à l'octet). Le geste reste LOCAL (ce navigateur) ;
//  fix:v2_zuordnung_server_1220 AN : gardé AUSSI au serveur (zuordnungServer1220.js), localStorage en repli.
//  Fiche : docs/schalter/concept-v2-zuordnung-bestaetigen-1220.md.
// ============================================================
import { useSyncExternalStore, useEffect } from "react";
import { tt } from "../../../i18n.js";
import { v2Signale } from "./signale.js";
import { tagVon } from "../kern/zeit.js";
import { zuordnungBestaetigenAn } from "../propagation/dossier.js";
import { zuordnungFuer } from "../propagation/sichtbarkeit.js";
import { zuordnungServerAn, zuordnungServerStand, zuordnungServerAbonnieren, zuordnungServerLaden, zuordnungServerSchreiben } from "./zuordnungServer1220.js";   // fix:v2_zuordnung_server_1220 (AUS : rien lu, rien écrit, état serveur vide)

/** « Zuordnung bestätigen » (12.2, 16.5) : le geste reste LOCAL (ce navigateur), lu et écrit comme une marque : { "<profil>|<clé>": ISO }. Aucune base. */
const ZUORDNUNG_LS = "josan:v2:zuordnung-bestaetigt-1220";
let ZSTAND = null; const ZHOERER = new Set();
const zLesen = () => { if (ZSTAND) return ZSTAND; let o = {}; try { const r = JSON.parse(globalThis.localStorage.getItem(ZUORDNUNG_LS) || "{}"); if (r && typeof r === "object" && !Array.isArray(r)) o = r; } catch { /* leer */ } ZSTAND = Object.freeze(o); return ZSTAND; };
const zAbonnieren = (f) => { ZHOERER.add(f); return () => ZHOERER.delete(f); };
export function zuordnungBestaetigen(profil, schluessel, jetztIso) {
  const k = `${profil}|${schluessel}`; const alt = zLesen(); if (alt[k]) return false;
  ZSTAND = Object.freeze({ ...alt, [k]: jetztIso }); try { globalThis.localStorage.setItem(ZUORDNUNG_LS, JSON.stringify(ZSTAND)); } catch { /* nur im Speicher */ }
  ZHOERER.forEach((f) => { try { f(); } catch { /* ein Abonnent */ } }); return true;
}
/** fix:v2_zuordnung_server_1220 AN : le serveur d'abord (v2_signal_marken, ligne « zuordnung-1220:<clé> »), puis la marque locale (repli). */
async function zuordnungBestaetigenMitServer(profil, schluessel, jetztIso) {
  let r = { ok: false }; try { r = await zuordnungServerSchreiben(profil, schluessel, jetztIso); } catch { /* repli local */ }
  zuordnungBestaetigen(profil, schluessel, jetztIso); return r.ok === true;
}
export const zuordnungStandZuruecksetzen = () => { ZSTAND = null; ZHOERER.forEach((f) => { try { f(); } catch { /* */ } }); };


/** Rien clé AUS, sans proposition ou hors Leitung. */
export function ZuordnungBlock({ stand, sig, profil, jetzt, marken }) {
  const zAn = zuordnungBestaetigenAn(); const zStand = useSyncExternalStore(zAbonnieren, zLesen, zLesen);
  const sAn = zAn && zuordnungServerAn(); const sStand = useSyncExternalStore(zuordnungServerAbonnieren, zuordnungServerStand, zuordnungServerStand);   // clé serveur AUS : état vide, rien lu
  useEffect(() => { if (sAn) zuordnungServerLaden(profil); }, [sAn, profil]);
  const zeilenZ = !zAn ? [] : (() => { try { const d = v2Signale(stand, { jetzt, heute: tagVon(jetzt), marken }).dossiers.find((x) => x.id === sig.dossierId); return zuordnungFuer(d && d.zuBestaetigen, profil); } catch { return []; } })();
  return zeilenZ.length ? <div className="v2e-stapel" data-v2-zuordnung="" style={{ gap: ".25rem" }}>{zeilenZ.map((z) => { const k = `${profil}|${z.schluessel}`; const imServer = sAn && !!sStand[k]; const ja = imServer || !!zStand[k]; return (
    <div key={z.schluessel} className="v2e-quellen" data-v2-zuordnung-zeile={ja ? "bestaetigt" : "zu_bestaetigen"}>
      <p className="v2e-leise">{tt(ja ? (imServer ? "Zuordnung bestätigt (gespeichert)." : "Zuordnung bestätigt (nur bei dir gemerkt).") : z.grund)}</p>
      <button type="button" className="v2e-knopf" data-v2-zuordnung-knopf="" disabled={ja} title={sAn && ja ? tt(imServer ? "Zuordnung schon bestätigt (gespeichert)" : "Zuordnung schon bestätigt (nur bei dir gemerkt)") : undefined} aria-pressed={ja} onClick={() => (sAn ? zuordnungBestaetigenMitServer : zuordnungBestaetigen)(profil, z.schluessel, new Date().toISOString())}>{tt(ja ? "Zuordnung bestätigt ✓" : "Zuordnung bestätigen")}</button>
    </div>); })}</div> : null;
}
