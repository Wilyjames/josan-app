// ============================================================
//  gros-1 (08.12.2026) — les helpers purs de src/lib/fixGros1.js.
//  Monde inventé, aucun nom réel.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { FIX_GROS1, ausgabeGelungen, monatNachbarn, einmal, imFilet, schichtenMitFunktion, kaskadeFehlerText } from "../../lib/fixGros1.js";
import { AUSGABE } from "../../lib/dateiAusgabe.js";

describe("clé", () => {
  it("stamm:fix_gros1_1208", () => expect(FIX_GROS1).toBe("stamm:fix_gros1_1208"));
});

describe("n°6 · ausgabeGelungen — la trace ne suit qu'une sortie réelle", () => {
  it("téléchargé / partagé / ouvert : true, aucun message", async () => {
    const f = vi.fn();
    for (const st of [AUSGABE.GELADEN, AUSGABE.GETEILT, AUSGABE.GEOEFFNET, AUSGABE.GELESEN]) expect(await ausgabeGelungen(Promise.resolve(st), f)).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it("fenêtre de partage annulée : false, aucun message (ce n'est pas une panne)", async () => {
    const f = vi.fn();
    expect(await ausgabeGelungen(Promise.resolve(AUSGABE.ABGEBROCHEN), f)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
  it("rejet rendu par ladeCsv ({ fehler }), rejet nu, aucune pièce : false + message", async () => {
    const f = vi.fn();
    expect(await ausgabeGelungen(Promise.resolve({ fehler: new Error("refus") }), f)).toBe(false);
    expect(await ausgabeGelungen(Promise.reject(new Error("nu")), f)).toBe(false);
    expect(await ausgabeGelungen(Promise.resolve(AUSGABE.NICHTS), f)).toBe(false);
    expect(f).toHaveBeenCalledTimes(3);
    expect(f.mock.calls[0][0].message).toBe("refus");
  });
});

describe("n°10 · monatNachbarn — un mois hors de la barre garde deux flèches", () => {
  const M = ["2026-08", "2026-09", "2026-10", "2026-11"];
  it("mois présent : les voisins d'hier", () => {
    expect(monatNachbarn(M, "2026-09")).toEqual({ vor: "2026-08", nach: "2026-10" });
    expect(monatNachbarn(M, "2026-08")).toEqual({ vor: null, nach: "2026-09" });
    expect(monatNachbarn(M, "2026-11")).toEqual({ vor: "2026-10", nach: null });
  });
  it("mois avant le premier, après le dernier, dans un trou", () => {
    expect(monatNachbarn(M, "2026-03")).toEqual({ vor: null, nach: "2026-08" });
    expect(monatNachbarn(M, "2027-02")).toEqual({ vor: "2026-11", nach: null });
    expect(monatNachbarn(["2026-01", "2026-05"], "2026-03")).toEqual({ vor: "2026-01", nach: "2026-05" });
  });
});

describe("n°18 · einmal — un geste à la fois", () => {
  it("AUS : rend false, rien n'est marqué", () => {
    const z = {};
    expect(einmal(z, false, "pdf", () => 1)).toBe(false);
    expect(z).toEqual({});
  });
  it("AN : le second appel pendant le premier ne fait rien ; libéré ensuite", async () => {
    const z = {}; let laeufe = 0; let fertig;
    const geste = async () => { const g = einmal(z, true, "pdf", () => geste()); if (g) return g; laeufe++; await new Promise((r) => { fertig = r; }); return "ok"; };
    const a = geste(); const b = geste();
    expect(laeufe).toBe(1);
    await b; expect(laeufe).toBe(1);
    fertig(); expect(await a).toBe("ok");
    expect(z).toEqual({});
    const c = geste(); expect(laeufe).toBe(2); fertig(); await c;
  });
  it("AN : une erreur libère aussi", async () => {
    const z = {};
    const geste = async () => { const g = einmal(z, true, "x", () => geste()); if (g) return g; throw new Error("kaputt"); };
    await expect(geste()).rejects.toThrow("kaputt");
    expect(z).toEqual({});
  });
});

describe("n°5 · imFilet — le gestionnaire synchrone a son filet", () => {
  it("AUS : false, l'exception remonterait comme avant", () => {
    expect(imFilet({ an: false }, false, () => { throw new Error("x"); }, () => {})).toBe(false);
  });
  it("AN : l'erreur va au message, le geste rend la main", () => {
    const z = { an: false }; const f = vi.fn(); let tiefe = 0;
    const csv = () => { if (imFilet(z, true, () => csv(), f)) return; tiefe++; throw new Error("ligne mal formée"); };
    expect(() => csv()).not.toThrow();
    expect(tiefe).toBe(1); expect(f).toHaveBeenCalledTimes(1); expect(z.an).toBe(false);
  });
});

describe("n°12 · schichtenMitFunktion", () => {
  it("compte les cases du plan qui portent le code", () => {
    const code = (f) => (/^(\d{3})\b/.exec(String(f)) || [])[1] || null;
    const W = [{ blocks: [{ pers: [{ perDay: [{ funktion: "450 FLAPO" }, { funktion: "100 SI" }, { funktion: "" }] }, { perDay: [{ funktion: "450" }] }] }] }, { blocks: [] }];
    expect(schichtenMitFunktion(W, "450", code)).toBe(2);
    expect(schichtenMitFunktion(W, "", code)).toBe(0);
    expect(schichtenMitFunktion(null, "450", code)).toBe(0);
  });
});

describe("n°2 · kaskadeFehlerText", () => {
  it("nomme le retrait fait ET l'archivage manqué", () => {
    expect(kaskadeFehlerText(new Error("Monat 2026-10 geschlossen"))).toBe("Mitarbeiter entfernt, Dokumente NICHT archiviert: Monat 2026-10 geschlossen");
  });
});
