// M14 (04.12) F1-quater (e) : le refus « ohne_freigabe » du serveur (20261204100030, liste blanche) a son message dédié.
import { describe, it, expect } from "vitest";
import { reglageFehler, REJEU_TEXT } from "../rejeuReglage.js";

describe("reglageFehler — Schutz (ohne_freigabe)", () => {
  it("22023 « Schutz (ohne_freigabe) » → « Nicht freigegeben … » ; les autres refus restent tels quels", () => {
    expect(REJEU_TEXT.traeger_nicht_freigegeben).toBe("Nicht freigegeben: Schritt erst unter Einstufung als frei markieren");
    const f = "Schutz (ohne_freigabe): dieser Schritt wird nicht verschoben — ein Mensch entscheidet";
    expect(reglageFehler({ code: "22023", fehler: f })).toEqual({ text: REJEU_TEXT.traeger_nicht_freigegeben, gesperrt: false, neuLaden: false });
    const k = "Schutz (kunde): dieser Schritt wird nicht verschoben — ein Mensch entscheidet";
    expect(reglageFehler({ code: "22023", fehler: k }).text).toBe(k);
    expect(reglageFehler({ code: "22023", fehler: "" }).text).toBe(REJEU_TEXT.ungueltig);
    expect(reglageFehler({ code: "55000", fehler: f }).text).toBe(REJEU_TEXT.aus);
  });
});
