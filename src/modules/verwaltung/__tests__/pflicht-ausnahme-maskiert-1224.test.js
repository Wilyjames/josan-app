// 24.12.2026 — P1, migration 20261223674000 : sans `dokumente.medizinisch.select`, un type médical arrive sous le nom « Pflichtuntersuchung ». L'exemption de Helfer,
// Bahnerder et SAS se lisait au nom ; le serveur la dit maintenant (`pflichtAusnahme: true`). Tout est inventé.
import { afterEach, describe, expect, it } from "vitest";
import { maPlanbar } from "../logic.js";
import { istPflichtAusnahmeTyp } from "../pflichtAusnahme.js";
import { stufeVon } from "../plansperreFunktion.js";
import { medizinAbwarten, medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../medizinUrteil.js";
import { VERWALTUNG_KEY, verwaltungRepository } from "../repository.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";

const T = (id, name, x) => ({ id, name, kategorie: "medizinisch", pflicht: true, voraussetzungFuerFunktionen: [], ...x });
const OFFEN = [T("ba", "Bahnarzt-Untersuchung"), T("ps", "Psychologische Untersuchung")];
const MASKE = [T("ba", "Pflichtuntersuchung", { pflichtAusnahme: true }), T("ps", "Pflichtuntersuchung", { pflichtAusnahme: true })];
const G25 = T("g", "Pflichtuntersuchung");
const urteil = (typen, fn) => { const p = maPlanbar([], typen, fn, new Date(), null, { maId: "m1" }); return [p.planbar, p.alleFunktionen, p.gesperrteFunktionen]; };
afterEach(() => medizinZuruecksetzen());

describe("nom masqué, exemption gardée", () => {
  it("le champ vaut le nom ; sans Pflicht, ou sans le champ, rien", () => {
    expect(MASKE.map(istPflichtAusnahmeTyp)).toEqual([true, true]); expect(istPflichtAusnahmeTyp(G25)).toBe(false);
    expect(istPflichtAusnahmeTyp({ ...MASKE[0], pflicht: false })).toBe(false); expect(istPflichtAusnahmeTyp({ ...G25, pflichtAusnahme: "true" })).toBe(false);
  });
  it("sans réponse du serveur : chaque fonction se juge comme avec le nom visible ; G 25 ferme toujours Helfer", async () => {
    medizinRpcSetzen(async () => { throw new Error("weg"); }); medizinProfilSetzen("teamleiter");
    for (const lauf of ["unterwegs", "gefallen"]) {
      for (const fn of [["200"], ["250"], ["300"], ["100"], ["100", "200"], []]) expect(urteil(MASKE, fn), `${lauf} ${fn}`).toEqual(urteil(OFFEN, fn));
      expect(urteil(MASKE, ["200"])[0]).toBe(true); expect(urteil(MASKE, ["100"])[0]).toBe(false); expect(urteil([...MASKE, G25], ["200"])[0]).toBe(false);
      await medizinAbwarten();
    }
  });
  it("l'écran « je Funktion » dit la même case", () => { for (const c of ["200", "100"]) expect(stufeVon(MASKE[0], c)).toBe(stufeVon(OFFEN[0], c)); });
  it("un poste au catalogue masqué ne fusionne pas deux types qui portent le même nom, et ne sème rien", async () => {
    setDemo(true); const stand = { dokumentTypen: [...MASKE, G25], maDokumente: [], dokumentTypenPapierkorb: [] }; MEM[VERWALTUNG_KEY] = JSON.parse(JSON.stringify(stand));
    medizinProfilSetzen("teamleiter");
    expect(await verwaltungRepository.dokumentTypenDublettenZusammenfuehren()).toEqual({ zusammengefuehrt: 0, fusionen: [] }); expect(await verwaltungRepository.standardTypenSicherstellen()).toEqual({ angelegt: 0 });
    expect((await sGet(VERWALTUNG_KEY, null)).dokumentTypen.map((t) => t.id)).toEqual(["ba", "ps", "g"]); setDemo(false);
  });
});
