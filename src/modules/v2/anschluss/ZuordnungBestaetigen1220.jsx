// ============================================================
//  V2 · ANSCHLUSS · ZuordnungBestaetigen1220.jsx (compte 3, lot c3/v2-zuordnung-bestaetigen-1220, 20.12.2026) — le geste « Zuordnung
//  bestätigen » (concept 12.2, 16.5) dans le dossier d'un signal. Monté par SignalMarken.jsx (ligne complétée : banc app-tor-a61 ④).
//  Clé concept:v2_zuordnung_bestaetigen_1220 AUS : rend null (le dossier d'hier, à l'octet). Le geste reste LOCAL (ce navigateur).
//  Fiche : docs/schalter/concept-v2-zuordnung-bestaetigen-1220.md.
// ============================================================
import { useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { v2Signale } from "./signale.js";
import { tagVon } from "../kern/zeit.js";
import { zuordnungBestaetigenAn } from "../propagation/dossier.js";
import { zuordnungFuer } from "../propagation/sichtbarkeit.js";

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
export const zuordnungStandZuruecksetzen = () => { ZSTAND = null; ZHOERER.forEach((f) => { try { f(); } catch { /* */ } }); };


/** Rien clé AUS, sans proposition ou hors Leitung. */
export function ZuordnungBlock({ stand, sig, profil, jetzt, marken }) {
  const zAn = zuordnungBestaetigenAn(); const zStand = useSyncExternalStore(zAbonnieren, zLesen, zLesen);
  const zeilenZ = !zAn ? [] : (() => { try { const d = v2Signale(stand, { jetzt, heute: tagVon(jetzt), marken }).dossiers.find((x) => x.id === sig.dossierId); return zuordnungFuer(d && d.zuBestaetigen, profil); } catch { return []; } })();
  return zeilenZ.length ? <div className="v2e-stapel" data-v2-zuordnung="" style={{ gap: ".25rem" }}>{zeilenZ.map((z) => { const ja = !!zStand[`${profil}|${z.schluessel}`]; return (
    <div key={z.schluessel} className="v2e-quellen" data-v2-zuordnung-zeile={ja ? "bestaetigt" : "zu_bestaetigen"}>
      <p className="v2e-leise">{tt(ja ? "Zuordnung bestätigt (nur bei dir gemerkt)." : z.grund)}</p>
      <button type="button" className="v2e-knopf" data-v2-zuordnung-knopf="" disabled={ja} aria-pressed={ja} onClick={() => zuordnungBestaetigen(profil, z.schluessel, new Date().toISOString())}>{tt(ja ? "Zuordnung bestätigt ✓" : "Zuordnung bestätigen")}</button>
    </div>); })}</div> : null;
}
