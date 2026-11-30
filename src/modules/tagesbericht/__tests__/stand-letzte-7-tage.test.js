// M9 (30.11) — « Tagesbericht · Stand » : un LUNDI, le filtre « Diese Woche » (lundi → aujourd'hui, le serveur
//  s'arrête à hier) ne comptait aucun jour dû ; tout le monde paraissait « Auf dem Laufenden » et le vendredi
//  manquant était caché. Sous tagesbericht:stand_letzte_7_tage_1201 : « Letzte 7 Tage » glissant. AUS = comme hier.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zeitraumFuer, standZeitraumLabel, STAND_ZEITRAEUME } from "../erinnerung.js";
import { tagesberichtStandSiebenAn, STAND_SIEBEN_SCHALTER } from "../schalter.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const woche = STAND_ZEITRAEUME.find((z) => z.key === "woche");
afterEach(() => schalterLeserSetzen(null));

describe("Stand · Letzte 7 Tage", () => {
  it("AUS : la semaine depuis lundi, comme hier (un lundi : de lundi à lundi, rien de dû)", () => {
    expect(zeitraumFuer("woche", "2026-11-30")).toEqual({ von: "2026-11-30", bis: "2026-11-30" });
    expect(zeitraumFuer("woche", "2026-12-03")).toEqual({ von: "2026-11-30", bis: "2026-12-03" });
    expect(standZeitraumLabel(woche)).toBe("Diese Woche");
    expect(standZeitraumLabel(woche, false)).toBe("Diese Woche");
  });

  it("AN : 7 jours glissants — un lundi couvre le lundi au vendredi d'avant (le vendredi manquant compte)", () => {
    expect(zeitraumFuer("woche", "2026-11-30", true)).toEqual({ von: "2026-11-23", bis: "2026-11-30" });
    expect(zeitraumFuer("woche", "2026-12-01", true)).toEqual({ von: "2026-11-24", bis: "2026-12-01" });
    // passage à l'heure d'hiver (25.10) et changement de mois : jours de calendrier, pas des heures
    expect(zeitraumFuer("woche", "2026-10-26", true)).toEqual({ von: "2026-10-19", bis: "2026-10-26" });
    expect(standZeitraumLabel(woche, true)).toBe("Letzte 7 Tage");
  });

  it("les deux autres filtres ne bougent pas, clé ou non", () => {
    for (const s of [false, true]) {
      expect(zeitraumFuer("monat", "2026-11-30", s)).toEqual({ von: "2026-11-01", bis: "2026-11-30" });
      expect(zeitraumFuer("dreissig", "2026-11-30", s)).toEqual({ von: "2026-10-31", bis: "2026-11-30" });
    }
    for (const z of STAND_ZEITRAEUME.filter((x) => x.key !== "woche")) expect(standZeitraumLabel(z, true)).toBe(z.label);
  });

  it("la clé : absente ou autre que « an » = AUS ; « an » = AN", () => {
    expect(STAND_SIEBEN_SCHALTER).toBe("tagesbericht:stand_letzte_7_tage_1201");
    expect(tagesberichtStandSiebenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [STAND_SIEBEN_SCHALTER]: "ein" }));
    expect(tagesberichtStandSiebenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [STAND_SIEBEN_SCHALTER]: "an" }));
    expect(tagesberichtStandSiebenAn()).toBe(true);
  });

  it("l'écran passe la clé au calcul de la période ET au libellé", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/ErfassungsStand.jsx"), "utf8");
    expect(src).toContain("zeitraumFuer(art, heute, tagesberichtStandSiebenAn()");   // M9 (01.12) : préfixe, la clé du mois suit (hier : « …SiebenAn()) »)
    expect(src).toContain("standZeitraumLabel(z, tagesberichtStandSiebenAn()");   // M9 (01.12) : préfixe, `vormonat` suit (hier : « …SiebenAn()) »)
  });
});
