// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG — DIE FREIGEGEBENE ISTZEIT GILT ALS BESTÄTIGUNG.
//  Entscheid des Inhabers (17.11.2026, Frage 1 = A) : « si le Lohnbuchhaltung met le Istzeit ça doit faire
//  automatiquement toutes les étapes intermédiaires non faites, c.-à-d. bestätigen le Schicht, accepter le
//  Durchführung usw. » Gemessen im Oktober : die Paie zählt unter « nur bestätigt » die meisten Schichten nicht,
//  obwohl ihre Istzeit freigegeben ist.
//  Die Durchführung : eine freigegebene Istzeit hebt die Pforte D2 schon heute (lib/lohn.js#konstatOffen).
//  Die Bestätigung : HIER — unter dem Schalter trägt die Karte der Bestätigungen (statusMap) für jede Zelle mit
//  freigegebener Istzeit (Marke « ok », von und bis) den Stand « bestaetigt » (`durchIst: true`).
//  Schalter lohn:ist_gilt_bestaetigt_1117 (app_config.read_from = "an") ; AUS = die Karte selbst, unverändert.
//  Rein : nichts wird geschrieben — `state:conf` bleibt, wie es ist ; ohne Istzeit ändert sich nichts.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { clean } from "../../lib/format.js";
import { abrechnungVon } from "../zeitbefund/abrechnung.js";
import { zeitbefundFuerEinsatz, zusatzFuerZeitbefund, tagVonEinsatz, sidVonZelle, eKey } from "../zeitbefund/adapter.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";

export const IST_GILT_SCHALTER = "lohn:ist_gilt_bestaetigt_1117";
export function istGiltAn() { return lohnEntscheidAn(IST_GILT_SCHALTER); }

/** Zählt diese Istzeit für die Paie ? Dieselbe Bedingung wie lib/lohn.js#istEinsatz (Marke « ok », von, bis). */
export function istFreigegeben(rec) {
  return !!(rec && typeof rec === "object" && clean(rec.st != null ? rec.st : rec.abgleich) === "ok" && rec.von && rec.bis);
}

/** Die Karte der Bestätigungen, um die freigegebenen Istzeiten ergänzt (Schlüssel = Zelle = Einsatz-id).
 *  AUS, keine Karte (« nur bestätigt » aus) oder keine Istzeit : `statusMap` selbst. */
export function statusMapMitIst(statusMap, ist) {
  if (!istGiltAn() || !(statusMap instanceof Map) || !ist || typeof ist !== "object") return statusMap;
  let out = null;
  for (const [k, rec] of Object.entries(ist)) {
    if (!istFreigegeben(rec)) continue;
    const alt = statusMap.get(k);
    if (alt && alt.st !== "offen") continue;   // Entscheid M6 17.11. 15:13Z : nur « offen » (oder kein Stand) wird gehoben — eine Ablehnung, ein Mensch, gewinnt
    if (!out) out = new Map(statusMap);
    out.set(k, { ...(alt || {}), st: "bestaetigt", durchIst: true });
  }
  return out || statusMap;
}

// ============================================================
//  17.11.2026 · Los C1 — DIE ABRECHNUNG DES LOHN-MANAGERS GILT EBENSO ALS BESTÄTIGUNG.
//  « C'est LUI (le décompte) qui commande la paie » (zeitbefund/abrechnung.js) — aber `zaehltMit` verwarf die
//  nicht bestätigte Schicht, BEVOR die Abrechnung gelesen wurde : 480 Minuten abgerechnet, 0 bezahlt, ohne Signal.
//  Derselbe Entscheid des Inhabers (17.11.) : was die Lohnbuchhaltung an der Zeit entscheidet, holt die Schritte nach.
//  Schalter lohn:abrechnung_gilt_bestaetigt_1117 ; AUS = die Karte selbst. Rein, nichts wird geschrieben.
// ============================================================
export const ABRECHNUNG_GILT_SCHALTER = "lohn:abrechnung_gilt_bestaetigt_1117";
export function abrechnungGiltAn() { return lohnEntscheidAn(ABRECHNUNG_GILT_SCHALTER); }

