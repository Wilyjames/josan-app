// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — DER ZÄHLER DES MENÜS OHNE DEN GANZEN VERLAUF.
//
//  BEFUND (Prod-Messung Deploy 01.11. ~01:05Z, CPU×4) : beim Öffnen von
//  Durchführung / Kraftstoff / Lohn-Monat blätterte rpc/verlauf_seite 6–8×
//  hintereinander (je 55–149 KB, 450–850 ms). Aufrufer : der Menü-Zähler
//  (App.jsx « LE JOURNAL SE LIT À L'OUVERTURE DU MENU ») holte mit
//  `verlaufListe()` die GANZE Fenster-Tabelle (≤ 5000 Zeilen, Seiten zu 500),
//  nur um je Domäne zu zählen, wie oft das eigene Profil gehandelt hat
//  (`nutzungJeAnsicht`, menue.js) — beim Start und bei jedem Öffnen UND
//  Schließen des Menüs ; am Handy öffnet das Menü beim Start selbst, also
//  zwei volle Ketten parallel.
//
//  JETZT : der Server zählt (`verlauf_nutzung`, Migration 20261101571000,
//  dieselbe Leseregel wie verlauf_seite) — EIN Aufruf, ein paar hundert Bytes.
//  Das Ergebnis ist DASSELBE wie `nutzungJeAnsicht(await verlaufListe(), profil)` :
//   · 'tables'                  : die Tabelle allein, wie verlaufListe ;
//   · 'dual' + insert seul      : wie `kvMitTabelle` — der eingefrorene KV
//     wird gelesen (wie heute, gemerkt), seine eigenen Zeilen zählt der
//     Client, und die Tabelle zählt der Server OHNE die Ids, die der KV schon
//     hat (alle, höchstens 20 000) (`vereinigen` entdoppelt genauso über die id) ;
//   · sonst ('kv', 'dual' ohne insert seul), die Tür fehlt (Client neuer als
//     die Base) oder fällt : die volle Lesung von heute. Nie ein stilles Falsch,
//     nie ein Zähler, der zu klein ist.
//  Schalter : `read_from["verlauf_nutzung"] = "aus"` → immer die volle Lesung
//  (das heutige Verhalten), Standard AN.
// ============================================================
import { verlaufListe, verlaufListeKv } from "./verlauf.js";
import { verlaufModus, verlaufNurEinfuegen, liveGrenze } from "./verlaufTabelle.js";
import { DOMAENE_ANSICHT, nutzungJeAnsicht } from "./menue.js";
import { readFromKarte } from "../data/backendFlag.js"; import { verlaufGanzAus } from "./verlaufGanzAus.js";

/** Wie die Tür (verlauf_nutzung) : mehr Ids → volle Lesung. */
export const OHNE_IDS_MAX = 20000;
const text = (s) => String(s == null ? "" : s).trim();

/** Aus Zählungen je Domäne die Nutzung je Ansicht (dieselbe Abbildung wie nutzungJeAnsicht). */
export function nutzungAusZaehlung(jeDomaene) {
  const jeAnsicht = {};
  let gezaehlt = 0;
  for (const [dom, roh] of Object.entries(jeDomaene && typeof jeDomaene === "object" ? jeDomaene : {})) {
    const n = Number(roh) || 0;
    if (n <= 0) continue;
    const d = text(dom);
    if (!Object.prototype.hasOwnProperty.call(DOMAENE_ANSICHT, d)) continue;
    const v = DOMAENE_ANSICHT[d];
    if (!v) continue;
    jeAnsicht[v] = (jeAnsicht[v] || 0) + n;
    gezaehlt += n;
  }
  return { gemessen: gezaehlt > 0, jeAnsicht };
}

function summe(a, b) {
  const jeAnsicht = { ...(a.jeAnsicht || {}) };
  for (const [k, n] of Object.entries(b.jeAnsicht || {})) jeAnsicht[k] = (jeAnsicht[k] || 0) + n;
  return { gemessen: !!(a.gemessen || b.gemessen), jeAnsicht };
}

function schalterAus() {
  try { return readFromKarte().verlauf_nutzung === "aus" || verlaufGanzAus(); } catch { return false; }   // HOTFIX 15.11 : le journal entier éteint
}

async function zaehlenAmServer(profil, ohneIds) {
  const m = await import("../supabase.js");
  const { data, error } = await m.supabase.rpc("verlauf_nutzung", {
    p_rolle: profil, p_von: liveGrenze(), p_ohne_ids: ohneIds && ohneIds.length ? ohneIds : null,
  });
  if (error) throw Object.assign(new Error("verlauf_nutzung : " + (error.message || error.code)), { cause: error });
  return data && typeof data === "object" ? data : {};
}

/** Die volle Lesung von heute. */
async function voll(profil) {
  const l = await verlaufListe();
  return nutzungJeAnsicht(Array.isArray(l) ? l : [], profil);
}

/**
 * Die Nutzung je Ansicht für `profil` — dasselbe wie
 * `nutzungJeAnsicht(await verlaufListe(), profil)`, ohne die Fenster-Tabelle zu blättern.
 * Rend `{ gemessen, jeAnsicht, profil }`.
 */
export async function verlaufNutzungLesen(profil) {
  const p = text(profil);
  const mit = (n) => ({ ...n, profil: p });
  if (!p) return mit(await voll(p));
  const modus = verlaufModus();
  const tabelle = modus === "tables";
  const dualEinfuegen = !tabelle && verlaufNurEinfuegen();
  if ((!tabelle && !dualEinfuegen) || schalterAus()) return mit(await voll(p));
  try {
    if (tabelle) return mit(nutzungAusZaehlung(await zaehlenAmServer(p, null)));
    // 'dual' + insert seul : KV (eingefroren) ∪ Tabelle, entdoppelt über die id — wie kvMitTabelle/vereinigen.
    const kv = await verlaufListeKv();
    const kvListe = Array.isArray(kv) ? kv : [];
    // ALLE Ids des KV (nicht nur die eigenen) : `vereinigen` wirft jede Tabellenzeile, deren id der KV hat.
    const ohneIds = [...new Set(kvListe.filter((e) => e && e.id != null).map((e) => String(e.id)))];
    if (ohneIds.length > OHNE_IDS_MAX) return mit(await voll(p));
    const ausKv = nutzungJeAnsicht(kvListe, p);
    const ausTabelle = nutzungAusZaehlung(await zaehlenAmServer(p, ohneIds));
    return mit(summe(ausKv, ausTabelle));
  } catch (e) {
    console.warn("[menue] verlauf_nutzung nicht lesbar — volle Lesung wie bisher", e);
    return mit(await voll(p));
  }
}
