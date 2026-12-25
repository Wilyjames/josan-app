// ============================================================
//  CONCEPT 1 N° 6 (25.12.2026, ZWILLING-SMART-3) — EIN PLANUNGSFALL, DESSEN KONFLIKT WEG IST, SCHLIESST SICH, WENN SEINE STUFE ES SAGT.
//  Schlüssel vernetzung:konflikt_weg_1225 (AUS : kein Auslöser, wie gestern).
//  Der Fall entsteht, wenn eine Person fehlt und trotzdem bestätigt eingeplant ist. Er blieb offen, auch wenn jemand anders schon eingeplant war.
//  Der Fund : diese Person steht an diesem Tag in keiner Schicht mehr, die zählt. Nur das, aus dem frisch gelesenen Plan ; kein Grund der Abwesenheit wird gelesen.
//  Steht sie noch irgendwo an dem Tag, oder ist die Woche nicht gelesen : kein Fund. Im Auftrag steht nur die Nummer des Falls, kein Name.
//  Vor dem Schreiben wird neu gelesen (plafonds1223.js, FUND_NEU_LESEN) ; Rückgängig öffnet den Fall wieder.
// ============================================================
import { gleicherName } from "../../format.js";
import { lesungenGefallenSeitLaden } from "../../lesungGefallen.js";
import { weekEinsaetze } from "../../woche.js";

export const KONFLIKT_WEG_SCHALTER = "vernetzung:konflikt_weg_1225";
const GESTE = "pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen";

/** Rein : steht diese Person an dem Tag des Falls noch in einer Schicht, die zählt ? */
export const nochEingeplant = (fall, woche) => weekEinsaetze(woche).some((e) => e.tag === Number(fall.day) && (e.wirk.zaehlt || e.unbestaetigt) && gleicherName(e.name, fall.name));

/** [{ schluessel, ctx }] ; null : nicht gelesen. */
export async function konfliktWegFunde() {
  const [{ rueckRepository }, { planungRepository }] = await Promise.all([import("../../../modules/bestaetigung/repository.js"), import("../../../data/repositories/planung.js")]);
  const vor = lesungenGefallenSeitLaden(), faelle = await rueckRepository.offeneFaelleAlle(); if (!Array.isArray(faelle)) return null;
  const l = faelle.filter((f) => f.quelle === "abwesenheit" && f.tag && f.name && Number.isInteger(Number(f.day ?? NaN))), wochen = new Map();
  for (const tag of new Set(l.map((f) => f.tag))) wochen.set(tag, await planungRepository.readWeek(tag));
  if (lesungenGefallenSeitLaden() !== vor) return null;
  return l.filter((f) => { const w = wochen.get(f.tag); return w && Array.isArray(w.blocks) && w.blocks.length && !nochEingeplant(f, w); }).map((f) => ({ schluessel: `${GESTE}:${f.id}`, ctx: { id: f.id } }));
}
export const KONFLIKT_WEG_AUSLOESER = Object.freeze({ id: GESTE, geste: GESTE, domaene: "plan", ablauf: "D1.bestaetigung.abwesenheitKonflikt", schritt: "bestaetigung.planungsfallErledigen",
  async finden(cache) { if (!cache.has("plan:konfliktWeg")) cache.set("plan:konfliktWeg", konfliktWegFunde().catch(() => null)); return (await cache.get("plan:konfliktWeg")) || []; } });
