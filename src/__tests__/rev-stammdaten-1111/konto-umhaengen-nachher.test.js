// ============================================================
//  REVUE STAMMDATEN · 11.11.2026 — « Konto umhängen » : le serveur a
//  changé le compte de fiche, puis la relecture de la liste (`nachher` =
//  loadKonten) échoue (réseau). Avant : « Konto umgehängt » PUIS l'erreur
//  de relecture en avertissement, le geste rendait false — l'écran restait
//  ouvert et invitait à refaire un geste déjà fait. Attendu : vrai, un seul
//  toast de succès. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontoUmhaengenAusfuehren } from "../../modules/stammdaten/kontoUmhaengen.js";

const konto = { id: "u-1", email: "testkonto@example.invalid", role: "mitarbeiter", mitarbeiter_id: "ma-alt" };
const von = { id: "ma-alt", name: "Alt, Erfunden" };
const ziel = { id: "ma-neu", name: "Neu, Erfunden" };

describe("Revue Stammdaten · Konto umhängen : relecture en échec ≠ geste en échec", () => {
  for (const [titel, nachher] of [
    ["nachher rejette", async () => { throw new Error("Failed to fetch"); }],
    ["nachher jette synchrone", () => { throw new Error("kaputt"); }],
  ]) it(titel, async () => {
    const toasts = []; const rufe = [];
    const ok = await kontoUmhaengenAusfuehren({ konto, von, ziel, frage: async () => true,
      callAdmin: async (b) => { rufe.push(b); return { ok: true }; },
      toast: (m, art) => toasts.push([m, art || "ok"]), nachher });
    expect(ok).toBe(true);
    expect(rufe).toHaveLength(1);
    expect(toasts).toEqual([["Konto umgehängt auf Neu, Erfunden", "ok"]]);
  });

  it("le refus du serveur reste un échec dit", async () => {
    const toasts = [];
    const ok = await kontoUmhaengenAusfuehren({ konto, von, ziel, frage: async () => true,
      callAdmin: async () => { throw new Error("Ziel hat bereits ein Konto"); },
      toast: (m, art) => toasts.push([m, art]), nachher: async () => {} });
    expect(ok).toBe(false);
    expect(toasts).toEqual([["Ziel hat bereits ein Konto", "warn"]]);
  });
});
