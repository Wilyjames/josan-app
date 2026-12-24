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
import { logEreignis } from "../../lib/verlauf.js";
import { ausstandEintrag, ausstehendeSchreibungen, refusText, sGet } from "../../lib/storage.js";
import { notificationsRepository } from "../notifications/repository.js";

const KARTE = "state:lohnfreigabe";
const MERKER = "spiegelstand:lohn:freigabe_wartet";
export const FREIGABE_ABGELEHNT_TEXT = "Der Server hat die Freigabe nicht angenommen. Meist ist der Monat inzwischen geschlossen. Die Zeile ist nicht freigegeben.";
export const FREIGABE_IN_SCHLANGE_TEXT = "Noch nicht beim Server. Es wird gesendet, sobald er wieder antwortet. Bis dahin bleibt die Zeile aus dem Export.";

const lesen = () => { try { const o = JSON.parse(localStorage.getItem(MERKER) || "null"); return { zeilen: (o && o.zeilen) || [], glocken: (o && o.glocken) || [], abgelehnt: (o && o.abgelehnt) || [] }; } catch { return { zeilen: [], glocken: [], abgelehnt: [] }; } };
const roh = () => lesen().zeilen;

/** Nach dem Schreiben : liegt die Karte in der Schlange, werden diese Zeilen gemerkt, mit ihren Glocken
 *  (`{ k, ts, erneut, n }`). Gibt zurück, ob sie warten. */
export function freigabeWartetMerken(schluessel = [], glocken = []) {
  if (!wartetInSchlange(KARTE)) return false;
  const alt = lesen(), neu = new Set(schluessel);
  try { localStorage.setItem(MERKER, JSON.stringify({ zeilen: [...new Set([...alt.zeilen, ...schluessel])], glocken: [...alt.glocken.filter((g) => !neu.has(g.k)), ...glocken], abgelehnt: alt.abgelehnt.filter((k) => !neu.has(k)) })); } catch { /* kein Speicher : der Satz sagt es trotzdem */ }
  melden(); beobachten();
  return true;
}
/** Die wartenden Zeilen als Text (sortiert, mit « \n ») : derselbe Stand gibt denselben Wert. */
export function freigabeWartetStand() {
  const l = roh();
  if (!l.length) return "";
  if (!wartetInSchlange(KARTE)) { freigabeGlockenNachholen(); return ""; }
  if (freigabeAbgelehnt()) ablehnungNotieren();
  return [...l].sort().join("\n");
}
/** Hat der Server die wartende Karte ABGELEHNT (Monat zu, kein Recht) ? Dann geht nichts mehr von allein hinaus. */
export function freigabeAbgelehnt() {
  try { return ausstehendeSchreibungen().some((o) => o && o.key === KARTE && /verweigert/.test(String(o.grund))); } catch { return false; }
}
/** Der Grund, wie der Server ihn nannte (« Der Monat ist abgeschlossen ») ; leer, wenn er keinen nannte. */
export function freigabeAblehnGrund() {
  try { return refusText(ausstandEintrag(KARTE)); } catch { return ""; }
}
/** Der Satz am Schirm : mit dem wahren Grund, sonst der allgemeine. */
export function freigabeAbgelehntSatz(tt = (x) => x) {
  const g = freigabeAblehnGrund();
  return g ? `${tt("Der Server hat die Freigabe nicht angenommen")}: ${tt(g)}. ${tt("Die Zeile ist nicht freigegeben.")}` : tt(FREIGABE_ABGELEHNT_TEXT);
}
const wer = (k, r) => ({ monat: (r && r.monat) || k.slice(0, 7), mitarbeiterId: (r && r.mitarbeiterId) || null, name: (r && r.name) || null });
const nichtAngenommen = (k, r, grund) => logEreignis({ domaene: "lohn", aktion: "lohn_freigabe_nicht_angenommen", ref: k, vorher: "freigegeben", nachher: "nicht freigegeben", grund, details: wer(k, r) }).catch((e) => console.warn("[lohn-freigabe] Verlauf", e));
const dochAngenommen = (k, r) => logEreignis({ domaene: "lohn", aktion: "lohn_freigabe_angenommen", ref: k, vorher: "nicht freigegeben", nachher: "freigegeben", details: wer(k, r) }).catch((e) => console.warn("[lohn-freigabe] Verlauf", e));
/** Die Eingabe, die wartet oder die der Server zurückwies (sie liegt dann beiseite). */
const eingabe = () => { try { return JSON.parse((ausstandEintrag(KARTE) || {}).json || "{}") || {}; } catch { return {}; } };
/** Der Verlauf sagte « Lohn freigegeben (wartet auf den Server) ». Lehnt der Server ab, steht darunter eine zweite Zeile : je Lohn einmal,
 *  mit dem Grund. Nichts wird gelöscht ; der Merker hält fest, dass es gesagt ist. */
export function ablehnungNotieren() {
  const s = lesen();
  const neu = s.zeilen.filter((k) => !s.abgelehnt.includes(k));
  if (!neu.length) return;
  const grund = freigabeAblehnGrund() || "vom Server abgelehnt";
  try { localStorage.setItem(MERKER, JSON.stringify({ ...s, abgelehnt: [...s.abgelehnt, ...neu] })); } catch { return; }   // zuerst der Merker : nie zweimal
  const karte = eingabe();
  for (const k of neu) nichtAngenommen(k, karte[k], grund);
}
/** Manche Ablehnung legt die Eingabe gleich beiseite (Schlange leer, Server ohne Freigabe) : dieselbe Zeile im Verlauf. */
async function beiseiteNotieren(s) {
  const weg = eingabe();
  const fraglich = s.glocken.filter((g) => !s.abgelehnt.includes(g.k) && weg[g.k] && weg[g.k].freigabeTs === g.ts);
  if (!fraglich.length) return;
  try {
    const alle = (await sGet(KARTE, {})) || {}, grund = freigabeAblehnGrund() || "vom Server abgelehnt";
    for (const g of fraglich) if (!alle[g.k] || (alle[g.k].status !== "freigegeben" && alle[g.k].status !== "zurückgenommen")) nichtAngenommen(g.k, weg[g.k], grund);
  } catch (e) { console.warn("[lohn-freigabe] Verlauf", e); }
}
/** Nach der Ablehnung doch hinaus (Monat wieder offen, « Erneut versuchen ») : auch das steht im Verlauf. Verworfen : keine Zeile. */
async function angenommenNotieren(zeilen, glocken) {
  try {
    const alle = await sGet(KARTE, {});
    for (const k of zeilen) { const g = glocken.find((x) => x.k === k), r = alle && alle[k]; if (r && r.status === "freigegeben" && (!g || r.freigabeTs === g.ts)) dochAngenommen(k, r); }
  } catch (e) { console.warn("[lohn-freigabe] Verlauf nachholen", e); }
}
/** Der Schirm « Lohn » ist vielleicht schon zu : solange etwas wartet, schaut die App selbst nach. */
let wache = null;
function beobachten() {
  if (wache || typeof window === "undefined") return;
  wache = setInterval(() => { if (!roh().length || !freigabeWartetStand()) { clearInterval(wache); wache = null; } }, 5000);
}
/** Die Schlange ist leer : die Glocken der Zeilen, die beim Server wirklich freigegeben stehen. Der Merker geht zuerst weg (nie zweimal). */
export async function freigabeGlockenNachholen() {
  const s = lesen(), { glocken, abgelehnt } = s;
  try { localStorage.removeItem(MERKER); } catch { return; }
  await beiseiteNotieren(s);
  if (abgelehnt.length) await angenommenNotieren(abgelehnt, glocken);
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
