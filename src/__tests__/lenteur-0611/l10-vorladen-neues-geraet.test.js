// ============================================================
//  LENTEUR 06.11 · POINT 10 — APPAREIL NEUF : LE PRÉCHARGEMENT N'ATTEND PLUS LE PROFIL.
//  Mesure (boot-zeit local, 4940c13b4) : ma_schlank AN + aucune rôle mémorisée
//  → vorladenZiel() = null → ni la Maske ni le jeton ne préchargent ; App et
//  `geteilt` attendent le profil. MA 390 +638 ms, Dispo desktop +0,9 à +1,1 s.
//  Décision du coordinateur : sans rôle mémorisée, d'après l'écran — étroit
//  (seuil de la mise en page MA, ≤ 620 px) → « ma », large → « app ». Jamais null.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { vorladenZiel, MA_TELEFON_MEDIA } from "../../lib/maSchlank.js";
import { TELEFON_HOCH } from "../../lib/planung/dispoReihenfolge.js";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const STYLES = fs.readFileSync(path.join(ROOT, "src/styles.js"), "utf8");

afterEach(() => { vi.unstubAllGlobals(); });
const ecran = (schmal) => vi.stubGlobal("matchMedia", (q) => ({ matches: schmal && q === MA_TELEFON_MEDIA, media: q }));

describe("lenteur 10 · vorladenZiel sur un appareil neuf", () => {
  it("le seuil est celui de la mise en page MA (620 px : TELEFON_HOCH, et la tablette .maapp commence à 621 px)", () => {
    expect(MA_TELEFON_MEDIA.replace(/\s/g, "")).toBe(TELEFON_HOCH.replace(/\s/g, ""));
    expect(MA_TELEFON_MEDIA.replace(/\s/g, "")).toBe("(max-width:620px)");
    expect(STYLES).toMatch(/@media \(min-width:621px\) and \(max-width:1024px\)\{\.maapp\{/);
  });
  it("sans rôle mémorisée : écran étroit → « ma », écran large → « app »", () => {
    expect(vorladenZiel({ an: true, letzteRolle: null, schmal: true })).toBe("ma");
    expect(vorladenZiel({ an: true, letzteRolle: null, schmal: false })).toBe("app");
  });
  it("par défaut, l'écran se lit par matchMedia(MA_TELEFON_MEDIA)", () => {
    ecran(true); expect(vorladenZiel({ an: true, letzteRolle: null })).toBe("ma");
    ecran(false); expect(vorladenZiel({ an: true, letzteRolle: null })).toBe("app");
  });
  it("sans matchMedia (ou s'il lève) : « app » — jamais null", () => {
    vi.stubGlobal("matchMedia", undefined); expect(vorladenZiel({ an: true, letzteRolle: null })).toBe("app");
    vi.stubGlobal("matchMedia", () => { throw new Error("x"); }); expect(vorladenZiel({ an: true, letzteRolle: null })).toBe("app");
  });
  it("jamais null, quelle que soit la combinaison ; la rôle mémorisée garde la priorité sur l'écran", () => {
    for (const an of [true, false]) for (const l of [null, "", "mitarbeiter", "disposition"]) for (const schmal of [true, false]) {
      expect(["ma", "app"]).toContain(vorladenZiel({ an, letzteRolle: l, schmal }));
    }
    expect(vorladenZiel({ an: true, letzteRolle: "disposition", schmal: true })).toBe("app");
    expect(vorladenZiel({ an: true, letzteRolle: "mitarbeiter", schmal: false })).toBe("ma");
    expect(vorladenZiel({ an: false, letzteRolle: null, schmal: true })).toBe("app");   // schalter AUS : comme avant
  });
});
