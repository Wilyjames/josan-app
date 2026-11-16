// R3.3 · Koordination — die Ziel-Tonne meldet einen Fehler statt zu schweigen.
// Vorher: `loeschen(z.id, grund)` ohne await/try — ein Refus der Porte (z. B.
// QM, der den Ziele-Tab nur lesend sieht) wurde eine unbehandelte Rejection,
// kein Toast, keine sichtbare Wirkung.
import { describe, it, expect, afterEach } from "vitest";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import * as TB from "../components/TeamleiterBereich.jsx";

afterEach(() => { _frageZuruecksetzen(); });

const antworte = (ok, text) => frageHostSetzen((e) => e.aufloesen(ok, text));

describe("R3.3 — Ziel löschen: Ergebnis wird gemeldet", () => {
  it("ein Refus der Porte wird als Fehler-Toast gezeigt, nicht verschluckt", async () => {
    expect(typeof TB.zielLoeschenMitFrage).toBe("function");
    const ab = antworte(true, "doppelt angelegt");
    const toasts = [];
    const r = await TB.zielLoeschenMitFrage({ id: "z1", titel: "T" },
      async () => { throw new Error("Keine Schreibrechte für Ziele"); },
      (m, art) => toasts.push([m, art]));
    ab();
    expect(r).toBe(false);
    expect(toasts).toEqual([["Keine Schreibrechte für Ziele", "err"]]);
  });

  it("Erfolg: Porte mit Grund aufgerufen und bestätigt; ohne OK nichts", async () => {
    const aufrufe = [];
    const toasts = [];
    let ab = antworte(true, "falsche Abteilung");
    expect(await TB.zielLoeschenMitFrage({ id: "z2", titel: "T" },
      async (id, grund) => { aufrufe.push([id, grund]); },
      (m, art) => toasts.push([m, art]))).toBe(true);
    ab();
    expect(aufrufe).toEqual([["z2", "falsche Abteilung"]]);
    expect(toasts[0][0]).toMatch(/Ziel gelöscht/);
    ab = antworte(false);
    expect(await TB.zielLoeschenMitFrage({ id: "z3" }, async () => { aufrufe.push("x"); })).toBeFalsy();
    ab();
    expect(aufrufe.length).toBe(1);
  });

  it("der Tonnen-Knopf im ZielBlock benutzt die geprüfte Funktion", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/TeamleiterBereich.jsx", import.meta.url), "utf8");
    const block = src.slice(src.indexOf("export function ZielBlock("), src.indexOf("function ZieleTab("));
    expect(block).toMatch(/zielLoeschenMitFrage\(z, loeschen, toast\)/);
  });
});
