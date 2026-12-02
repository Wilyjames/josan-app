// ============================================================
//  M9 (02.12) Stundenkonto erklärt (hier : le monde INVENTÉ des bancs stunden-konto-erklaerung-1202).
//  Une personne fictive « MA-T1 » (fiche « ma-t1 », Vertrag 40 h ab 01.01.2026), trois semaines CLOSES avant la semaine
//  de `jetzt` : deux pleines (5 × 8:00 h) et une PARTIELLE (2 × 8:00 h). Toutes avec une Ist confirmée, sauf sous
//  `offen` : le dernier jour de la semaine partielle n'a pas d'Ist (« Ist-Zeit fehlt » ; sous `setDurchfuehrung({})`
//  la paie le retient : « wartet auf Prüfung »). Aucune donnée réelle.
// ============================================================
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { leereZeile } from "../../einsatzsteuerung/logic.js";
import { weekTagFor } from "../../../lib/dates.js";

export const WELT_NAME = "MA-T1";
export const WELT_ID = "ma-t1";
const U = "07:00-15:30";   // 8:00 h netto (30 min Pause)

function woche(monday, tage) {
  const x = emptyBlock(); x.addr = "";
  const r = leereZeile(); x.pers.push(r);
  for (let d = 0; d < tage; d++) {
    x.titles[d] = "BS-900 · Musterstraße";
    Object.assign(x.days[d], { uhrzeit: U, kunde: "Auftraggeber T", anr: "A-0001", status: "Erfolgreich" });
    r.perDay[d] = { funktion: "150 SA", gemeldet: WELT_NAME, abgerechnet: "", auto: "" };
  }
  const mo = monday.toISOString();
  return { tag: weekTagFor(mo), monday: mo, blocks: [x] };
}

/** { data, befund, ohneIst } — `jetzt` : l'heure de l'écran ; `offen` : un jour sans Ist dans la semaine partielle. */
export function kontoWelt(jetzt, { offen = false } = {}) {
  const mo = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
  mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
  const zurueck = (n) => { const d = new Date(mo); d.setDate(d.getDate() - 7 * n); return d; };
  const weeks = [woche(zurueck(3), 5), woche(zurueck(2), 5), woche(zurueck(1), 2)];
  const ist = {}; let ohneIst = null;
  for (const w of weeks) for (const e of weekEinsaetze(w)) ist[e.id] = { von: e.von, bis: e.bis, st: "ok" };
  if (offen) { const e = weekEinsaetze(weeks[2]).find((x) => x.tag === 1); ohneIst = e.id; delete ist[e.id]; }
  const befund = { istFuer: (e) => ist[e.id] || null, fuerEinsatz: () => ({}) };
  const mitarbeiter = { id: WELT_ID, name: WELT_NAME, funktion: "150 SA" };
  const stammdaten = { mitarbeiter: [mitarbeiter], vertragsWochenstunden: { [WELT_ID]: [{ ab: "2026-01-01", stunden: 40 }] } };
  return { data: { weeks, stammdaten }, befund, ohneIst, montage: weeks.map((w) => new Date(w.monday)) };
}
