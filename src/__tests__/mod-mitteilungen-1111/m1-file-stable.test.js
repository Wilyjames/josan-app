// ============================================================
//  11.11.2026 · audit mod-mitteilungen · M1 — LA FILE NE SE REFAIT PLUS À CHAQUE RENDU.
//
//  Avant : useQuellen rendait un objet NEUF à chaque rendu, et `allow` (App.jsx, `sitzung.menu`) est une liste neuve à
//  chaque rendu de la racine. Tous les mémos tombaient : à chaque frappe dans la recherche de Team › Anfragen, à chaque
//  rendu de l'app, la file entière était relue et retriée, et le besoin d'Unterkunft (4 semaines de plan) et les LN
//  étaient recalculés. Après : mêmes entrées → même file (même identité) ; la MINUTE qui passe la rafraîchit encore.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const welt = { erfasst: [], antworten: {} };
const zaehler = { unterkunft: 0, ln: 0 };
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const echt = await importOriginal();
  const { machUseQuery } = await import("./faux-query.js");
  return { ...echt, useQuery: machUseQuery(welt) };
});
vi.mock("../../modules/unterkunft/ukBedarf.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, neueAnfragen: (...a) => { zaehler.unterkunft += 1; return echt.neueAnfragen(...a); } };
});
vi.mock("../../modules/ln/ausgabeRueckgabe.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, lnAusgabeRueckgabe: (...a) => { zaehler.ln += 1; return echt.lnAusgabeRueckgabe(...a); } };
});

const { spiele, ALLES_LEER, DATA, ANSICHTEN, fertig } = await import("./welt.js");

const JETZT = new Date("2026-11-11T09:00:30Z");
const vorStd = (h) => new Date(+JETZT - h * 3600e3).toISOString();
const wunsch = (id, h) => ({ id, typ: "sonstige", status: "offen", name: "Probe Eins", mitarbeiterId: "ma-1", grund: "Arbeitskleidung", createdAt: vorStd(h) });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  welt.erfasst.length = 0; welt.antworten = ALLES_LEER(); zaehler.unterkunft = 0; zaehler.ln = 0;
});
afterEach(() => { vi.useRealTimers(); });

// `ansichten` et `topics` : une liste NEUVE à chaque rendu, comme `allow` dans App.jsx.
const quelle = () => ({ data: DATA, drole: "master", ansichten: [...ANSICHTEN], schreibRechte: null, msgs: MSGS, topics: ["allgemein"], antraege: ANTRAEGE, lnState: LN, michId: "dp-1" });
const MSGS = []; const LN = {};
const ANTRAEGE = [{ id: "a1", typ: "urlaub", status: "eingereicht", name: "Probe Eins", maId: "ma-1", von: "2026-12-01", bis: "2026-12-05", erstellt: vorStd(3) }];

describe("M1 · mêmes entrées, même file", () => {
  it("useQuellen rend le MÊME objet au rendu suivant (avant : un objet neuf, tous les mémos en aval tombaient)", () => {
    const r = spiele(() => ({ arten: ["antrag", "kraftstoff", "ln", "unterkunft"], drole: "master", michId: "dp-1", marke: 0, data: DATA, msgs: MSGS, antraege: ANTRAEGE, lnState: LN }),
      { runden: 3, haken: "quellen" });
    expect(r).toHaveLength(3);
    expect(r[1]).toBe(r[0]);
    expect(r[2]).toBe(r[0]);
  });

  it("useAnfragen : `zeilen`, `arten` et `zahlen` gardent leur identité quand rien n'a changé — même avec une liste `ansichten` neuve à chaque rendu", () => {
    const r = spiele(quelle, { runden: 3 });
    expect(r[0].zeilen.map((z) => z.id)).toEqual(["antrag:a1"]);
    for (const i of [1, 2]) {
      expect(r[i].zeilen).toBe(r[0].zeilen);
      expect(r[i].arten).toBe(r[0].arten);
      expect(r[i].zahlen).toBe(r[0].zahlen);
    }
  });

  it("les LN ne sont calculés qu'UNE fois pour trois rendus (avant : trois)", () => {
    spiele(quelle, { runden: 3 });
    expect(zaehler.ln).toBe(1);
  });

  it("une source qui change refait la file (la stabilité ne gèle rien)", () => {
    const r = spiele(quelle, { runden: 2, zwischen: () => { welt.antworten.sonstige = fertig({ antraege: [wunsch("s1", 2)] }); } });
    expect(r[0].zeilen.map((z) => z.art)).toEqual(["abwesenheit"]);
    expect(r[1].zeilen.map((z) => z.art).sort()).toEqual(["abwesenheit", "antrag"]);
  });

  it("la minute qui passe refait la file : une demande d'hier soir passe de « Neu » à « Diese Woche » sans aucune autre nouvelle", () => {
    const r = spiele(quelle, { runden: 2, zwischen: () => { vi.setSystemTime(new Date(+JETZT + 22 * 3600e3)); } });
    expect(r[0].zeilen[0].stufe).toBe("frisch");
    expect(r[1].zeilen[0].stufe).toBe("wartet");
    expect(r[1].zeilen[0].prioritaet).toBe(2);
  });

  it("dans la même minute, la file n'est pas refaite", () => {
    const r = spiele(quelle, { runden: 2, zwischen: () => { vi.setSystemTime(new Date(+JETZT + 20e3)); } });
    expect(r[1].zeilen).toBe(r[0].zeilen);
  });
});
