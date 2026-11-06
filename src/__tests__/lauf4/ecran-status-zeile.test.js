// ============================================================
//  LAUF 4 · B1 — L'ÉTAT D'UNE LIGNE DE CONFIRMATION SE LIT DANS data-status.
//
//  `bestaetigung.zeile` (SchichtBestaetigung.jsx:72) porte désormais
//  `data-status` = le CODE interne (offen / bestaetigt / abgelehnt / pendeln /
//  geaendert). Le Drehbuch, lui, écrit l'état comme il se LIT (« bestätigt »,
//  « unsicher ») et nomme souvent la ligne dans le vocabulaire du lecteur
//  (`mitarbeiter-schicht-bestaetigen`, ANKER-LECTEUR-V3-TABLE). Le lecteur :
//   ① résout ce nom vers `bestaetigung.zeile` — pour LIRE seulement ;
//   ② traduit l'état attendu en code et le compare à data-status, et à lui
//     seul : un `title` ou un libellé qui contient le mot ne suffit plus.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenPruefen, STATUS_ZEILEN, statusZeile, statusCode } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { FakeBrowser, neueSzene, fakeState } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const vite = { timeoutMs: 200, taktMs: 20 };
const seite = async (zeilen) => {
  const anker = { "bestaetigung.zeile": zeilen.map((z) => ({ tag: "div", text: z.text || "", titel: z.titel, attrs: z.status ? { "data-status": z.status } : {} })) };
  const b = new FakeBrowser({ szenen: { "p-vt2609-m03": neueSzene({ anker }) } });
  const ctx = await b.newContext({ storageState: fakeState("p-vt2609-m03") });
  return await ctx.newPage();
};

describe("B1 · bestaetigung.zeile : zustand comparé à data-status", () => {
  it("la table : un nom traduit, des libellés qui deviennent des codes", () => {
    expect(STATUS_ZEILEN["bestaetigung.zeile"]).toBeTruthy();
    expect(statusZeile("mitarbeiter-schicht-bestaetigen")).toBe("bestaetigung.zeile");
    expect(statusZeile("bestaetigung.zeile")).toBe("bestaetigung.zeile");
    expect(statusZeile("glocke")).toBe(null);
    expect(statusCode("bestaetigung.zeile", "offen")).toBe("offen");
    expect(statusCode("bestaetigung.zeile", "Bestätigt")).toBe("bestaetigt");
    expect(statusCode("bestaetigung.zeile", "unsicher")).toBe("pendeln");
    expect(statusCode("bestaetigung.zeile", "neu zu bestätigen")).toBe("geaendert");
    expect(statusCode("bestaetigung.zeile", "une phrase quelconque")).toBe(null);
  });

  it("{ anker: bestaetigung.zeile, zustand: offen } : data-status décide", async () => {
    const p = await seite([{ status: "bestaetigt", text: "✓ bestätigt" }, { status: "offen", text: "· offen" }]);
    const r = await lesenPruefen(p, { anker: "bestaetigung.zeile", zustand: "offen" }, vite);
    expect(r.ok).toBe(true);
    expect(r.gelesen.zustand.status).toBe("offen");
    const q = await seite([{ status: "bestaetigt", text: "✓ bestätigt" }]);
    expect((await lesenPruefen(q, { anker: "bestaetigung.zeile", zustand: "offen" }, vite)).ok).toBe(false);
  });

  it("le nom traduit mitarbeiter-schicht-bestaetigen lit la même ligne", async () => {
    const p = await seite([{ status: "offen", text: "· offen" }]);
    expect((await lesenPruefen(p, { anker: "mitarbeiter-schicht-bestaetigen", zustand: "offen" }, vite)).ok).toBe(true);
    expect((await lesenPruefen(p, { anker: "mitarbeiter-schicht-bestaetigen", zustand: "abgelehnt" }, vite)).ok).toBe(false);
  });

  it("l'état écrit comme il se lit (« bestätigt », « unsicher ») vaut son code", async () => {
    const p = await seite([{ status: "bestaetigt", text: "✓ bestätigt" }, { status: "pendeln", text: "⏳ unsicher" }]);
    expect((await lesenPruefen(p, { anker: "bestaetigung.zeile", zustand: "bestätigt" }, vite)).ok).toBe(true);
    expect((await lesenPruefen(p, { anker: "bestaetigung.zeile", zustand: "unsicher" }, vite)).ok).toBe(true);
    expect((await lesenPruefen(p, { anker: "bestaetigung.zeile", zustand: "abgelehnt" }, vite)).ok).toBe(false);
  });

  it("un title qui contient le mot ne suffit plus : seul data-status compte", async () => {
    const p = await seite([{ status: "abgelehnt", text: "✕ abgelehnt", titel: "war offen bis gestern" }]);
    expect((await lesenPruefen(p, { anker: "bestaetigung.zeile", zustand: "offen" }, vite)).ok).toBe(false);
  });
});
