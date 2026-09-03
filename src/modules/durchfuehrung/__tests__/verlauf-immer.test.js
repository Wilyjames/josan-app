// ============================================================
//  Test final 11.08 · DÉFAUT n°62
//  « Le journal du constat de Durchführung était sous condition. »
//
//  L'appel à `logEreignis` vivait sous `if (korrektur)`. Or `korrekturKontext`
//  renvoie `null` dès que le mois n'est PAS clos — donc le cas ORDINAIRE,
//  celui de tous les jours, n'entrait jamais au Verlauf.
//
//  Mesuré en production le 11.08 : constater « nicht durchgeführt » sur la
//  Schicht du 10.08 de FINALTEST-MA-01 a fait tomber sa paie de 277,07 € à
//  135,00 €. Motif obligatoire saisi. Le Verlauf : 90 entrées avant,
//  90 après. Zéro. Et il promet « Jede Entscheidung der App steht hier:
//  wer, wann, was — vorher und nachher, mit Grund ».
//
//  Un constat de Durchführung COMMANDE LA PAIE. Il se journalise toujours.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "10.08-16.08.26";
const SCHICHT = "b0:t0:p0";
const basis = {
  tag: TAG, name: "FINALTEST-MA-01", maId: null, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", schichtDatum: "2026-08-10",
  baustelle: "FINALTEST-BAU-001", datumLabel: "Mo 10.08.26",
};
const journal = async () => await sGet(EVENTLOG_KEY, []);
const durch = async () => (await journal()).filter((x) => x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°62 · mois OUVERT — le constat ordinaire entre AUSSI au Verlauf", () => {
  it("« nicht durchgeführt » laisse une trace — c'est lui qui retire l'argent", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    const e = await durch();
    expect(e.length, "le trou du n°62 : zéro entrée pour un mois ouvert").toBe(1);
    expect(e[0].aktion).toBe("durchfuehrung_nicht_durchgefuehrt");
  });

  it("le Verlauf porte le VORHER et le NACHHER, comme il le promet", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const e = await durch();
    expect(e.length).toBe(2);
    expect(e[0].vorher, "premier constat : rien avant").toBe("offen");
    expect(e[0].nachher).toBe("durchgefuehrt");
    expect(e[1].vorher, "le second doit voir le premier").toBe("durchgefuehrt");
    expect(e[1].nachher).toBe("nicht_durchgefuehrt");
  });

  it("le motif obligatoire n'est pas jeté : il suit dans le Verlauf", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
      notiz: "telefonisch um 06:40 abgemeldet" });
    const e = await durch();
    expect(e[0].grund, "le motif saisi doit être lisible dans le journal")
      .toBe("telefonisch um 06:40 abgemeldet");
  });

  it("sans note libre, le motif choisi sert de motif — pas de trou", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    const e = await durch();
    expect(e[0].grund, "le libellé du motif remplace la note absente").toBeTruthy();
  });

  it("RETIRER un constat est aussi une décision — elle se journalise", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    const e = await durch();
    expect(e.length).toBe(2);
    expect(e[1].aktion).toBe("durchfuehrung_offen");
    expect(e[1].vorher).toBe("nicht_durchgefuehrt");
  });

  it("l'entrée nomme la Schicht — sinon on ne sait pas laquelle", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const [e] = await durch();
    expect(e.ref).toMatchObject({ tag: TAG, name: "FINALTEST-MA-01", schichtKey: SCHICHT });
    expect(e.details).toMatchObject({ baustelle: "FINALTEST-BAU-001" });
  });
});

describe("n°62 · mois CLOS — la correction garde son nom (pas de régression)", () => {
  it("une correction sur mois clos reste `korrektur_`, pas `durchfuehrung_`", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-08", akteur: "Lohnbuchhaltung",
      schnappschuss: { lohn: { brutto: 1000 } } });
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt",
      grundId: "nicht_erschienen", rolle: "einsatzleiter",
      notiz: "Krankmeldung kam erst später" });
    const e = await durch();
    expect(e.length).toBe(1);
    expect(e[0].aktion.startsWith("korrektur_"),
      "le cas clos ne doit pas se noyer dans les constats ordinaires").toBe(true);
    expect(e[0].details.wirktAuf, "elle annonce ce qu'elle fait bouger").toContain("Lohn");
  });
});

describe("n°62 · la règle est la même pour les deux chemins", () => {
  it("ouvert ou clos, une décision laisse TOUJOURS exactement une entrée", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect((await durch()).length, "mois ouvert").toBe(1);

    for (const k of Object.keys(MEM)) delete MEM[k];
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-08", akteur: "Lohnbuchhaltung",
      schnappschuss: { lohn: { brutto: 1000 } } });
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt",
      rolle: "einsatzleiter", notiz: "war doch da" });
    expect((await durch()).length, "mois clos").toBe(1);
  });
});
