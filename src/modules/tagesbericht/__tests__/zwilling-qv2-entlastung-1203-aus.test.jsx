// ============================================================
//  ZWILLING · QV-2 + ENTLASTUNG — AUS À L'OCTET (M10, 03.12 ; clé client zwilling:qv2_entlastung_1203). VRAI React, rendu serveur.
//   ① les empreintes md5 prises sur la base fc3f77f57a (fixtures/zwilling-qv2-entlastung-1203-aus.json) : Leitung (onglet
//      Abläufe, Cockpit AN avec Was wäre + Messung), Einsatzleitung, Abteilung (Fuhrpark), Büro sans fonction — sous clé absente,
//      « aus », « AN » (seul « an » allume) ; sous « an » avec tagesbericht:netz éteint : le rendu sans la clé, à l'octet ;
//   ② sous « an », le rendu serveur d'ouverture ne change pas pour EL / Abteilung / Büro (rien n'est montré avant la lecture ;
//      la lecture se fait après le premier rendu) ; la Leitung voit la carte Entlastung repliée (aucun calcul, aucun appel).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FAELLE, md5 } from "./_qv2-aus-faelle.js";
import { QV2_SCHALTER } from "../zwillingQv2.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-qv2-entlastung-1203-aus.json"), "utf8"));

describe("ZWILLING · QV-2 + Entlastung — AUS", () => {
  it("① AUS : les 8 rendus d'hier à l'octet (md5 de la base fc3f77f57a), sous toutes les formes d'AUS", () => {
    expect(QV2_SCHALTER).toBe("zwilling:qv2_entlastung_1203");
    expect(BASIS.basis).toBe("fc3f77f57a");
    expect(Object.keys(BASIS.md5)).toHaveLength(8);
    for (const aus of [{}, { [QV2_SCHALTER]: "aus" }, { [QV2_SCHALTER]: "AN" }]) {
      for (const [n, f] of Object.entries(FAELLE)) expect(md5(f(aus)), `${n} ${JSON.stringify(aus)}`).toBe(BASIS.md5[n]);
    }
    // « an » sans tagesbericht:netz : le rendu de « tagesbericht:netz » éteint sans la clé du lot, à l'octet
    for (const [n, f] of Object.entries(FAELLE)) expect(f({ [QV2_SCHALTER]: "an", "tagesbericht:netz": "aus" }), n).toBe(f({ "tagesbericht:netz": "aus" }));
  });
  it("② AN : EL / Abteilung / Büro et l'onglet Leitung sans Cockpit : le rendu d'ouverture d'hier ; Leitung + Cockpit : la carte repliée en plus", () => {
    const an = { [QV2_SCHALTER]: "an" };
    for (const n of ["leitung_tab", "el_schritte", "el_leer", "abteilung_schritte", "abteilung_leer", "buero_schritte", "buero_leer"]) {
      expect(md5(FAELLE[n](an)), n).toBe(BASIS.md5[n]);
    }
    const h = FAELLE.leitung_cockpit(an);
    expect(md5(h)).not.toBe(BASIS.md5.leitung_cockpit);
    expect(h).toContain('data-cockpit="entlastung"');
    expect(h).toContain("Entlastung Einsatzleitung");
    expect(h).toContain('data-entlastung-geste="rechnen"');
    expect(h).not.toContain('data-entlastung="ergebnis"');
    expect(h.replace(/<div style="[^"]*" data-cockpit="entlastung">.*?Durchspielen<\/button><\/div>/, "")).toHaveLength(BASIS.laenge.leitung_cockpit);   // seul ajout : la carte
  });
});
