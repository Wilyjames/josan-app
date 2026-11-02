// ============================================================
//  R3.3 Einsatzsteuerung — DIE DOPPELBUCHUNG STEHT IM BEFUND.
//
//  27.10.2026 R3.3 Inhaber-Entscheid: eine Person zweimal am selben Tag wird
//  NICHT blockiert, der Hinweis bleibt. Bisher stand er nur als Chip in der
//  Namenszelle (App.jsx « Doppel: 2× ») ; der Befund (Banner der Woche und
//  Schublade der Schicht) schwieg. Jetzt: Ebene B (Hinweis), nie A.
//
//  Fixtures erfunden, keine personenbezogenen Daten.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { befund, wochenBefund, planungsKontext, qualitaetsZeilen, HINWEIS } from "../logic.js";

const TZ = process.env.TZ;
afterEach(() => { process.env.TZ = TZ; });

const sd = { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }, { id: "m2", name: "Eva Muster" }] };
const kontext = () => planungsKontext({ stammdaten: sd, qualis: [] });
const block = (titel, zellen) => ({
  addr: "", titles: Array(7).fill(titel), days: [],
  pers: zellen.map((z) => ({ perDay: [null, z] })),
});
const woche = () => ({
  tag: "17.08-23.08.26", monday: "2026-08-16T22:00:00.000Z",
  blocks: [
    block("Nordstrecke", [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }]),
    block("Südkreuz", [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" },
      { gemeldet: "Eva Muster", maId: "m2", funktion: "SAKRA" }]),
  ],
});

describe("R3.3 · Doppelbuchung im Befund", () => {
  it("der Wochenbefund nennt sie als Hinweis, nicht als Sperre", () => {
    process.env.TZ = "Europe/Berlin";
    const wb = wochenBefund(kontext(), woche());
    const z = qualitaetsZeilen(wb).find((x) => x.code === HINWEIS.DOPPELT);
    expect(z).toBeTruthy();
    expect(z.ebene).toBe("warnung");
    expect(z.anzahl).toBe(2);   // beide Schichten des Tages
    expect(wb.schichten.every((s) => s.erlaubt)).toBe(true);
    // Eva ist nur einmal da: kein Hinweis fuer sie
    expect(JSON.stringify(wb.schichten.flatMap((s) => s.b))).not.toMatch(/Eva Muster/);
  });

  it("die Schicht-Schublade (befund mit woche) nennt sie mit Anzahl und Baustellen", () => {
    const w = woche();
    const posten = w.blocks[0].pers.map((p) => ({ zelle: p.perDay[1], funktion: "SAKRA" }));
    const r = befund(kontext(), { datum: "2026-08-18", tag: 1, baustelle: "Nordstrecke", posten, woche: w });
    const h = r.b.find((x) => x.code === HINWEIS.DOPPELT);
    expect(h).toMatchObject({ wer: "Max Beispiel", zahl: 2, text: "Am selben Tag mehrfach eingeplant" });
    expect(h.baustellen).toEqual(["Nordstrecke", "Südkreuz"]);
    expect(r.erlaubt).toBe(true);
  });
});
