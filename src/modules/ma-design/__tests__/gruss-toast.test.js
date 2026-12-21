// ============================================================
//  08.11.2026 · MA-DESIGN (A 13:34Z, « tout corriger ») — le salut de connexion (.wtoast, WelcomeSplash).
//  ① il ne recouvre ni le salut de l'en-tête ni le héros : dans l'app MA il s'affiche en bas (au-dessus de la barre au
//     téléphone, au bas de l'écran au bureau). Sonde Playwright Mo. 09.11 10:00, chevauchement toast ∩ en-tête (px²) :
//     avant 320 / 390 / 1440 : 7967 / 7967 / 7609 ; après 0 / 0 / 0 (toast à 771–817 px sous un en-tête de ~150 px).
//  ② il dit le prénom, jamais un identifiant : grussVorname(« MA-13 ») = "" (aucun suffixe).
//  ③ le salut de la Dispo passe par le même WelcomeSplash : un identifiant (profil « MA-2 », e-mail « dispo7@… ») → aucun
//     suffixe ; ④ App.jsx (jeton A 13:38Z, L962 et L71, remplacements purs) appelle grussVorname.
//  Mutants tués : la règle .wtoast retirée (①) ; grussVorname qui rend le premier mot tel quel (②③) ; L962 rendue (④).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { grussVorname } from "../kopfLogik.js";
import { readFileSync } from "node:fs";
import { dispoVorname } from "../../../lib/roles.js";

describe("salut de connexion · ni par-dessus, ni « MA-13 »", () => {
  it("① en bas dans l'app MA, jamais en haut sur l'en-tête", () => {
    expect(MA_APP_CSS).toContain(".app-bg:has(.maapp) > .wtoast{top:auto;bottom:calc(var(--sp-7) + var(--sp-3) + var(--sp-3) + env(safe-area-inset-bottom))}");
    expect(MA_APP_CSS).toContain("@media (min-width:1024px){.app-bg:has(.maapp) > .wtoast{bottom:var(--sp-6)}}");
  });
  it("② le prénom, jamais un identifiant ; sans prénom, rien", () => {
    expect(grussVorname("Erika Muster")).toBe("Erika");
    expect(grussVorname("Jean-Luc Picard")).toBe("Jean-Luc");
    for (const id of ["MA-13", "ma-13", "MA13", "13", "erika@josan.app", "", null, undefined]) expect(grussVorname(id), String(id)).toBe("");
    expect(`Hallo${grussVorname("MA-13") ? ", " + grussVorname("MA-13") : ""}`).not.toMatch(/MA-\d+/);
  });
  it("③ la Dispo : un identifiant donne un salut sans suffixe, un vrai prénom reste", () => {
    const gruss = (n) => `Hallo${grussVorname(n) ? ", " + grussVorname(n) : ""}`;
    expect(gruss(dispoVorname("ma2@josan.app", { "ma2@josan.app": { name: "MA-2" } }))).toBe("Hallo");
    expect(gruss(dispoVorname("dispo7@josan.app", {}))).not.toMatch(/\d/);
    expect(gruss(dispoVorname("annie@josan.app", { "annie@josan.app": { name: "Annie Weber" } }))).toBe("Hallo, Annie");
  });
  it("④ WelcomeSplash (App.jsx) dit grussVorname(name), importé sur la ligne de MaHeuteTor", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("function WelcomeSplash({name,id,onDone}){");
    expect(app).toMatch(/function WelcomeSplash\(\{name,id,onDone\}\)\{\n[^\n]*\n {2}const vor=grussVorname\(name\);/);
    expect(app).toContain('import MaHeuteTor from "../modules/ma-design/MaHeuteTor.jsx";import { grussVorname } from "../modules/ma-design/kopfLogik.js";');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
