// ============================================================
//  A tlca (09.11.2026, audit fonctions) : 161 FAIL « aucun avis n'est parti »
//  sur durchfuehrungRepository.setzen (constat « durchgefuehrt »).
//  TRANCHÉ : oracle trop strict, l'app a raison. La fiche ne déclarait qu'une
//  cloche, sans condition ; la source en a DEUX (repository.js:384 et :466) :
//    · schicht_nicht_durchgefuehrt — seulement si status = nicht_durchgefuehrt ;
//    · schicht_erfasst — seulement si status = durchgefuehrt ET la semaine est
//      envoyée au MA, ou passée (glockeFuerMaGesendet, hotfix 06.11 c).
//  Le juge évalue ces conditions (faelligeGlocke) au lieu de les taire.
//  ① chaque condition se juge ; ② semaine envoyée → la cloche est DUE (le
//  rouge reste possible) ; ③ la fiche porte les deux cloches, chacune avec
//  sa condition ; ④ condition illisible → null (le juge garde son verdict).
//  Mutant : faelligeGlocke qui rend toujours true → ① ROUGE (et banc-spielen ②).
// ============================================================
import { describe, it, expect } from "vitest";
import { faelligeGlocke } from "../../../scripts/v10/lauf4/banc/pruefer.mjs";
import { FAKTEN } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { wKey } from "../../modules/bestaetigung/logic.js";

const TAG = "23.11-29.11.26";
const NAME = "Camille Perrin";
const [NEIN, ERFASST] = FAKTEN["durchfuehrungRepository.setzen"].glocke;
const k = (status, wa = {}, heute = "2026-11-26") => ({
  geste: { tag: heute, eingabe: { status } },
  built: { args: [{ tag: TAG, name: NAME, status }] },
  vor: { mem: { "state:wa": wa } },
});

describe("A tlca · la condition d'une cloche se juge", () => {
  it("① constat positif, semaine non envoyée et en cours : aucune des deux cloches n'est due", () => {
    expect(faelligeGlocke(k("durchgefuehrt"), NEIN)).toBe(false);
    expect(faelligeGlocke(k("durchgefuehrt"), ERFASST)).toBe(false);
    expect(faelligeGlocke(k("nicht_durchgefuehrt"), NEIN)).toBe(true);
    expect(faelligeGlocke(k("nicht_durchgefuehrt"), ERFASST)).toBe(false);
  });
  it("② semaine envoyée (state:wa) ou passée : « Schicht erfasst » est due", () => {
    expect(faelligeGlocke(k("durchgefuehrt", { [wKey(TAG, NAME)]: { gesendet: true } }), ERFASST)).toBe(true);
    expect(faelligeGlocke(k("durchgefuehrt", JSON.stringify({ [wKey(TAG, NAME)]: 1 })), ERFASST)).toBe(true);
    expect(faelligeGlocke(k("durchgefuehrt", {}, "2026-12-05"), ERFASST)).toBe(true);
  });
  it("③ la fiche porte les deux cloches de la source, chacune avec sa condition", () => {
    expect(NEIN).toMatchObject({ typ: "schicht_nicht_durchgefuehrt", wennEingabe: { status: "nicht_durchgefuehrt" } });
    expect(ERFASST).toMatchObject({ typ: "schicht_erfasst", wennEingabe: { status: "durchgefuehrt" }, wennPlanGesendet: true });
    expect(FAKTEN["durchfuehrungRepository.setzen"].glocke).toHaveLength(2);
  });
  it("④ sans tag ni nom à l'appel, la condition du monde est illisible : null", () => {
    expect(faelligeGlocke({ geste: { eingabe: { status: "durchgefuehrt" } }, built: { args: [{}] }, vor: { mem: {} } }, ERFASST)).toBeNull();
  });
});
