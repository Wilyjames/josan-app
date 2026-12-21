// ============================================================
//  TRAIN 41 · MT-03 / E2 — LA VEILLE DES 14 JOURS N'ÉCRIT QUE CHEZ QUI
//  A LE DROIT D'ÉCRIRE LE MATERIAL.
//  Bloc 22 de MaterialVerfolgung : une Übergabe jamais répondue depuis
//  14 jours est verbuchée « fehlgeschlagen » au nom du « System ». Cet
//  effet part aujourd'hui chez QUICONQUE ouvre l'écran : un Teamleiter en
//  lecture seule (ordre du propriétaire du 24.10) écrit le Fehlschlag.
//  INTERRUPTEUR AUS : `material:fehlschlag_wache_nur_schreiber` — retirer
//  un droit ne se fait jamais sans interrupteur (règle du propriétaire).
//  AUS = l'écran d'aujourd'hui.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => globalThis.__mt03e2 === k }));

const SRC = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const KEY = "material:fehlschlag_wache_nur_schreiber";

beforeEach(() => { globalThis.__mt03e2 = null; });

describe("MT-03 · E2 : l'interrupteur", () => {
  it("AUS par défaut, et EIN seulement sur sa clé", async () => {
    const { fehlschlagWacheNurSchreiberAn, FEHLSCHLAG_WACHE_SCHALTER } = await import("../fehlschlagWache.js");
    expect(FEHLSCHLAG_WACHE_SCHALTER).toBe(KEY);
    expect(fehlschlagWacheNurSchreiberAn()).toBe(false);
    globalThis.__mt03e2 = KEY;
    expect(fehlschlagWacheNurSchreiberAn()).toBe(true);
  });

  it("AUS : l'écran d'aujourd'hui — personne n'est mis de côté, même sans le droit", async () => {
    const { wacheAussetzen } = await import("../fehlschlagWache.js");
    expect(wacheAussetzen(false)).toBe(false);
    expect(wacheAussetzen(true)).toBe(false);
  });

  it("EIN : seul celui qui peut écrire déclenche la veille", async () => {
    const { wacheAussetzen } = await import("../fehlschlagWache.js");
    globalThis.__mt03e2 = KEY;
    expect(wacheAussetzen(false)).toBe(true);
    expect(wacheAussetzen(true)).toBe(false);
  });
});

describe("MT-03 · E2 : l'écran", () => {
  it("l'effet qui appelle fehlschlagVerbuchen porte la garde, et la garde seule", () => {
    const start = SRC.indexOf("fehlgeschlageneKandidaten(bewegungen");
    const effekt = SRC.slice(SRC.lastIndexOf("useEffect(", start), SRC.indexOf("}, [bewegungen]", start));
    expect(effekt).toContain("mat.fehlschlagVerbuchen(");
    expect(effekt).toContain("if (wacheAussetzen(darfIchSchreiben)) return;");
  });
  it("le nom de la clé n'est écrit que dans son module", () => {
    expect(SRC).not.toContain(KEY);
    const MOD = readFileSync(new URL("../fehlschlagWache.js", import.meta.url), "utf8");
    expect(MOD.split(KEY).length - 1).toBe(1);
  });
});
