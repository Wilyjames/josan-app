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
//  31.10.2026 (K3-FEHLER-53) : ② relue sur la ligne DURCIE du train
//  (`6ad868bab`, lacune 3) — elle réclamait l'ancienne forme ouverte sans
//  profil. Le code n'est pas touché ; le détail est au corps de ②.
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
    // 31.10.2026 · FEHLER 53 — CETTE ZUSICHERUNG RELUE SUR LA LIGNE DURCIE,
    // ET LE CODE N'EST PAS TOUCHÉ. Écrite ici le 30.10 sur
    // `!drole || siehtLohnJePerson(drole)`, elle réclamait la forme qui laissait
    // la garde OUVERTE tant qu'aucun profil n'était chargé. Le train l'a
    // DURCIE à dessein (`6ad868bab`, « K4-QCM-LUECKEN : €-Garden ohne Profil
    // geschlossen », lacune 3) : sans profil, aucun montant.
    //
    // MESURÉ AVANT DE CHOISIR UN SENS, parce que les deux se « réparent »
    // aussi facilement et qu'un seul est juste. Quatre bancs demandent la
    // forme durcie, et l'un d'eux INTERDIT nommément l'ancienne :
    //   src/__tests__/verdienst-nur-lohn-je-person.test.js:85
    //     (`not.toContain("!drole || siehtLohnJePerson")`)
    //   src/__tests__/k4-qcm-luecken-euro-ohne-rolle.test.js:38
    //   src/modules/lohn/__tests__/n392-die-null-die-kein-recht-war.test.js:91
    //   src/modules/lohn/__tests__/agenten-buero-foto-k1675.test.js:214
    // Quatre contre un, et l'un est la copie la plus jeune d'un état plus
    // vieux. Réécrire `!drole ||` dans le code rendrait ce banc-ci vert EN
    // ISOLATION, casserait les quatre autres, et rouvrirait la lacune : des
    // salaires par personne affichés à un profil qui n'a pas de rôle.
    //
    // Ce que ② affirme ne perd rien : la ligne durcie refuse l'euro à l'EL
    // comme l'ancienne, et le refuse EN PLUS quand le profil est absent. Le
    // `not.toContain` est ajouté pour que ce banc ne puisse plus jamais
    // ramener la forme ouverte.
    expect(tab).toContain("const euroJePerson = siehtLohnJePerson(drole);");
    expect(tab).not.toContain("!drole || siehtLohnJePerson");
    expect(tab).toContain('data-testid="buero-euro-gesperrt"');
  });

  it("③ die EL sieht nur das Büro-Segment (Suivi)", () => {
    expect(NUR_SUIVI_ROLLEN).toContain("einsatzleiter");
    const b = quelle("../../modules/lohn/components/LohnBereich.jsx");
    expect(b).toContain('const [seg, setSeg] = useState(nurSuivi ? "buero" : "monat");');
  });
});
