// ============================================================
//  24.12.2026 · A5 — EINE FREIGABE, DIE NOCH NICHT BEIM SERVER IST, IST KEINE FREIGABE.
//
//  Gemessen (zwei Fenster, Server antwortet 503) : `sSet` legt die Karte in die Warteschlange und kehrt ohne Fehler zurück.
//  Der Schirm sagte « 25 Löhne freigegeben », jede Zeile trug 🔒, und der DATEV-Export nahm sie mit ; der Server hatte keine.
//  Hier steht, WELCHE Zeilen noch warten. Der Merker lebt wie die Schlange selbst (`ausstand:…`, je Konto) : beim Abmelden bleibt er,
//  für ein anderes Konto zählt er nicht. Vorher hiess er `spiegelstand:…` und ging beim Abmelden weg : wieder angemeldet stand dort
//  « freigegeben », der Export nahm die Zeile mit, und die Glocke kam nie (A6, 24.12). Er leert sich, sobald `state:lohnfreigabe` nicht mehr in der Schlange liegt.
//  DIE GLOCKE an den Mitarbeiter wartet mit : wird der Monat inzwischen geschlossen, lehnt der Server die Freigabe ab, und niemand
//  darf « Lohn freigegeben » gelesen haben. Sie geht hinaus, wenn die Freigabe wirklich beim Server steht (feste id : nie doppelt).
// ============================================================
import { useSyncExternalStore } from "react";
import { wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js";
import { ausstandEintrag, ausstandSenden, ausstandServerBehalten, ausstehendeSchreibungen, kontoAktuell, sGet } from "../../lib/storage.js";
import { notificationsRepository } from "../notifications/repository.js";

const KARTE = "state:lohnfreigabe";
const MERKER = "ausstand:lohnfreigabe_zeilen";
export const FREIGABE_ABGELEHNT_TEXT = "Der Server hat die Freigabe nicht angenommen. Meist ist der Monat inzwischen geschlossen. Die Zeile ist nicht freigegeben.";
export const FREIGABE_IN_SCHLANGE_TEXT = "Noch nicht beim Server. Es wird gesendet, sobald er wieder antwortet. Bis dahin bleibt die Zeile aus dem Export.";

const alleKonten = () => { try { return JSON.parse(localStorage.getItem(MERKER) || "null") || {}; } catch { return {}; } };
const konto = () => kontoAktuell() || "-";
const lesen = () => { const o = alleKonten()[konto()]; return { zeilen: (o && o.zeilen) || [], glocken: (o && o.glocken) || [] }; };
/** Nur das eigene Konto ; `null` nimmt seinen Merker weg. */
const schreiben = (wert) => { const id = konto(), o = { ...alleKonten() }; if (wert) o[id] = wert; else delete o[id]; try { if (Object.keys(o).length) localStorage.setItem(MERKER, JSON.stringify(o)); else localStorage.removeItem(MERKER); return true; } catch { return false; } };
const roh = () => lesen().zeilen;

/** Nach dem Schreiben : liegt die Karte in der Schlange, werden diese Zeilen gemerkt, mit ihren Glocken
 *  (`{ k, ts, erneut, n }`). Gibt zurück, ob sie warten. */
export function freigabeWartetMerken(schluessel = [], glocken = []) {
  if (!wartetInSchlange(KARTE)) return false;
  const alt = lesen(), neu = new Set(schluessel);
  schreiben({ zeilen: [...new Set([...alt.zeilen, ...schluessel])], glocken: [...alt.glocken.filter((g) => !neu.has(g.k)), ...glocken] });   // kein Speicher : der Satz sagt es trotzdem
  for (const k of schluessel) SCHON.delete(k);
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
/** Hält die Schlange die Karte zurück, weil jemand anderes dieselbe Zeile geändert hat ? */
const imKonflikt = () => { try { return ausstehendeSchreibungen().find((o) => o && o.key === KARTE && o.wartetAufBestaetigung) || null; } catch { return null; } };
/** Zeile → wer sie schon freigegeben hatte (nur für diese Sitzung, für den Satz am Schirm). */
const SCHON = new Map();
let klaert = false;
/** Zwei geben dieselbe Person frei : das ist kein Streit. Die Freigabe, die schon beim Server steht, bleibt ; alle anderen Zeilen gehen
 *  hinaus. Steht dort etwas anderes als eine Freigabe (zurückgenommen), entscheidet die Person in der Leiste, wie bisher. */
export async function gleicheFreigabenKlaeren() {
  const e = imKonflikt();
  if (klaert || !e || !e.geparkt || e.geparkt.ursache !== "sensibel") return false;
  klaert = true;
  try {
    const g = await window.storage.get(KARTE), server = JSON.parse((g && g.value) || "{}") || {}, meins = JSON.parse((ausstandEintrag(KARTE) || {}).json || "{}") || {};
    const zeilen = new Set(roh()), fremde = (e.geparkt.felder || []).map((f) => String(f.pfad || ""));
    const beide = Object.keys(meins).filter((k) => server[k] && server[k].freigabeTs !== meins[k].freigabeTs);
    if (!beide.length || !beide.every((k) => zeilen.has(k) && meins[k].status === "freigegeben" && server[k].status === "freigegeben") || !fremde.every((p) => beide.some((k) => p.startsWith(k)))) return false;
    if (!ausstandServerBehalten(KARTE)) return false;
    for (const k of beide) SCHON.set(k, String(server[k].freigegebenVon || ""));
    await ausstandSenden(); melden();
    return true;
  } catch (x) { console.warn("[lohn-freigabe] gleiche Freigabe", x); return false; } finally { klaert = false; }
}
/** Die Schlange ist leer : die Glocken der Zeilen, die beim Server wirklich freigegeben stehen. Der Merker geht zuerst weg (nie zweimal). */
export async function freigabeGlockenNachholen() {
  const { glocken } = lesen();
  if (!schreiben(null)) return;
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
export const FREIGABE_KONFLIKT_TEXT = "Jemand anderes hat eine dieser Zeilen inzwischen geändert. Oben in der Leiste entscheiden: „Meine Eingabe senden“ oder „Gespeicherten Wert behalten“. Bis dahin bleibt die Zeile aus dem Export.";
/** Wer diese Zeile schon freigegeben hatte, als die eigene Freigabe ankam ; sonst leer. */
export const schonFreigegebenVon = (k) => SCHON.get(k) || "";
/** Der Schirm : `stand(schluessel)` → « » (beim Server), « wartet », « abgelehnt » oder « konflikt ». */
export function useFreigabeWartet() {
  const stand = useSyncExternalStore(hoeren, () => { const s = freigabeWartetStand(); if (!s) return s; if (freigabeAbgelehnt()) return "!" + s; if (!imKonflikt()) return s; gleicheFreigabenKlaeren(); return "?" + s; }, () => "");
  const art = { "!": "abgelehnt", "?": "konflikt" }[stand[0]] || "wartet", zeilen = (art === "wartet" ? stand : stand.slice(1)).split("\n");
  return (k) => (stand && zeilen.includes(k) ? art : "");
}