// ============================================================
//  19.11.2026 · LOHN (M3.paie x30i, décision M3 duez, M6) — LA CASE PAR LE PLAN, PAS PAR L'ORT STOCKÉ.
//  `ort` (weekTag, bi, d, pi) est la place de l'entrée au moment où elle a été écrite ; `pi` bouge dès qu'une ligne
//  est ajoutée ou retirée au-dessus dans le plan, et sous lohn:zb_fremd_schreiben_1118 une Meldung n'y touche plus.
//  La case confirmée par un décompte pouvait donc être celle d'un collègue. Sous la clé lohn:gilt_case_nach_plan_1119,
//  la paie part de chaque Einsatz du PLAN (data.weeks) → son Zeitbefund (zeitbefundFuerEinsatz) → l'entrée du sidecar
//  (zusatzFuerZeitbefund, la même recherche que adapter#mitZusatz : identité exacte, sinon le repli sans sid), et
//  confirme la case de CET Einsatz. Une entrée confirme au plus une case (la première ligne fait foi, clause 311).
//  AUS, ou sans `data.weeks` : le calcul d'aujourd'hui, à l'identique. Rein, nichts wird geschrieben.
// ============================================================
export const GILT_CASE_NACH_PLAN_SCHALTER = "lohn:gilt_case_nach_plan_1119";
export function giltCaseNachPlanAn() { return lohnEntscheidAn(GILT_CASE_NACH_PLAN_SCHALTER); }
const abrechnungZaehlt = (a) => !!a && Number.isInteger(a.minuten) && a.minuten >= 0;
function mitAbrechnungNachPlan(statusMap, Z, weeks) {
  let out = null; const ids = new Set(), eintraege = new Set();
  for (const w of weeks) {
    if (!w || !w.tag) continue;
    for (const e of weekEinsaetze(w)) {
      if (!e || !e.name) continue;
      const zb = zeitbefundFuerEinsatz(e, { weekTag: w.tag, sid: sidVonZelle(w, e.block, e.tag), tagIso: tagVonEinsatz(w, e) });
      if (!zb || !zb.id || ids.has(zb.id)) continue;
      const z = zusatzFuerZeitbefund(zb, Z);
      if (!z || typeof z !== "object" || eintraege.has(z)) continue;
      ids.add(zb.id); eintraege.add(z);
      if (!abrechnungZaehlt(abrechnungVon(z))) continue;
      const k = clean(e.id) || eKey(w.tag, e.block, e.tag, e.pi), alt = statusMap.get(k);
      if (alt && alt.st !== "offen") continue;   // nur « offen » (oder kein Stand) : die Ablehnung eines Menschen gewinnt
      if (!out) out = new Map(statusMap);
      out.set(k, { ...(alt || {}), st: "bestaetigt", durchAbrechnung: true });
    }
  }
  return out || statusMap;
}

/** Die Karte der Bestätigungen, um die Zellen mit einer gültigen Abrechnung (`state:zeitbefunde`) ergänzt.
 *  `data` ({ weeks }) : unter lohn:gilt_case_nach_plan_1119 die Zelle nach dem PLAN gefunden. */
export function statusMapMitAbrechnung(statusMap, zeitbefunde, data = null) {
  if (!abrechnungGiltAn() || !(statusMap instanceof Map) || !zeitbefunde || typeof zeitbefunde !== "object") return statusMap;
  if (giltCaseNachPlanAn() && data && Array.isArray(data.weeks)) return mitAbrechnungNachPlan(statusMap, zeitbefunde, data.weeks);
  let out = null;
  for (const zb of Object.values(zeitbefunde)) {
    const o = zb && zb.ort, a = zb ? abrechnungVon(zb) : null;
    if (!o || !o.weekTag || o.bi == null || o.d == null || o.pi == null || !a || !Number.isInteger(a.minuten) || a.minuten < 0) continue;
    const k = `${o.weekTag}_${o.bi}_${o.d}_${o.pi}`, alt = statusMap.get(k);
    if (alt && alt.st !== "offen") continue;   // nur « offen » (oder kein Stand) : die Ablehnung eines Menschen gewinnt
    if (!out) out = new Map(statusMap);
    out.set(k, { ...(alt || {}), st: "bestaetigt", durchAbrechnung: true });
  }
  return out || statusMap;
}

/** Entscheid M6 (17.11. 15:13Z) : die abgelehnte Schicht mit zählender Istzeit bleibt abgelehnt — und wird dem Lohn
 *  im Prüfassistenten gemeldet (« abgelehnt, aber Istzeit freigegeben »), damit er in der App entscheidet. Nur unter
 *  einem der beiden Schalter. */
export function refusSignalAn() { return istGiltAn() || abrechnungGiltAn(); }
