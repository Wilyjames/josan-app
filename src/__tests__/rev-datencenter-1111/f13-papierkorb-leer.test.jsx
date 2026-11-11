// ============================================================
//  REV-DATENCENTER 1111 · parcours 020 F13 — LE PAPIERKORB VIDE.
//  « 🗑 Papierkorb » sans pièce disait « Noch keine Dokumente vorhanden. »,
//  qui se lit « tout a disparu ». Attendu : « Der Papierkorb ist leer. » ;
//  hors Papierkorb, le mot d'avant.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ dz: {} }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../../modules/datencenter/lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: null, lage: null, zeiger: null, registerFehler: null, refresh: () => {} }),
}));
const { krochenNeu, rendern, mitKlasse, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");

const leerText = () => mitKlasse(rendern(DatencenterView, { data: { weeks: [] }, toast: () => {}, drole: "einsatzleiter" }), "vw-leer").map((n) => textVon(n.el)).join("|");
beforeEach(() => krochenNeu());

describe("F13 · le Papierkorb vide se dit vide", () => {
  it("Papierkorb ouvert, aucune pièce → « Der Papierkorb ist leer. »", () => {
    welt.dz = { papierkorb: true };
    expect(leerText()).toContain("Der Papierkorb ist leer.");
    expect(leerText()).not.toContain("Noch keine Dokumente vorhanden.");
  });
  it("hors Papierkorb, centre vide → « Noch keine Dokumente vorhanden. »", () => {
    welt.dz = { papierkorb: false };
    expect(leerText()).toContain("Noch keine Dokumente vorhanden.");
  });
});
