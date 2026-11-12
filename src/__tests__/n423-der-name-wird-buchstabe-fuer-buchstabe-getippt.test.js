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

  // ============================================================
  //  30.09.2026 · W5, clause 241 ③ — LE REMÈDE A CHANGÉ DE NATURE, PAS DE
  //  PROMESSE.
  //
  //  Ce contrôle épinglait le remède DE 2026-08-29 : une garde dans `setP`
  //  qui reconnaissait le préfixe et rendait la main, plus un `StabilesFeld`
  //  qui gardait le texte. Il tenait, et il a tenu treize mois.
  //
  //  le propriétaire (clause 241 ③) : « Quand on choisit le nom dans la liste
  //  déroulante en tapant le nom ça ne doit plus faire de fehler .. en
  //  ecrivant ca doit proposer le nom correspondant dans la liste
  //  deroulante ». W3 attaque donc la CAUSE au lieu du symptôme : le champ
  //  (`NamensWahl`) tient la frappe lui-même et n'appelle `setP` que sur une
  //  valeur RÉSOLUE — choisie dans la liste, ou reconnue au blur. Un préfixe
  //  n'ARRIVE PLUS à la porte ; la garde de `setP` n'a plus d'objet.
  //
  //  LA PROMESSE DE n°423 EST INCHANGÉE, et c'est elle qu'on mesure ici :
  //  taper un nom valide lettre à lettre ne produit AUCUN refus et le champ
  //  garde le texte. Le remède est seulement meilleur — la liste propose
  //  « Müller » dès « mul », ce que ni la garde ni la datalist native ne
  //  savaient faire.
  //  `istNamensPraefix` n'est pas supprimée : elle reste dans `logic.js`
  //  avec le contrôle ① ci-dessus, qui la mesure toujours.
  // ============================================================
  it("② KETTE — la cellule ne reçoit que des valeurs RÉSOLUES : le préfixe n'atteint plus la porte", () => {
    // La garde de 2026-08-29 est partie AVEC sa cause, dans les deux formes
    // qu'elle a connues. Un `return` muet en moins, pas une porte en moins.
    expect(APP).not.toContain('if((f==="gemeldet"||f==="abgerechnet")&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;');
    expect(APP).not.toContain('if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;');
    // Les deux colonnes de nom passent par le champ qui tient la frappe, et
    // il ne pose que ce qu'il a résolu.
    expect(APP, "« Gemeldet als »").toContain('<NamensWahl anker="k2-gemeldet"');
    expect(APP, "« Abgerechnet als »").toContain('<NamensWahl anker="k2-abgerechnet"');
    expect(APP).toContain('onWahl={({wert})=>setP(bi,pi,d,"gemeldet",wert)}');
    expect(APP).toContain('onWahl={({wert})=>setP(bi,pi,d,"abgerechnet",wert)}');
    // Ni l'<input> nu de l'origine, ni la datalist native qui ne proposait
    // que par préfixe de la chaîne entière — donc rien sur « mul ».
    expect(APP).not.toContain('<input list="k2-manames" className={"k2-in cell"+(bstFarbe');
    expect(APP).not.toContain('<StabilesFeld list="k2-manames"');
    expect(APP, "la datalist orpheline ne reste pas dans le DOM").not.toContain('<datalist id="k2-manames"');
  });
});
