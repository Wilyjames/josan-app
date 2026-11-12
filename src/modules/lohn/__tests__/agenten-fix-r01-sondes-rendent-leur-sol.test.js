// ============================================================
//  03.09.2026 (soir) · R01 — LES DEUX SONDES QUI ROUGISSAIENT SUR ELLES-MÊMES
//  SONT RÉPARÉES. Banc de PREUVE de la réparation (le mesureur avait rendu
//  `nicht_reproduziert` sur l'app : le défaut était dans l'INSTRUMENT).
//
//  ① K-1545 — `lohn-a1-freigabe-gesperrt.schirm.mjs` PRÉSUMAIT la case
//     « abgerechnet » décochée au départ et rendait son sol par un TOGGLE
//     aveugle. Un lauf interrompu entre les deux clics laissait la case
//     cochée, et le lauf suivant relisait CE sol non rendu comme s'il était
//     l'état de l'app : trois rouges identiques, dans le même ordre, aux
//     rondes 2 ET 3 ({checked:true} attendu false, {checked:false} attendu
//     true, {checked:true} attendu false). Le banc de mesure
//     `messung-r01-k1545-abgerechnet-etat-non-remis.test.js` l'avait prouvé
//     mécaniquement : un SEUL état de départ faux suffit, sans aucune autre
//     hypothèse. La sonde LIT désormais l'état de départ (comme elle le
//     faisait déjà pour l'Ablaufdatum) et rend le sol À L'ÉTAT TROUVÉ, par
//     clics comptés et relus.
//
//  ② `lohn-a11-auszahlung-egale-brutto-moins-abzuege.schirm.mjs` exigeait
//     « au moins une ligne rendue » dans le mois courant. Le cadre SCHIRM
//     interdit de semer, September 2026 ne porte aucun Einsatz, et l'écran
//     dit « Keine Einsätze in diesem Monat. » — qui est LA RÉPONSE JUSTE,
//     écrite dans LohnBereich.jsx (K-1417, décision de le propriétaire du 02.09).
//     La sonde rougissait donc à chaque tour sans rien prouver. Un mois vide
//     est désormais une MESURE : on exige que l'écran le DISE.
//
//  CE BANC LIT LES SONDES TELLES QU'ELLES SONT SUR LE DISQUE et REJOUE la
//  nouvelle séquence sur le même modèle de case que le banc de mesure —
//  aucun verdict recopié.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const PROBEN = join(RACINE, "scripts", "v10", "schirm", "proben");
const A1 = readFileSync(join(PROBEN, "lohn-a1-freigabe-gesperrt.schirm.mjs"), "utf8");
const A11 = readFileSync(join(PROBEN, "lohn-a11-auszahlung-egale-brutto-moins-abzuege.schirm.mjs"), "utf8");

/** Le contrat DOM de la case, identique à celui du banc de mesure :
 *  `checked` + `click()` qui bascule, et le refus déjà prouvé (K-1526)
 *  pendant que le document est bloqué. */
function caseAbgerechnet(etatInitial) {
  let checked = etatInitial;
  return {
    get checked() { return checked; },
    click(gesperrt = false) { if (!gesperrt) checked = !checked; },
  };
}

/** LA NOUVELLE SÉQUENCE de la sonde, condition par condition. */
function rejoueSequenceReparee(box) {
  const r = {};
  // ① on LIT l'état de départ, on ne le présume pas
  const etatDepart = typeof box.checked === "boolean" ? box.checked : null;
  r.etatDepart = etatDepart;
  r.departLisible = etatDepart !== null;
  // ② le clic-refus a lieu QUOI QUE VAILLE l'état de départ, et se juge
  //    contre l'état lu juste avant
  box.click(/* gesperrt */ true);
  r.refusReel = box.checked === etatDepart;
  // -- déblocage du document (ne touche pas la case) --
  // ③ le clic PASSE : la case BASCULE
  box.click(false);
  r.basculeApresDeblocage = box.checked === !etatDepart;
  // ④ sol rendu À L'ÉTAT TROUVÉ, par clics comptés et relus (max 2)
  for (let essai = 0; essai < 2 && box.checked !== etatDepart; essai += 1) box.click(false);
  r.solRendu = box.checked === etatDepart;
  r.etatFinal = box.checked;
  return r;
}

describe("R01 · K-1545 — la sonde ne présume plus, et elle rend son sol", () => {
  it("① la présomption « checked === false » a QUITTÉ la sonde", () => {
    expect(A1).not.toMatch(/ligneAvant\.checked === false/);
    expect(A1).toMatch(/etatDepart/);
    // le sol se juge contre l'état TROUVÉ, jamais contre `false`
    expect(A1).toMatch(/rendu\.checked === etatDepart/);
    expect(A1).not.toMatch(/decoche\.checked === false/);
  });

  it("② partie d'une case DÉCOCHÉE : les quatre mesures passent et le sol est rendu", () => {
    const r = rejoueSequenceReparee(caseAbgerechnet(false));
    expect(r.departLisible).toBe(true);
    expect(r.refusReel).toBe(true);
    expect(r.basculeApresDeblocage).toBe(true);
    expect(r.solRendu).toBe(true);
    expect(r.etatFinal).toBe(false);
  });

  it("③ partie d'une case COCHÉE — l'état même qui produisait les trois rouges — TOUT PASSE", () => {
    const r = rejoueSequenceReparee(caseAbgerechnet(true));
    expect(r.departLisible).toBe(true);
    expect(r.refusReel, "le refus se mesure contre l'état lu, pas contre une valeur espérée").toBe(true);
    expect(r.basculeApresDeblocage, "le clic passe : la case bascule").toBe(true);
    expect(r.solRendu, "le sol est rendu À L'ÉTAT TROUVÉ").toBe(true);
    expect(r.etatFinal).toBe(true);
  });

  it("④ LE POISON EST COUPÉ : quel que soit l'état de départ, le lauf suivant repart sur le MÊME état", () => {
    for (const depart of [false, true]) {
      const box = caseAbgerechnet(depart);
      rejoueSequenceReparee(box);
      // un second lauf sur la même case, sans nettoyage entre les deux
      const second = rejoueSequenceReparee(box);
      expect(second.etatDepart, `lauf 2 repart de l'état laissé par le lauf 1 (${depart})`).toBe(depart);
      expect(second.refusReel).toBe(true);
      expect(second.basculeApresDeblocage).toBe(true);
      expect(second.solRendu).toBe(true);
    }
  });
});

describe("R01 · A11 — un mois vide est une mesure, plus un rouge", () => {
  it("⑤ l'exigence « au moins une ligne rendue » a QUITTÉ la sonde", () => {
    expect(A11).not.toMatch(/porte au moins une ligne rendue/);
    expect(A11).toMatch(/moisVide/);
  });

  it("⑥ le mois vide se juge sur ce que l'écran DIT, et la règle K-1417 est citée dans la sonde", () => {
    expect(A11).toMatch(/etat\.leerSatz/);
    expect(A11).toMatch(/K-1417/);
    expect(A11).toMatch(/identite_a11_sans_objet/);
  });

  it("⑦ la règle citée est bien celle écrite dans l'app (jamais inventée par la sonde)", () => {
    const ecran = readFileSync(join(RACINE, "src", "modules", "lohn", "components", "LohnBereich.jsx"), "utf8");
    expect(ecran).toMatch(/K-1417/);
  });
});
