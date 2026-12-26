// ============================================================
//  Z3 · 26.12.2026 (netz:nicht_warten_1226) — DER BEFUND LIEGT AUF DEM GERÄT, SOBALD GEDRÜCKT WIRD.
//  Gemessen (Tunnel, beladene Maschine, App nach 4 s geschlossen) : « Nicht durchgeführt » war in einem von fünf Läufen nirgends. Vor dem Ablegen fragt der Geste
//  den Plan, den Monat und die Kontrolle ; jede Frage ist begrenzt, zusammen waren sie auf einer langsamen Maschine länger als die Person blieb.
//  Hier : der Druck selbst wird gelegt, synchron, vor jeder Frage ; weg, sobald der Geste fertig ist oder am Schirm ein Nein bekommen hat. Was liegen bleibt, geht beim
//  nächsten Öffnen durch DIESELBE Tür (Rechte, Monat, Plan, Kontrolle), und nur, wenn die Schicht noch so steht, wie die Person sie gesehen hat. Ein Nein dort bleibt
//  mit seinem Grund stehen (BefundWartetHinweis.jsx). Unter der Kontonummer : ein anderes Konto sieht und schickt nichts. AUS : wie bisher.
// ============================================================
import { kontoHier } from "../../lib/letzterStand1225.js";
import { ausstehendeSchreibungen, sGet } from "../../lib/storage.js";
import { folgenWartenAn, nichtsEntschieden } from "./folgenWarten1226.js";
import { DURCH_KEY, dwKey } from "./logic.js";

export const BEFUND_WARTET = "josan:durchfuehrung:befund:warten:";
export const BEFUND_ANDERS_TEXT = "Inzwischen anders festgestellt";
const lager = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
const hoerer = new Set(), hier = new Set();
export const aufBefunde = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
export function befundeHier(uid = kontoHier()) { try { const l = JSON.parse(lager().getItem(BEFUND_WARTET + uid) || "[]"); return uid && Array.isArray(l) ? l : []; } catch { return []; } }
function schreiben(uid, liste) {
  try { if (liste.length) lager().setItem(BEFUND_WARTET + uid, JSON.stringify(liste)); else lager().removeItem(BEFUND_WARTET + uid); } catch { return false; }
  hoerer.forEach((f) => { try { f(); } catch { /* ein geschlossener Schirm */ } }); return true;
}
const weg = (uid, e) => schreiben(uid, befundeHier(uid).filter((x) => x.id !== e.id || x.am !== e.am));   // ein neuerer Druck auf dieselbe Schicht bleibt
export const befundVerwerfen = (id) => { const uid = kontoHier(); return !!uid && schreiben(uid, befundeHier(uid).filter((x) => x.id !== id)); };

/** Ein zweites Fenster holt nicht nach, was hier gerade läuft ; ist dieses Fenster weg, ist auch sein Schloss weg. Ohne Schlösser : erst nach 35 s (länger lebt kein Geste). */
const schloesser = () => (typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function" ? navigator.locks : null);
const SCHLOSS = (id) => "josan-befund:" + id, OHNE_SCHLOSS_MS = 35000;

/** Der Druck wird gelegt, dann läuft `tun(args)`. `gesehen` : der Stand, den die Person vor sich hatte. */
export async function befundZuerstLegen(args, gesehen, tun) {
  const uid = folgenWartenAn() ? kontoHier() : null; if (!uid) return tun(args);
  const e = { id: `${dwKey(args.tag, args.name)}|${args.schichtKey}`, am: new Date().toISOString(), gesehen: gesehen || "offen", args };
  if (!schreiben(uid, [...befundeHier(uid).filter((x) => x.id !== e.id), e])) return tun(args);
  hier.add(e.id); const s = schloesser(); let auf = () => {}; if (s) s.request(SCHLOSS(e.id), () => new Promise((ok) => { auf = ok; })).catch(() => {});
  try { const r = await tun(args); weg(uid, e); return r; }
  catch (x) { if (gegangen()) bald(3000); else weg(uid, e); throw x; }   // das Nein steht am Schirm, Grund und Notiz stehen noch da ; ist die Person schon weg, hat es niemand gesehen : der Druck bleibt liegen
  finally { hier.delete(e.id); auf(); if (s) setTimeout(() => auf(), 1000); }
}

async function eines(uid, e) {
  if (ausstehendeSchreibungen().some((x) => !x.wartetAufBestaetigung && String(x.key).endsWith(DURCH_KEY))) return false;   // der Befund kann schon in der Schlange liegen : sie zuerst
  const s = await sGet(DURCH_KEY, {}), da = (((s && s[dwKey(e.args.tag, e.args.name)]) || {}).schichten || {})[e.args.schichtKey], st = (da && da.st) || "offen";
  const txt = (x) => String(x || "").trim(), schon = st === e.args.status && (st !== "nicht_durchgefuehrt" || (txt(da.grundId) === txt(e.args.grundId) && txt(da.notiz) === txt(e.args.notiz)));
  if (schon) { weg(uid, e); return true; }
  try {
    if (st !== e.gesehen) throw new Error(BEFUND_ANDERS_TEXT);
    const { durchfuehrungAbschliessen } = await import("../../lib/befehle.metier.js");
    await durchfuehrungAbschliessen({ ...e.args, gesehen: e.gesehen }); weg(uid, e); return true;
  } catch (x) {
    if (nichtsEntschieden(x)) return false;
    schreiben(uid, befundeHier(uid).map((y) => (y.id === e.id && y.am === e.am ? { ...y, fehler: String((x && x.message) || "Nicht gespeichert").slice(0, 200) } : y))); return true;
  }
}
const gegangen = () => typeof document !== "undefined" && document.visibilityState === "hidden";
let lauf = null, uhr = null, runde = 0;
/** Alles, was liegen blieb. Rend `false`, solange etwas wartet. */
export function befundeNachholen() {
  if (!lauf) lauf = (async () => {
    const uid = kontoHier(), s = schloesser(); let ruhig = true;
    for (const e of befundeHier(uid)) {
      if (e.fehler || hier.has(e.id)) continue;
      if (!s && Date.now() - new Date(e.am).getTime() < OHNE_SCHLOSS_MS) { ruhig = false; continue; }
      const ok = s ? await s.request(SCHLOSS(e.id), { ifAvailable: true }, (frei) => (frei ? eines(uid, e) : false)) : await eines(uid, e);
      if (!ok) ruhig = false;
    }
    return ruhig;
  })().finally(() => { lauf = null; });
  return lauf;
}
function bald(ms) {
  if (uhr) return;
  uhr = setTimeout(async () => { uhr = null; const ruhig = typeof navigator !== "undefined" && navigator.onLine === false ? false : await befundeNachholen().catch(() => false);
    if (ruhig) runde = 0; else { runde += 1; bald(Math.min(5000 * 2 ** runde, 60000)); } }, ms);
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function" && !(import.meta.env && import.meta.env.MODE === "test")) {
  const los = () => { if (befundeHier().some((e) => !e.fehler)) bald(3000); }; window.addEventListener("online", los); los();
}
