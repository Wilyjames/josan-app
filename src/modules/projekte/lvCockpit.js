// ============================================================
//  lv-lose L3 (09.11.2026) — la tuile « LV & Nachträge » du GF-Cockpit.
//  Lit les projets, le registre Rechnungsausgang et les validations du
//  LN-Management ; rend null quand AUCUN projet n'a de Lose (la tuile
//  n'apparaît pas : le cockpit d'avant reste à l'identique).
// ============================================================
import { sGet } from "../../lib/storage.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "./logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../ln/rechnungRepository.js";
import { projektLvStand } from "./lvLose.js"; import { trackerAn } from "./trackerEinstellungen.js";
import { schalterAn } from "../../data/backendFlag.js"; import { NACHTRAG_MODELL_SCHALTER, modellProjekt, modellStand } from "./nachtragModell.js";   // M10-C5 D2

export const LV_COCKPIT_QK = ["projekte", "lv-cockpit"];

export async function lvCockpitLesen() {
  // Audit 10.11.2026 (baustelle-ln M2) : les Nachträge aussi — la Menge-NT accordée range l'alarme (lvLose.js).
  const [projekte, reg, zuordnung, nachtraege] = await Promise.all([sGet(PROJEKTE_KEY, []), sGet("state:rechnreg", { rows: [] }), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet(NACHTRAG_KEY, [])]);
  return { projekte: projekte || [], reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
}

export function lvCockpitStand(d) {
  if (!d || !Array.isArray(d.projekte)) return null;
  const mit = d.projekte.filter((p) => p && !p.geloescht && !p.archiviert && Array.isArray(p.lose) && p.lose.length);
  if (!mit.length) return null;
  let lose = 0, alarmLose = 0, alarmPositionen = 0, ueber = 0, knappster = null, knappstePosition = null;
  // A6 (23.12.) : l'alarme vient souvent d'UNE position, pas du budget. Sans elle la tuile disait
  // « 1 Los im Alarm » et, juste dessous, « knappstes Los : 100 % Rest », d'un autre Los.
  const position = (p, l, nr, quote) => {
    if (Number.isFinite(quote) && (!knappstePosition || quote < knappstePosition.restQuote)) knappstePosition = { projekt: p.titel, los: l.projektNr, nr, restQuote: quote };
  };
  mit.forEach((p) => {
    if (schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(p)) {   // M10-C5 D2 : un projet du Nachtrag-Modell se lit dans le modèle (compte au paiement, budget = Σ positions), comme son écran
      modellStand(p, { reg: d.reg, zuordnung: d.zuordnung, nachtraege: d.nachtraege }, { heute: d.heute || "" }).lose.forEach((l) => {
        const k = l.kpi; lose += 1;
        const alarmStatus = /alarm|erschöpft/i.test(String(k.status || ""));
        if (k.posAlarm > 0 || alarmStatus) alarmLose += 1;
        alarmPositionen += k.posAlarm;
        (l.positionen || []).forEach((x) => { if (x && x.gesamt > 0) position(p, l, x.nr, x.restAnteil); });
        if (k.restCt < 0 || (l.positionen || []).some((x) => x && !x.ohneMenge && x.rest < 0)) ueber += 1;
        const rq = k.budgetCt > 0 ? k.restAnteil : null;
        if (rq != null && (!knappster || rq < knappster.restQuote)) knappster = { projekt: p.titel, los: l.projektNr, restQuote: rq };
      });
      return;
    }
    const s = projektLvStand(p, { reg: d.reg, zuordnung: d.zuordnung, nachtraege: d.nachtraege, trackerAn: trackerAn() });   // T51 W6 : AN → le seuil des Parameter du Tracker
    s.lose.forEach((l) => {
      lose += 1;
      if (l.alarm) alarmLose += 1;
      alarmPositionen += l.alarmPositionen.length;
      l.positionen.forEach((x) => { if (x.soll > 0) position(p, l, x.nr, x.rest / x.soll); });
      if (l.budget.stufe === "ueber" || l.alarmPositionen.some((x) => x.stufe === "ueber")) ueber += 1;
      const rq = l.budget.soll > 0 ? l.budget.rest / l.budget.soll : null;
      if (rq != null && (!knappster || rq < knappster.restQuote)) knappster = { projekt: p.titel, los: l.projektNr, restQuote: rq };
    });
  });
  return { projekte: mit.length, lose, alarmLose, alarmPositionen, ueber, knappster, knappstePosition };
}
