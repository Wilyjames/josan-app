// ------------------------------------------------------------
//  DÉFAUT n°423 (K-0263, 29.08) — LA FRAPPE CARACTÈRE PAR CARACTÈRE D'UN NOM
//  VALIDE ÉTAIT REFUSÉE, ET LE CHAMP SE RÉINITIALISAIT.
//
//  MESURÉ EN PRODUCTION (champ GEMELDET ALS, la porte du planning) : le nom
//  P-R01-VOLLZEIT — un Mitarbeiter réel, celui-là même que n°422 pose ensuite
//  avec succès d'un seul événement — tapé lettre à lettre (150 ms d'écart, ce
//  qu'un clavier produit) : chaque lettre isolée déclenche « ⛔ P kann nicht
//  eingeplant werden — Kein Mitarbeiter mit diesem Namen », et le champ
//  contrôlé revient VIDE après chaque frappe. Cause : maSuchen exige l'égalité
//  exacte, la porte refuse chaque préfixe, et le re-rendu du toast remet le
//  DOM à l'état (inchangé, donc vide).
//
//  CORRECTION : un préfixe strict d'un nom connu n'est pas un inconnu — il ne
//  passe pas la porte, il attend ; et le champ garde le texte tapé
//  (StabilesFeld). La porte juge le nom complet, une fois.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istNamensPraefix, maSuchen } from "../modules/einsatzsteuerung/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const SD = { mitarbeiter: [{ id: "1", name: "P-R01-VOLLZEIT" }, { id: "2", name: "Dimitri Deumeni" }] };

describe("n°423 — un nom en cours de frappe n'est pas un inconnu", () => {
  it("① chaque préfixe strict est reconnu comme « en train d'écrire », le nom complet ne l'est plus", () => {
    for (const t of ["P", "P-", "P-R", "P-R0", "P-R01-VOLL", "p-r01-vollzei"]) expect(istNamensPraefix(SD, t), t).toBe(true);
    expect(istNamensPraefix(SD, "P-R01-VOLLZEIT"), "le nom complet : c'est quelqu'un, la porte juge").toBe(false);
    expect(maSuchen(SD, "P-R01-VOLLZEIT")).toHaveLength(1);
    expect(istNamensPraefix(SD, "Dim")).toBe(true);
    expect(istNamensPraefix(SD, "Q"), "aucun nom ne commence ainsi : un inconnu, la porte le dira").toBe(false);
    expect(istNamensPraefix(SD, "")).toBe(false);
    expect(istNamensPraefix(null, "P")).toBe(false);
  });

  it("② KETTE — setP laisse passer la frappe sans toast, et le champ garde son texte", () => {
    // Wortlaut 249 (29.09) : la garde vaut pour les DEUX colonnes de nom — « abgerechnet
    // als » refusait encore lettre par lettre (mesuré KW 40, cinq toasts pour « Franck »).
    expect(APP).toContain('if((f==="gemeldet"||f==="abgerechnet")&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;');
    expect(APP).not.toContain('if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;');
    expect(APP, "le champ n'est plus un <input> contrôlé nu").toContain('<StabilesFeld list="k2-manames"');
    expect(APP).not.toContain('<input list="k2-manames" className={"k2-in cell"+(bstFarbe');
    expect(APP).toMatch(/istNamensPraefix,/);
  });
});
