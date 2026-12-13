// ============================================================
//  N3 · reste Q2 (13.12.2026), 6.T2 — LE CLASSEMENT DES REMPLAÇANTS NE LIT AUCUN TARIF (clé n3:q2_reste_1213).
//  Décision Z1 (SYNCHRO 13:05) : « aucune donnée de paie individuelle lue », même par la fonction existante.
//   ① le témoin : sans `ohneSatz`, kandidatenBefund appelle bien `rateFor` (l'espion voit l'appel — il n'est pas sourd)
//   ② avec `ohneSatz: true`, `rateFor` n'est JAMAIS appelé, et la liste des candidats est toujours là
//   ③ le chemin de la carte du bureau (einreichenImpaktLaden, clé AN) : remplaçants rangés, `rateFor` jamais appelé
//   ④ AUS / défaut : le score de la maison est inchangé (le paramètre est faux par défaut)
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// L'espion remplace `rateFor` par un témoin qui rend 0 : on compte les appels, aucun barème n'est lu par le banc lui-même.
vi.mock("../../lib/lohn.js", async (orig) => ({ ...(await orig()), rateFor: vi.fn(() => 0) }));

import * as F from "../../data/backendFlag.js";
import { rateFor } from "../../lib/lohn.js";
import { kandidatenBefund, kandidatScore } from "../../lib/planungsAssistent.js";
import { einreichenImpaktLaden } from "../../modules/antraege/einreichenImpaktLesen1213.js";

beforeEach(() => rateFor.mockClear());
afterEach(() => F._readFromFuerBank({}));
const AN = { "n3:q2_reste_1213": "an" };

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (d, name, fn, maId) => ({ perDay: Array.from({ length: 7 }, (_, t) => (t === d ? { funktion: fn, gemeldet: name, abgerechnet: "", auto: "", maId, abMaId: "" } : leer())) });
const woche = () => ({ tag: "KW51", monday: "2026-12-14", blocks: [{
  titles: ["", "", "Bf Talheim", "", "", "", ""], addr: "Bahnhofstr. 1, 74388 Talheim",
  days: Array.from({ length: 7 }, (_, d) => (d === 2 ? { uhrzeit: "06:00-14:00" } : {})), soll: [{ funktion: "300 SAS", anzahl: 2 }],
  pers: [zeile(2, "Lio Fenn", "300 SAS", "t-lio"), zeile(2, "Ina Kessler", "300 SAS", "t-ina")], mat: [] }] });
const T = { id: "t1", typ: "tausch", status: "beantragt", name: "Lio Fenn", mitarbeiterId: "t-lio", grund: "Familienfeier", schichtRef: { weekTag: "KW51", block: 0, tag: 2, pi: 0 } };
const SD = { mitarbeiter: [{ id: "t-lio", name: "Lio Fenn", funktionen: ["300 SAS"], start: "74388 Talheim", stundenlohn: 18 },
  { id: "t-ina", name: "Ina Kessler", funktionen: ["300 SAS"], stundenlohn: 19 },
  { id: "t-ole", name: "Ole Brandt", funktionen: ["300 SAS"], start: "74388 Talheim", stundenlohn: 21 },
  { id: "t-mia", name: "Mia Roth", funktionen: ["300 SAS"], start: "10115 Berlin", stundenlohn: 15 }] };
const LESER = { woche: async () => woche(), unterkuenfte: async () => [], stammdaten: async () => SD, antraege: async () => [], verf: async () => ({}), qualis: async () => [],
  verwaltung: async () => ({ maDokumente: [], dokumentTypen: [], schulungen: [], maFunktionen: {} }), distanz: async () => ({ eintraege: [] }) };
const ctx = () => ({ sd: SD, weeks: [woche()], verfuegbar: () => "" });

describe("① le témoin — l'espion entend rateFor", () => {
  it("sans ohneSatz, le score de la maison lit le tarif", () => {
    kandidatenBefund(woche(), 2, ctx(), { funktion: "300 SAS" });
    expect(rateFor).toHaveBeenCalled();
  });
});

describe("② ohneSatz — aucun tarif lu", () => {
  it("kandidatenBefund avec ohneSatz : rateFor jamais appelé, candidats présents", () => {
    const b = kandidatenBefund(woche(), 2, ctx(), { funktion: "300 SAS", ohneSatz: true });
    expect(rateFor).not.toHaveBeenCalled();
    expect(Array.isArray(b.kandidaten)).toBe(true);
  });
  it("kandidatScore avec ohneSatz : rateFor jamais appelé", () => {
    kandidatScore("Ole Brandt", ctx(), { funktion: "300 SAS", datum: "2026-12-16", ohneSatz: true });
    expect(rateFor).not.toHaveBeenCalled();
  });
});

describe("③ la carte du bureau — clé AN", () => {
  it("einreichenImpaktLaden : remplaçants rangés, rateFor jamais appelé", async () => {
    F._readFromFuerBank(AN);
    const i = await einreichenImpaktLaden(T, { leser: LESER });
    expect(i.ersatz.liste.map((x) => x.name)).toEqual(["Ole Brandt", "Mia Roth"]);
    expect(rateFor).not.toHaveBeenCalled();
  });
});

describe("④ défaut — la maison inchangée", () => {
  it("sans ohneSatz, le score est celui d'avant (tarif compris)", () => {
    const a = kandidatScore("Ole Brandt", ctx(), { funktion: "300 SAS", datum: "2026-12-16" });
    const b = kandidatScore("Ole Brandt", ctx(), { funktion: "300 SAS", datum: "2026-12-16", ohneSatz: false });
    expect(a).toBe(b);
    expect(rateFor).toHaveBeenCalled();
  });
});
