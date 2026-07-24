// Durchführung — le constat APRÈS coup de l'Einsatzplaner (Wortlaut 24.07).
// Les règles décisives : on ne constate qu'une Schicht TERMINÉE, le constat
// est PAR MITARBEITER, et « nicht durchgeführt » doit couper la paie.
import { describe, it, expect } from "vitest";
import {
  dsKey, dwKey, statusVon, eintragVon, istFaellig, arbeitsliste, bilanz, badge,
  wirkungVon, durchMeta, grundLabel,
} from "../logic.js";

const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString(); // lundi
const einsatz = (o = {}) => ({ block: 0, tag: 0, pi: 0, name: "Anna", von: "07:00", bis: "15:00",
  baustelle: "Hafen", ...o });

describe("clés — mêmes que la Bestätigung (même objet référencé)", () => {
  it("dsKey / dwKey", () => {
    expect(dsKey({ block: 2, tag: 3, pi: 1 })).toBe("b2:t3:p1");
    expect(dwKey("20.07-26.07", "Anna")).toBe("20.07-26.07_Anna");
  });
});

describe("istFaellig — on ne constate rien avant la fin de la Schicht", () => {
  it("pendant la Schicht : pas encore constatable", () => {
    expect(istFaellig(einsatz(), MONTAG, new Date("2026-07-20T10:00:00"))).toBe(false);
  });

  it("après la fin : constatable", () => {
    expect(istFaellig(einsatz(), MONTAG, new Date("2026-07-20T16:00:00"))).toBe(true);
  });

  it("service de NUIT (22:00-06:00) : la fin est le LENDEMAIN", () => {
    const nacht = einsatz({ von: "22:00", bis: "06:00" });
    expect(istFaellig(nacht, MONTAG, new Date("2026-07-20T23:30:00"))).toBe(false);
    expect(istFaellig(nacht, MONTAG, new Date("2026-07-21T05:00:00"))).toBe(false);
    expect(istFaellig(nacht, MONTAG, new Date("2026-07-21T07:00:00"))).toBe(true);
  });

  it("sans heure exploitable : fin de journée", () => {
    const ohne = einsatz({ von: "", bis: "" });
    expect(istFaellig(ohne, MONTAG, new Date("2026-07-20T12:00:00"))).toBe(false);
    expect(istFaellig(ohne, MONTAG, new Date("2026-07-21T00:30:00"))).toBe(true);
  });
});

describe("statusVon / eintragVon", () => {
  const state = { "T_Anna": { schichten: { "b0:t0:p0": { st: "nicht_durchgefuehrt", grundId: "krank" } } } };

  it("sans constat → 'offen' (jamais supposé fait)", () => {
    expect(statusVon({}, "T", "Anna", "b0:t0:p0")).toBe("offen");
    expect(statusVon(state, "T", "Bernd", "b0:t0:p0")).toBe("offen");
  });

  it("avec constat → le statut enregistré", () => {
    expect(statusVon(state, "T", "Anna", "b0:t0:p0")).toBe("nicht_durchgefuehrt");
    expect(eintragVon(state, "T", "Anna", "b0:t0:p0").grundId).toBe("krank");
  });

  it("state absent → pas d'exception", () => {
    expect(statusVon(null, "T", "Anna", "b0:t0:p0")).toBe("offen");
  });
});

describe("arbeitsliste — ce que l'Einsatzplaner doit traiter", () => {
  const week = { tag: "T", monday: MONTAG };
  const E = [
    einsatz({ name: "Anna", tag: 0 }),
    einsatz({ name: "Bernd", tag: 0, pi: 1 }),
    einsatz({ name: "Clara", tag: 4 }), // vendredi — pas encore terminé
  ];

  it("seules les Schichten terminées apparaissent", () => {
    const l = arbeitsliste(week, {}, new Date("2026-07-20T18:00:00"), E);
    expect(l.map((z) => z.name)).toEqual(["Anna", "Bernd"]);
  });

  it("le constat est PAR MITARBEITER, pas par chantier", () => {
    const state = { "T_Anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } };
    const l = arbeitsliste(week, state, new Date("2026-07-20T18:00:00"), E);
    expect(l.find((z) => z.name === "Anna").status).toBe("durchgefuehrt");
    expect(l.find((z) => z.name === "Bernd").status).toBe("offen"); // même Schicht !
  });

  it("les non-constatées passent en tête", () => {
    const state = { "T_Anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } };
    const l = arbeitsliste(week, state, new Date("2026-07-20T18:00:00"), E);
    expect(l[0].name).toBe("Bernd");
  });

  it("sans semaine → liste vide, pas d'exception", () => {
    expect(arbeitsliste(null, {}, new Date(), [])).toEqual([]);
  });
});

describe("bilanz / badge", () => {
  const liste = [{ status: "offen" }, { status: "offen" }, { status: "durchgefuehrt" },
    { status: "nicht_durchgefuehrt" }];

  it("compte chaque état", () => {
    expect(bilanz(liste)).toEqual({ faellig: 4, offen: 2, durchgefuehrt: 1, nichtDurchgefuehrt: 1 });
  });

  it("le badge = ce qui reste à constater", () => {
    expect(badge(liste)).toBe(2);
  });
});

describe("wirkungVon — une Schicht non effectuée n'est pas payée", () => {
  it("nicht_durchgefuehrt coupe Lohn, Zuschlag, Kraftstoff et comptage", () => {
    expect(wirkungVon("nicht_durchgefuehrt")).toEqual({
      zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false,
      label: "Nicht durchgeführt",
    });
  });

  it("tous les autres états laissent le calcul d'origine intact", () => {
    expect(wirkungVon("durchgefuehrt")).toBe(null);
    expect(wirkungVon("offen")).toBe(null);
    expect(wirkungVon(undefined)).toBe(null);
  });
});

describe("libellés", () => {
  it("meta connue / inconnue", () => {
    expect(durchMeta("durchgefuehrt").chip).toBe("green");
    expect(durchMeta("quatsch").label).toBe(durchMeta("offen").label);
  });
  it("motif connu / inconnu", () => {
    expect(grundLabel("krank")).toBe("Krank gemeldet");
    expect(grundLabel("bidon")).toBe("");
  });
});
