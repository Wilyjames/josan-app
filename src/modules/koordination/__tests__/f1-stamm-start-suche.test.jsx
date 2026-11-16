// ============================================================
//  F1 · VT2609 #26 (train 41, C1a, M2.a2-durch, 14.11.2026) — la ligne du Zahlen-Cockpit ouvre les
//  Stammdaten sur CETTE personne. Sous read_from["stammdaten:start_suche"] = "an" ; AUS = la vue
//  s'ouvre comme avant, recherche vide. Source : a/u-app1-ba02-26-1111 @9b305af964 (M1.ba-02),
//  réécrite sur le gel 39 : l'écran vit maintenant dans StammdatenSchirm.jsx.
//  Monde inventé ; aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const schalter = { an: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an && d === "stammdaten:start_suche" }));

const { stammZielFuer, stammdatenStartSucheAn, stammStartSuche, STAMM_START_SUCHE_SCHALTER } = await import("../stammZiel.js");
const SCHIRM = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8").split("\n");

beforeEach(() => { schalter.an = false; });

describe("F1 · VT2609 #26 — les Stammdaten s'ouvrent sur la personne", () => {
  it("la clé est stammdaten:start_suche, AUS par défaut", () => {
    expect(STAMM_START_SUCHE_SCHALTER).toBe("stammdaten:start_suche");
    expect(stammdatenStartSucheAn()).toBe(false);
    schalter.an = true;
    expect(stammdatenStartSucheAn()).toBe(true);
  });

  it("le but du Cockpit (stammZielFuer) donne le texte de recherche ; sans nom, rien", () => {
    expect(stammStartSuche(stammZielFuer({ id: "t-1", name: "  Testperson Eins " })[1])).toBe("Testperson Eins");
    expect(stammStartSuche(undefined)).toBe("");
    expect(stammStartSuche({ maId: "t-1" })).toBe("");
  });

  it("StammdatenSchirm : startSuche vaut \"\" par défaut, la recherche des Mitarbeiter en part", () => {
    expect(SCHIRM.some((l) => l.startsWith("export function Stammdaten(") && l.includes('onZiel=null,startSuche="",')), "le paramètre, vide par défaut").toBe(true);
    const zeile = SCHIRM.find((l) => l.includes("const [maSuche,setMaSuche]=useState("));
    expect(zeile).toContain('useState(startSuche||"")');
  });
});
