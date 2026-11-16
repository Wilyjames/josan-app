// A.u-app2 · P053-5 (part App.jsx, M1.r16b) — LohnBereich reçoit `wer` = le NOM du compte Dispo (Wortlaut 24.07 :
// « le nom et la date »), même calcul que KraftstoffBereich (App.jsx:15018) ; repli : le libellé du rôle.
// Seule la prop est posée ici ; LohnBereich.jsx la lit (M1.lot-k).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("A.u-app2 · P053-5 — LohnBereich porte wer", () => {
  it("la balise LohnBereich de la vue lohnauto passe wer, nom du compte d'abord", () => {
    const i = APP.indexOf("<LohnBereich data={data} ist={props.ist} drole={drole}");
    expect(i).toBeGreaterThan(0);
    const balise = APP.slice(i, APP.indexOf("/>", i));
    expect(balise).toContain('wer={(props.dispoProfiles&&props.account&&(props.dispoProfiles[emLow(props.account.email)]||{}).name)||tt(DROLE_LABEL[drole]||"Lohnbuchhaltung")}');
  });
});
