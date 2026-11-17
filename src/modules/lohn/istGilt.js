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

/** Die Karte der Bestätigungen, um die Zellen mit einer gültigen Abrechnung (`state:zeitbefunde`) ergänzt. */
export function statusMapMitAbrechnung(statusMap, zeitbefunde) {
  if (!abrechnungGiltAn() || !(statusMap instanceof Map) || !zeitbefunde || typeof zeitbefunde !== "object") return statusMap;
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
