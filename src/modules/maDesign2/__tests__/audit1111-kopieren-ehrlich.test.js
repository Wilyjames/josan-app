// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — Plan, feuille de la Schicht : « SAP-Nr. / Share-ID / A-Nr. kopieren ».
//  Avant : « Kopiert » s'affichait dès l'appel, sans attendre la réponse du presse-papiers — refusé (permission,
//  page pas au premier plan), le MA lisait « Kopiert », collait autre chose, et le refus restait une promesse non
//  attrapée ; sans presse-papiers du tout (contexte non sûr), le bouton ne faisait rien, sans un mot.
//  Règle : « Kopiert » seulement une fois le texte pris ; sinon l'avis de la maison (« Kopieren nicht möglich … »).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { kopieren } from "../plan/planGesten.js";

const mitZwischenablage = (writeText) => vi.stubGlobal("navigator", writeText ? { clipboard: { writeText } } : {});
afterEach(() => vi.unstubAllGlobals());

describe("audit 11.11 · Plan : copier un numéro dit la vérité", () => {
  it("pris par le presse-papiers : « Kopiert », avec le texte exact", async () => {
    const writeText = vi.fn(() => Promise.resolve()); mitZwischenablage(writeText);
    const toast = vi.fn();
    await kopieren(4711, toast);
    expect(writeText).toHaveBeenCalledWith("4711");
    expect(toast.mock.calls).toEqual([["Kopiert"]]);
  });
  it("refusé : jamais « Kopiert », un avis, aucune promesse non attrapée", async () => {
    mitZwischenablage(() => Promise.reject(new Error("NotAllowedError")));
    const toast = vi.fn();
    await expect(kopieren("A-2291", toast)).resolves.toBe(false);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toMatch(/^Kopieren nicht möglich/);
    expect(toast.mock.calls[0][1]).toBe("warn");
  });
  it("sans presse-papiers (contexte non sûr) : le bouton répond quand même", async () => {
    mitZwischenablage(null);
    const toast = vi.fn();
    await expect(kopieren("A-2291", toast)).resolves.toBe(false);
    expect(toast.mock.calls[0][0]).toMatch(/^Kopieren nicht möglich/);
  });
  it("le presse-papiers lève tout de suite : attrapé aussi", async () => {
    mitZwischenablage(() => { throw new Error("boom"); });
    const toast = vi.fn();
    await expect(kopieren("x", toast)).resolves.toBe(false);
    expect(toast.mock.calls[0][1]).toBe("warn");
  });
});
