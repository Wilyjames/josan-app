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
    if (alt && alt.st === "bestaetigt") continue;
    if (!out) out = new Map(statusMap);
    out.set(k, { ...(alt || {}), st: "bestaetigt", durchIst: true });
  }
  return out || statusMap;
}
