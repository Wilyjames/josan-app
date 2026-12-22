// fix:lesung_vollstaendig_1222 — l'app retire le « bestätigt » d'une personne krank et l'écrit : la porte en mémoire doit le savoir AUSSITÔT,
// sans relecture. Sinon l'écran ouvert garde l'ancien chiffre (82,5) et le suivant dit 75. Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze, bestaetigungsTorLesen } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository } from "../repository.js";
import { sKey, schnappschuss } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
const B = await import("../../../data/backendFlag.js");

const MA = "Person Eins (erfunden)";
const MA_ID = "ma-tor";
const maId = (n) => (n === MA ? MA_ID : null);
//  Mercredi 04.11 : le lundi 02.11 est PASSÉ, le vendredi 06.11 est À VENIR.
const JETZT = new Date("2026-11-04T09:00:00.000Z");

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Bst Fiktiv";
  for (const d of [0, 4]) b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: "Kunde Fiktiv" };
  const row = mkPers();
  for (const d of [0, 4]) row.perDay[d] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const week = mkWeek();
const meine = () => weekEinsaetze(week).filter((e) => e.name === MA);

/** Absent les deux jours, quelle que soit la date. */
const istAbwesend = () => "Krankmeldung";

/** Les deux Schichten confirmées, par la vraie porte. */
async function alleBestaetigen() {
  for (const e of meine())
    await bestaetigungRepository.antwort({ tag: week.tag, name: MA, maId: MA_ID, schichtKey: sKey(e),
      status: "bestaetigt", grund: null, snap: schnappschuss(e, week.monday), quelle: "app",
      alleSchichten: meine().map((x) => ({ schichtKey: sKey(x), snap: schnappschuss(x, week.monday) })) });
  //  PIEGE DE BANC : `wirk.zaehlt` vient d'une porte de module (`setBestaetigungsTor`)
  //  que SEUL `bestaetigungRepository.list` rearme. Sans cette relecture, le cas herite
  //  de la porte du cas precedent, `zaehlt` reste faux, et le rapprochement ne voit
  //  AUCUN conflit : le banc passerait au vert sans rien avoir mesure.
  await bestaetigungRepository.list(week.tag);
}
const inDerTuer = () => Object.values((bestaetigungsTorLesen() || {}).conf2 || {}).flatMap((w) => Object.values(w.schichten || {})).map((x) => x.st);
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
afterEach(() => { B._readFromFuerBank({}); setDemo(false); });

describe("la porte après l'écriture de l'app", () => {
  it("AN : elle voit la confirmation retirée sans relecture", async () => {
    B._readFromFuerBank({ "fix:lesung_vollstaendig_1222": "an" });
    await alleBestaetigen(); expect(inDerTuer()).toEqual(["bestaetigt", "bestaetigt"]);
    await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt: JETZT });
    expect(inDerTuer()).toEqual(["pendeln", "pendeln"]);
  });
  it("AUS : comme hier, l'ancienne jusqu'à la prochaine lecture", async () => {
    await alleBestaetigen();
    await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt: JETZT });
    expect(inDerTuer()).toEqual(["bestaetigt", "bestaetigt"]);
    await bestaetigungRepository.list(week.tag); expect(inDerTuer()).toEqual(["pendeln", "pendeln"]);
  });
});
