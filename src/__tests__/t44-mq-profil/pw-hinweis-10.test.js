// ============================================================
//  T44.9 (M6.nav37, 19.11) — l'écran VIVANT du Profil MA, carte « PASSWORT ÄNDERN ».
//  Vu au rendu local (390 et 1280, e27d61b295) : l'aide sous le bouton dit
//  « Mindestens 6 Zeichen », alors que le même écran REFUSE moins de 10
//  (ProfilMaquette savePassword : « Passwort: mindestens 10 Zeichen »), comme
//  AuthGate et rechte/neuesPasswort.js (MINDESTLAENGE). Le texte vient de
//  l'écran mort (App.jsx MaProfil) et n'a jamais suivi le plancher de 10.
//  Correctif sous la clé `ma:profil_pw_hinweis_1119`, livrée ÉTEINTE :
//  AUS = l'aide d'aujourd'hui, au mot près ; EIN = « Mindestens 10 Zeichen ».
//  ROUGE sur e27d61b295 : ni la clé ni le texte juste n'existent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as H from "../../ma/profilHilfen.js";

const PM = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");
const NP = readFileSync("src/modules/rechte/neuesPasswort.js", "utf8");

describe("T44.9 · l'aide du mot de passe dit le vrai plancher", () => {
  it("la clé existe et s'appelle ma:profil_pw_hinweis_1119", () => {
    expect(H.MA_PROFIL_PW_HINWEIS_SCHALTER).toBe("ma:profil_pw_hinweis_1119");
  });
  it("AUS : l'aide d'aujourd'hui, au mot près", () => {
    expect(H.pwHinweisText(false)).toBe("Mindestens 6 Zeichen. Ändert dein Login-Passwort.");
  });
  it("EIN : le plancher que l'écran applique (10), le même que neuesPasswort.js", () => {
    expect(H.pwHinweisText(true)).toBe("Mindestens 10 Zeichen. Ändert dein Login-Passwort.");
    const m = NP.match(/MINDESTLAENGE\s*=\s*(\d+)/); expect(m && Number(m[1])).toBe(10);
    expect(PM).toMatch(/p1\.length < 10\)/);
  });
  it("le lecteur de la clé ne jette jamais : carte absente = AUS", () => {
    expect(H.pwHinweisAn()).toBe(false);
  });
  it("l'écran VIVANT lit la clé (pas un texte en dur), le code mort n'est pas touché", () => {
    const l = PM.split("\n").find((x) => x.includes("mx-hint2") && x.includes("pwHinweis"));
    expect(l, "la ligne d'aide de #pf-pw").toBeTruthy();
    expect(l).toContain("pwHinweisText(pwHinweisAn())");
    expect(PM).not.toContain('tt("Mindestens 6 Zeichen. Ändert dein Login-Passwort.")');
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain('tt("Mindestens 6 Zeichen. Ändert dein Login-Passwort.")');
  });
});
