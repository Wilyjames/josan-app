// ============================================================
//  24.12.2026 · A5 — EINE FREIGABE, DIE NOCH NICHT BEIM SERVER IST, IST KEINE FREIGABE.
//
//  Gemessen (zwei Fenster, Server antwortet 503) : `sSet` legt die Karte in die Warteschlange und kehrt ohne Fehler zurück.
//  Der Schirm sagte « 25 Löhne freigegeben », jede Zeile trug 🔒, und der DATEV-Export nahm sie mit ; der Server hatte keine.
//  Hier steht, WELCHE Zeilen noch warten. Der Merker gehört zur Familie `spiegelstand:` (geht beim Abmelden mit) und leert
//  sich, sobald `state:lohnfreigabe` nicht mehr in der Schlange liegt.
//  DIE GLOCKE an den Mitarbeiter wartet mit : wird der Monat inzwischen geschlossen, lehnt der Server die Freigabe ab, und niemand
//  darf « Lohn freigegeben » gelesen haben. Sie geht hinaus, wenn die Freigabe wirklich beim Server steht (feste id : nie doppelt).
// ============================================================
import { useSyncExternalStore } from "react";
import { wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js";
import { ausstehendeSchreibungen, sGet } from "../../lib/storage.js";
import { notificationsRepository } from "../notifications/repository.js";

const KARTE = "state:lohnfreigabe";
const MERKER = "spiegelstand:lohn:freigabe_wartet";
export const FREIGABE_ABGELEHNT_TEXT = "Der Server hat die Freigabe nicht angenommen. Meist ist der Monat inzwischen geschlossen. Die Zeile ist nicht freigegeben.";
export const FREIGABE_IN_SCHLANGE_TEXT = "Noch nicht beim Server. Es wird gesendet, sobald er wieder antwortet. Bis dahin bleibt die Zeile aus dem Export.";

const lesen = () => { try { const o = JSON.parse(localStorage.getItem(MERKER) || "null"); return { zeilen: (o && o.zeilen) || [], glocken: (o && o.glocken) || [] }; } catch { return { zeilen: [], glocken: [] }; } };
const roh = () => lesen().zeilen;

/** Nach dem Schreiben : liegt die Karte in der Schlange, werden diese Zeilen gemerkt, mit ihren Glocken
 *  (`{ k, ts, erneut, n }`). Gibt zurück, ob sie warten. */
export function freigabeWartetMerken(schluessel = [], glocken = []) {
  if (!wartetInSchlange(KARTE)) return false;
  const alt = lesen(), neu = new Set(schluessel);
  try { localStorage.setItem(MERKER, JSON.stringify({ zeilen: [...new Set([...alt.zeilen, ...schluessel])], glocken: [...alt.glocken.filter((g) => !neu.has(g.k)), ...glocken] })); } catch { /* kein Speicher : der Satz sagt es trotzdem */ }
  melden();
  return true;
}
/** Die wartenden Zeilen als Text (sortiert, mit « \n ») : derselbe Stand gibt denselben Wert. */
export function freigabeWartetStand() {
  const l = roh();
  if (!l.length) return "";
  if (!wartetInSchlange(KARTE)) { freigabeGlockenNachholen(); return ""; }
  return [...l].sort().join("\n");
}
/** Hat der Server die wartende Karte ABGELEHNT (Monat zu, kein Recht) ? Dann geht nichts mehr von allein hinaus. */
export function freigabeAbgelehnt() {
  try { return ausstehendeSchreibungen().some((o) => o && o.key === KARTE && /verweigert/.test(String(o.grund))); } catch { return false; }
}
/** Die Schlange ist leer : die Glocken der Zeilen, die beim Server wirklich freigegeben stehen. Der Merker geht zuerst weg (nie zweimal). */
export async function freigabeGlockenNachholen() {
  const { glocken } = lesen();
  try { localStorage.removeItem(MERKER); } catch { return; }
  if (!glocken.length) return;
  try {
    const alle = await sGet(KARTE, {});
    const gehen = glocken.filter((g) => alle && alle[g.k] && alle[g.k].status === "freigegeben" && alle[g.k].freigabeTs === g.ts);
    for (const g of gehen) if (g.erneut) { await notificationsRepository.zurueckziehen(`lohn-freigabe-zurueck:${g.k}`); await notificationsRepository.zurueckziehen(`lohn-freigabe:${g.k}`); }
    if (gehen.length) await notificationsRepository.sendeAlle(gehen.map((g) => g.n));
  } catch (e) { console.warn("[lohn-freigabe] Glocke nachholen", e); }
}
const HOERER = new Set();
const melden = () => { for (const f of HOERER) f(); };
function hoeren(f) {
  HOERER.add(f);
  const uhr = setInterval(() => { if (roh().length) f(); }, 2000);   // die Schlange leert sich von allein, ohne Ereignis für diesen Schirm
  return () => { HOERER.delete(f); clearInterval(uhr); };
}
/** Der Schirm : `stand(schluessel)` → « » (beim Server), « wartet » oder « abgelehnt ». */
export function useFreigabeWartet() {
  const stand = useSyncExternalStore(hoeren, () => { const s = freigabeWartetStand(); return s && freigabeAbgelehnt() ? "!" + s : s; }, () => "");
  const nein = stand.startsWith("!"), zeilen = (nein ? stand.slice(1) : stand).split("\n");
  return (k) => (stand && zeilen.includes(k) ? (nein ? "abgelehnt" : "wartet") : "");
}
