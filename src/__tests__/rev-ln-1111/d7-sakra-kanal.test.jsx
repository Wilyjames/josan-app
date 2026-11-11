// REV-LN 1111 · D7 — Sakra-Kanal : (a) un message de l'Einsatzleitung affichait
// le code brut « einsatzleiter » ; (b) « als gelesen » et l'épinglage partaient
// sans catch — un refus de la porte finissait en `unhandledrejection`, sans un mot.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { alsGelesenLeise, pinUmschalten } from "../../modules/ln/kanalGesten.js";

const MSG = { id: "m1", vonId: "u-el", vonName: "Erna Erfunden", vonRolle: "einsatzleiter", text: "Bitte LN bis Freitag", ts: "2026-11-10T08:00:00.000Z", gepinnt: false };
vi.mock("../../modules/ln/hooks.js", () => ({
  useSakraKanal: () => ({ mitglieder: [], nachrichten: [MSG], gepinnt: [], bilanz: {}, michId: "u-x", darfPinnen: true,
    laedt: false, senden: async () => {}, pinnen: async () => {}, alsGelesen: async () => {} }),
}));
const { default: SakraKanal } = await import("../../modules/ln/components/SakraKanal.jsx");

describe("D7 · Sakra-Kanal", () => {
  it("le rôle de l'Einsatzleitung se lit en mot, pas en code", () => {
    const h = renderToStaticMarkup(<SakraKanal data={{ weeks: [] }} mich={{ id: "u-x", name: "X" }} toast={() => {}} />);
    expect(h).toContain("Erna Erfunden");
    expect(h).toContain("Einsatzleitung");
    expect(h).not.toMatch(/·\s*einsatzleiter\b/);
  });
  it("« als gelesen » qui échoue ne rejette pas (pas d'unhandledrejection)", async () => {
    await expect(alsGelesenLeise({ alsGelesen: async () => { throw new Error("offline"); } })).resolves.toBeNull();
    await expect(alsGelesenLeise({ alsGelesen: () => { throw new Error("sync"); } })).resolves.toBeNull();
  });
  it("épingler refusé : le refus se dit, pas de toast de succès", async () => {
    const toast = vi.fn();
    const ok = await pinUmschalten({ pinnen: async () => { throw new Error("Keine Berechtigung"); } }, MSG, toast);
    expect(ok).toBe(false);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith("Keine Berechtigung", "err");
  });
  it("témoin : épingler réussi → toast de succès", async () => {
    const toast = vi.fn();
    expect(await pinUmschalten({ pinnen: async () => {} }, MSG, toast)).toBe(true);
    expect(toast).toHaveBeenCalledWith("Ans Schwarze Brett des Kanals gepinnt");
  });
});
