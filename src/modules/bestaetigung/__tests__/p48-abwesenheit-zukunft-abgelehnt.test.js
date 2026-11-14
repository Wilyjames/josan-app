// ============================================================
//  P3 P48 (= P1 P44) · train 41 — UNE ABSENCE SUR UN JOUR À VENIR N'EST PAS
//  UNE INCERTITUDE.
//
//  AUJOURD'HUI. `abwesenheitAbgleichen` repasse en « pendeln » (noch unsicher)
//  TOUTE Zuweisung verte que l'absence percute — le jour passé comme le jour à
//  venir. Pour un jour PASSÉ c'est juste : l'Einsatzleitung tranche après coup
//  (S053). Pour un jour À VENIR, c'est une question dont la réponse est déjà
//  connue : l'homme ne viendra pas. La Schicht reste à moitié promise, elle ne
//  tombe pas dans la liste des « abgelehnte » du board, et personne ne cherche
//  de remplaçant.
//
//  CE QUE LE LOT CHANGE, sous `abwesenheit:kollision_zukunft_abgelehnt` (AUS) :
//  le conflit d'un jour À VENIR écrit « abgelehnt » au lieu de « pendeln ».
//  Le jour passé et le jour même ne bougent pas.
//
//  Données inventées. Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF2_KEY } from "../repository.js";
import { sKey, wochenStatus, schnappschuss } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
const B = await import("../../../data/backendFlag.js");
const { P48_SCHALTER } = await import("../absenz.js");

const MA = "Dorian Hellmann (fiktiv)";
const MA_ID = "ma-p48";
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
const parTag = (d) => meine().find((e) => e.tag === d);

/** Absent les deux jours, quelle que soit la date. */
const istAbwesend = () => "Krankmeldung";

const an = () => B._readFromFuerBank({ [P48_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});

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
  await statusVon();
}
const statusVon = async () => {
  const { conf, conf2 } = await bestaetigungRepository.list(week.tag);
  return wochenStatus(week, conf, conf2);
};

beforeEach(async () => { for (const x of Object.keys(MEM)) delete MEM[x]; setDemo(true); _resetDemo(); aus(); });
afterEach(() => { B._readFromFuerBank(null); setDemo(false); });

describe("P3 P48 · une absence sur un jour à venir", () => {
  it("les deux Schichten partent bien de « bestaetigt »", async () => {
    await alleBestaetigen();
    const s = await statusVon();
    for (const e of meine()) expect((s.get(e.id) || {}).st, `jour ${e.tag}`).toBe("bestaetigt");
  });

  it("AUS (défaut) : le jour à venir repasse en « pendeln », comme aujourd'hui", async () => {
    await alleBestaetigen();
    await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt: JETZT });
    const s = await statusVon();
    expect((s.get(parTag(4).id) || {}).st, "vendredi 06.11, à venir").toBe("pendeln");
    expect((s.get(parTag(0).id) || {}).st, "lundi 02.11, passé").toBe("pendeln");
  });

  it("AN : le jour À VENIR passe « abgelehnt », et il garde son motif", async () => {
    an();
    await alleBestaetigen();
    await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt: JETZT });
    const s = await statusVon();
    const e = s.get(parTag(4).id) || {};
    expect(e.st, "vendredi 06.11, à venir").toBe("abgelehnt");
    expect(String(e.grund || ""), "le motif dit l'absence et sa date").toMatch(/Krankmeldung/);
  });

  it("AN : le jour PASSÉ reste « pendeln » — l'Einsatzleitung tranche après coup", async () => {
    an();
    await alleBestaetigen();
    await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt: JETZT });
    const s = await statusVon();
    expect((s.get(parTag(0).id) || {}).st, "lundi 02.11, passé").toBe("pendeln");
  });

  it("AN : le jour MÊME reste « pendeln » — la journée est commencée", async () => {
    an();
    await alleBestaetigen();
    //  Mercredi 04.11 n'a pas de Schicht ici : on juge le lundi en se plaçant CE lundi-là.
    await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt: new Date("2026-11-02T09:00:00.000Z") });
    const s = await statusVon();
    expect((s.get(parTag(0).id) || {}).st, "lundi 02.11, le jour même").toBe("pendeln");
  });

  it("l'interrupteur est AUS par défaut et AN sur « an »", () => {
    aus(); expect(B.schalterAn(P48_SCHALTER)).toBe(false);
    an();  expect(B.schalterAn(P48_SCHALTER)).toBe(true);
  });
});
