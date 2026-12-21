// ============================================================
//  FAUTE-A2-modules-06 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  Le progrès du Tutorial (`josan:tutorial:fortschritt`, lauf.js) et le
//  « déjà proposé » des pages (`josan:tutorial:angeboten-seiten`, seiten.js)
//  sont gardés par APPAREIL. Décision du 22.10 (c), écrite dans
//  lib/geraete-konto.js : l'état d'affichage se range PAR COMPTE, SUR
//  L'APPAREIL. Tablette partagée : le 2e MA voit le progrès du 1er.
//
//  Exigence : les deux écrans (TutorialAnstoss, TutorialHost) lisent et
//  écrivent par le magasin du COMPTE (`tutorialSpeicher` de geraete-konto),
//  et le compte suivant n'hérite de rien ; le revenant retrouve le sien.
//  Le banc joue le vrai module sur un magasin simulé (comme r24-06).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

function magasin() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

let LOCAL, konto, gk, lauf, seiten;
beforeEach(async () => {
  vi.resetModules();
  LOCAL = magasin(); konto = null;
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("window", { localStorage: LOCAL, storage: { kontoId: () => konto } });
  LOCAL.setItem("sb-josan-auth-token", "jeton-de-banc");
  gk = await import("../../geraete-konto.js");
  lauf = await import("../lauf.js");
  seiten = await import("../seiten.js");
});

const lire = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

describe("FAUTE-A2-modules-06 · le Tutorial se range par compte, sur l'appareil", () => {
  it("ROUGE : geraete-konto fournit le magasin du compte pour le Tutorial", () => {
    expect(typeof gk.tutorialSpeicher).toBe("function");
  });
  it("ROUGE : le progrès du 1er compte n'est pas montré au 2e, et lui revient", () => {
    const sp = gk.tutorialSpeicher && gk.tutorialSpeicher(LOCAL);
    expect(sp).toBeTruthy();
    konto = "konto-a";
    lauf.fortschrittMerken(sp, "kap-1", { jetzt: "2026-11-13T05:00:00Z" });
    expect(lauf.fortschrittLesen(sp)).toEqual({ "kap-1": { gesehen: 1, zuletzt: "2026-11-13T05:00:00Z" } });
    konto = "konto-b";
    expect(lauf.fortschrittLesen(sp)).toEqual({});
    konto = "konto-a";
    expect(lauf.fortschrittLesen(sp)["kap-1"].gesehen).toBe(1);
  });
  it("ROUGE : « déjà proposé » d'une page vaut pour un compte, pas pour le poste", () => {
    const sp = gk.tutorialSpeicher && gk.tutorialSpeicher(LOCAL);
    expect(sp).toBeTruthy();
    konto = "konto-a";
    expect(seiten.seiteAngebotenMerken(sp, "seite-x")).toBe(true);
    expect(seiten.seiteAngeboten(sp, "seite-x")).toBe(true);
    konto = "konto-b";
    expect(seiten.seiteAngeboten(sp, "seite-x")).toBe(false);
  });
  it("ROUGE : les deux écrans passent par ce magasin", () => {
    expect(lire("../../../modules/tutorial-integriert/TutorialAnstoss.jsx")).toMatch(/tutorialSpeicher\(/);
    expect(lire("../../../modules/tutorial/TutorialHost.jsx")).toMatch(/tutorialSpeicher\(/);
  });
});
