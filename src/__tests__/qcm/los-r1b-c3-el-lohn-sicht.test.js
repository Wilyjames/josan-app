// ============================================================
//  QCM LOS-R1B · 30.10.2026 (K1-QCM-R1B) — C3 b, Client-Sicht.
//  Inhaber : « L'EL voit heures et totaux par chantier, pas le salaire de
//  chaque personne ».
//   ① die Porte des Magasins fragt für die zwei Büro-Schlüssel den Part
//     (kvEigen.js EIGEN_SCHLUESSEL = app_state_eigen_spec) ;
//   ② der Bildschirm zeigt der EL keinen Euro je Person (Büro : „—“),
//     die Stunden bleiben ; Lohn, GF, Administrator sehen die Euro ;
//   ③ die EL sieht die Lohn-Sicht nur im Büro-Segment (Suivi), nie
//     „Lohn-Monat“ oder „Konditionen“.
//  ROT auf 0d7446d0e : ①. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { eigenSchluessel, EIGEN_SCHLUESSEL } from "../../lib/kvEigen.js";
import { siehtLohnJePerson } from "../../lib/roles.js";
import { NUR_SUIVI_ROLLEN } from "../../modules/lohn/rechte.js";

const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

describe("QCM LOS-R1B · C3 b · Client", () => {
  it("① Fixgehalt und Büro-Photo kommen für die EL als Part", () => {
    for (const k of ["state:buerokonfig", "state:bueroabschluss"]) {
      expect(EIGEN_SCHLUESSEL, k).toContain(k);
      expect(eigenSchluessel(k), k).toBe(true);
      expect(eigenSchluessel("demo:" + k), "demo: " + k).toBe(true);
    }
    expect(eigenSchluessel("state:lohnkosten"), "die Summe je Baustelle bleibt ganz").toBe(false);
    expect(eigenSchluessel("state:buero"), "die Büro-Stunden bleiben ganz").toBe(false);
  });

  it("② kein Euro je Person für die EL, die Stunden bleiben", () => {
    expect(siehtLohnJePerson("einsatzleiter")).toBe(false);
    for (const d of ["master", "chefin", "lohn"]) expect(siehtLohnJePerson(d), d).toBe(true);
    const tab = quelle("../../modules/lohn/components/BueroTab.jsx");
    expect(tab).toContain("const euroJePerson = !drole || siehtLohnJePerson(drole);");
    expect(tab).toContain('data-testid="buero-euro-gesperrt"');
  });

  it("③ die EL sieht nur das Büro-Segment (Suivi)", () => {
    expect(NUR_SUIVI_ROLLEN).toContain("einsatzleiter");
    const b = quelle("../../modules/lohn/components/LohnBereich.jsx");
    expect(b).toContain('const [seg, setSeg] = useState(nurSuivi ? "buero" : "monat");');
  });
});
