// M9 (01.12) — « Tagesbericht · Stand » : le 1er du mois, le filtre « Dieser Monat » (le 1er → aujourd'hui, le
//  serveur s'arrête à hier) ne comptait aucun jour dû ; tout le monde paraissait « Auf dem Laufenden ».
//  Sous tagesbericht:stand_monat_erster_1201 : le mois d'HIER (le 1er : « Letzter Monat », le mois précédent entier).
//  AUS = comme hier.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zeitraumFuer, standZeitraumLabel, standVormonat, STAND_ZEITRAEUME } from "../erinnerung.js";
import { tagesberichtStandMonatAn, STAND_MONAT_SCHALTER } from "../schalter.js";
import { ErfassungsStandAnsicht } from "../components/ErfassungsStand.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const monat = STAND_ZEITRAEUME.find((z) => z.key === "monat");
afterEach(() => schalterLeserSetzen(null));

describe("Stand · Dieser Monat le 1er", () => {
  it("AUS : le mois d'aujourd'hui, comme hier (le 1er : du 1er au 1er, rien de dû)", () => {
    expect(zeitraumFuer("monat", "2026-12-01")).toEqual({ von: "2026-12-01", bis: "2026-12-01" });
    expect(zeitraumFuer("monat", "2026-12-01", false, false)).toEqual({ von: "2026-12-01", bis: "2026-12-01" });
    expect(zeitraumFuer("monat", "2026-12-15")).toEqual({ von: "2026-12-01", bis: "2026-12-15" });
    expect(standZeitraumLabel(monat)).toBe("Dieser Monat");
    expect(standZeitraumLabel(monat, false, false)).toBe("Dieser Monat");
    expect(standVormonat("2026-12-01")).toBe(false);
    expect(standVormonat("2026-12-01", false)).toBe(false);
  });

  it("AN : le 1er couvre le mois précédent entier (changement d'année et février compris)", () => {
    expect(zeitraumFuer("monat", "2026-12-01", false, true)).toEqual({ von: "2026-11-01", bis: "2026-12-01" });
    expect(zeitraumFuer("monat", "2027-01-01", false, true)).toEqual({ von: "2026-12-01", bis: "2027-01-01" });
    expect(zeitraumFuer("monat", "2028-03-01", true, true)).toEqual({ von: "2028-02-01", bis: "2028-03-01" });
    // passage à l'heure d'hiver : jours de calendrier, pas des heures
    expect(zeitraumFuer("monat", "2026-11-01", false, true)).toEqual({ von: "2026-10-01", bis: "2026-11-01" });
    expect(standVormonat("2026-12-01", true)).toBe(true);
    expect(standZeitraumLabel(monat, false, true)).toBe("Letzter Monat");
    expect(standZeitraumLabel(monat, true, true)).toBe("Letzter Monat");
  });

  it("AN, les autres jours : rien ne change (le 2 : depuis le 1er)", () => {
    expect(zeitraumFuer("monat", "2026-12-02", false, true)).toEqual({ von: "2026-12-01", bis: "2026-12-02" });
    expect(zeitraumFuer("monat", "2026-11-30", false, true)).toEqual({ von: "2026-11-01", bis: "2026-11-30" });
    for (const t of ["2026-12-02", "2026-11-30", "2026-12-31", "kein Tag", "", null]) expect(standVormonat(t, true)).toBe(false);
  });

  it("les deux autres filtres ne bougent pas, clé ou non", () => {
    for (const m of [false, true]) {
      expect(zeitraumFuer("woche", "2026-12-01", false, m)).toEqual({ von: "2026-11-30", bis: "2026-12-01" });
      expect(zeitraumFuer("woche", "2026-12-01", true, m)).toEqual({ von: "2026-11-24", bis: "2026-12-01" });
      expect(zeitraumFuer("dreissig", "2026-12-01", false, m)).toEqual({ von: "2026-11-01", bis: "2026-12-01" });
    }
    for (const z of STAND_ZEITRAEUME.filter((x) => x.key !== "monat")) expect(standZeitraumLabel(z, false, true)).toBe(z.label);
  });

  it("la clé : absente ou autre que « an » = AUS ; « an » = AN", () => {
    expect(STAND_MONAT_SCHALTER).toBe("tagesbericht:stand_monat_erster_1201");
    expect(tagesberichtStandMonatAn()).toBe(false);
    schalterLeserSetzen(() => ({ [STAND_MONAT_SCHALTER]: "ein" }));
    expect(tagesberichtStandMonatAn()).toBe(false);
    schalterLeserSetzen(() => ({ [STAND_MONAT_SCHALTER]: "an" }));
    expect(tagesberichtStandMonatAn()).toBe(true);
  });

  it("l'écran : libellé « Letzter Monat » seulement avec vormonat ; sans, les octets d'hier", () => {
    const html = (p) => renderToStaticMarkup(createElement(ErfassungsStandAnsicht, p));
    expect(html({})).toContain("Dieser Monat");
    expect(html({})).not.toContain("Letzter Monat");
    expect(html({ vormonat: true })).toContain("Letzter Monat");
    expect(html({ vormonat: false })).toBe(html({}));
  });

  it("l'écran passe la clé au calcul de la période ET au libellé", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/ErfassungsStand.jsx"), "utf8");
    expect(src).toContain("zeitraumFuer(art, heute, tagesberichtStandSiebenAn(), tagesberichtStandMonatAn())");
    expect(src).toContain("standZeitraumLabel(z, tagesberichtStandSiebenAn(), vormonat)");
    expect(src).toContain("vormonat={standVormonat(heute, tagesberichtStandMonatAn())}");
  });
});
