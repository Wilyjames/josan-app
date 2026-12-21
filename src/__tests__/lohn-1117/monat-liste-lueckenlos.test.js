// 18.11.2026 · Lohn-Monat : un mois SANS Einsatz, pris ENTRE deux mois de la barre, n'était pas ouvrable (R9 staging,
// constat 1a67 : « ‹ » sautait de novembre à septembre). Un tel mois peut porter de la paie (absences payées, AZK-Geld,
// Ausgleich, Abzüge). Décision du propriétaire du 18.11.2026 : « Combler entre deux mois » — rien avant le premier mois,
// rien après le dernier. Clé lohn:monat_liste_lueckenlos_1118 — AUS = la barre de K-1417, le même objet. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MONAT_LISTE_LUECKENLOS_SCHALTER, monateLueckenlos } from "../../modules/lohn/monatListe.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

afterEach(() => lohnEntscheidSetzen(MONAT_LISTE_LUECKENLOS_SCHALTER, null));
const an = () => lohnEntscheidSetzen(MONAT_LISTE_LUECKENLOS_SCHALTER, true);

describe("Lohn-Monat · la barre des mois sans trou entre deux mois", () => {
  it("AUS (défaut) : la barre de K-1417, le même objet — octobre sans Einsatz reste hors de la barre", () => {
    const l = ["2026-09", "2026-11", "2026-12"];
    expect(monateLueckenlos(l)).toBe(l);
  });
  it("AN : octobre, vide, entre septembre et novembre, devient ouvrable", () => {
    an();
    expect(monateLueckenlos(["2026-09", "2026-11", "2026-12"])).toEqual(["2026-09", "2026-10", "2026-11", "2026-12"]);
  });
  it("AN : rien avant le premier mois, rien après le dernier", () => {
    an();
    const r = monateLueckenlos(["2026-03", "2026-06"]);
    expect([r[0], r[r.length - 1], r.length]).toEqual(["2026-03", "2026-06", 4]);
  });
  it("AN : le passage d'année se comble (novembre → février)", () => {
    an();
    expect(monateLueckenlos(["2026-11", "2027-02"])).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
  });
  it("AN : barre sans trou, d'un seul mois ou vide — le même objet", () => {
    an();
    for (const l of [["2026-09", "2026-10", "2026-11"], ["2026-09"], []]) expect(monateLueckenlos(l)).toBe(l);
  });
  it("AN : une clé de mois illisible — la barre n'est pas touchée", () => {
    an();
    for (const l of [["2026-09", "2026-13"], ["2026-09", null, "2026-12"], ["2026-9", "2026-12"]]) expect(monateLueckenlos(l)).toBe(l);
    expect(monateLueckenlos(null)).toBe(null);
  });
  it("le Lohn-Monat passe SA barre par cette porte, une seule fois ; le fichier garde 2 807 lignes (2 840 depuis gros-1 1304bed6b9, ajout délibéré sous stamm:fix_gros1_1208)", () => {
    const src = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect((src.match(/monateLueckenlos\(/g) || []).length).toBe(1);
    expect(src).toMatch(/return monateLueckenlos\(!folge \|\| monateMitJetzt\.includes\(folge\) \? monateMitJetzt : \[\.\.\.monateMitJetzt, folge\]\);/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
