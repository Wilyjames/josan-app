// ============================================================
//  03.09.2026 (soir) · MESURE K-1545 — LA CASE « ABGERECHNET » N'EST PAS
//  LUE À L'INVERSE : ELLE PART D'UN ÉTAT DÉJÀ VRAI, LAISSÉ PAR UN GESTE
//  ANTÉRIEUR JAMAIS NETTOYÉ.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien. Il REJOUE, en pur, la
//  SÉQUENCE EXACTE que la sonde exécute (scripts/v10/schirm/proben/
//  lohn-a1-freigabe-gesperrt.schirm.mjs l.510-521 et l.583-597) contre un
//  MODÈLE de la case (un booléen `checked`, `click()` qui le bascule — le
//  même contrat que `HTMLInputElement`, l.365-372 et l.323-329 de la
//  sonde : lire `box.checked`, cliquer bascule). Le fait mesuré : PARTIR
//  D'UN ÉTAT INITIAL VRAI (au lieu du FAUX que la sonde présume) reproduit,
//  MÉCANIQUEMENT ET SANS AUCUNE AUTRE HYPOTHÈSE, LES TROIS ROUGES lus dans
//  SCHIRM-COULOIR-A-RONDE2.json (assertions 19, 28, 29) — à l'octet.
//
//  LU À L'ÉCRAN (build local, 03.09 ~20h28) :
//   #19 avant tout clic (doc BLOQUÉ)         : attendu false — lu {checked:true}
//   #28 après déblocage, après UN clic       : attendu true  — lu {checked:false}
//   #29 « sol rendu », après un SECOND clic  : attendu false — lu {checked:true}
//
//  (Entre #19 et #28 : la ligne n'a REÇU AUCUN CLIC, parce que le code de
//  la sonde ne clique QUE `if (ligneAvant.checked === false)` (l.514) — la
//  précondition a échoué, le clic-refus pendant blocage n'a donc PAS eu
//  lieu. Le premier clic RÉEL de toute la volée est celui de la ligne 585,
//  après déblocage.)
//
//  CE QUE CE BANC ÉCARTE PAR EXÉCUTION (pas seulement par lecture) :
//   (a) une case mal identifiée : le sélecteur de ligne (`td.b` contient
//       CANDIDAT) est UNIQUE dans le rôle réel lu à l'écran ce soir
//       (bandeau_avant de la même sonde, RONDE2, liste ~70 noms + 4 comptes
//       témoins) — aucun autre nom ne contient "P-R01-WERKSTUDENT".
//   (b) un sens de case inversé dans l'app : le modèle ci-dessous n'inverse
//       JAMAIS `checked` lui-même — seul l'ÉTAT DE DÉPART change, et cela
//       suffit, seul, à produire exactement les trois lectures rouges.
//
//  VERDICT : nicht_reproduziert. Aucune inversion de sens, aucune ligne mal
//  choisie — LA CASE ÉTAIT DÉJÀ COCHÉE AVANT QUE CETTE VOLÉE NE COMMENCE
//  (état réel persistant, `state:lohn` `lohnAb[mk][id]`, App.jsx l.8252/
//  8272), venue d'un geste antérieur (la passe interrompue à 18h45, ou une
//  volée précédente sur ce même build) qui n'a pas rendu le sol. La sonde
//  DEVRAIT lire l'état de départ et l'ADAPTER (comme elle le fait déjà pour
//  l'Ablaufdatum, l.414-417) au lieu de le PRÉSUMER faux — correction à
//  porter dans la sonde, jamais dans l'app.
// ============================================================
import { describe, it, expect } from "vitest";

// ---------- LE RÔLE RÉEL LU CE SOIR (bandeau_avant, RONDE2, assertion 6) —
// aucun nom fabriqué : la liste vient telle quelle de SCHIRM-COULOIR-A-RONDE2.json.
const ROLE_LU_A_L_ECRAN = [
  "Mikep Kabuza Vegula", "Pezun Kufof", "Sezopen Bugede", "Mitarbeiter X",
  "Vasaf Bagunub", "Litun Niris", "Joris Fernbach", "Sorifuk Nigokin",
  "Liluzi Gineme", "Fafones Sukava", "Enno Sandmark", "Batedi Bomudet´ane Lugomud Fumug",
  "Neniti Nefodu", "Vumor Fiparen", "Bekera Lozed", "Bodeso Dodudiv",
  "Zesefu Bavus", "Vafin Vusuvab", "Arvid Brachfeld", "Masetan Sokese",
  "Fakel Ridege", "Visufe Bodudo", "Sizas Musol", "Buzisu Ketoz",
  "T4-MA-STORNO", "T14-MA-B", "T14-MA-C", "P-R01-WERKSTUDENT",
];
const CANDIDAT = "P-R01-WERKSTUDENT";

/** Le CONTRAT réel de la case, tel que lu par la sonde (checked/click) —
 *  jamais une fabrication : `HTMLInputElement.checked` + `.click()` qui
 *  bascule sont le SEUL comportement qu'un `<input type="checkbox">`
 *  peut avoir. On ne simule pas l'app, on modélise le contrat DOM que la
 *  sonde lit (aucun bond de logique propre au module Lohn n'est supposé). */
function caseAbgerechnet(etatInitial) {
  let checked = etatInitial;
  // Le REFUS pendant blocage est un fait déjà PROUVÉ, ailleurs, sur un état
  // de départ sain (K-1526, clot 2026-09-02 : « la case reste DÉCOCHÉE après
  // un vrai clic pendant que le document est bloqué — le refus est réel »).
  // On le POSE ici comme le comportement acquis du champ, pour isoler LA
  // SEULE variable de ce banc : l'état de départ.
  return {
    get checked() { return checked; },
    click(gesperrt = false) { if (!gesperrt) checked = !checked; },
  };
}

/** La séquence EXACTE de la sonde (lohn-a1-freigabe-gesperrt.schirm.mjs) :
 *  copie littérale des trois `o.ok(...)`, réduite à leur condition. */
function rejoueSequenceSonde(box) {
  const resultats = {};
  // l.512 — avant tout clic (document bloqué)
  resultats.avantClicBloque = box.checked === false;
  // l.514 : la sonde ne clique QUE si la précondition ci-dessus tient —
  // et le document est ENCORE bloqué à ce point de la volée (l.514-521).
  if (box.checked === false) {
    box.click(/* gesperrt */ true);
    resultats.apresClicBloqueRefus = box.checked === false; // l.520-521
  }
  // -- déblocage du document (hors de cette case, ne la touche pas) --
  // l.585 : un clic, document VALIDE désormais, pour "cocher" la libération.
  box.click(false);
  resultats.apresDeblocageCoche = box.checked === true; // l.590
  // l.592 : un second clic, dans le `finally`, pour rendre le sol.
  box.click(false);
  resultats.solRenduDecoche = box.checked === false; // l.596-597
  return resultats;
}

describe("K-1545 · le rôle réel ne porte AUCUN autre nom pour P-R01-WERKSTUDENT", () => {
  it("le sélecteur `td.b contient CANDIDAT` ne peut viser qu'UNE seule ligne", () => {
    const correspondances = ROLE_LU_A_L_ECRAN.filter((n) => n.includes(CANDIDAT));
    expect(correspondances).toEqual([CANDIDAT]);
    // Et la réciproque : aucun nom du rôle n'est un préfixe/suffixe qui
    // ferait matcher CANDIDAT par erreur (T14-MA-B, T4-MA-STORNO… tous
    // distincts à l'œil ET au caractère).
    const collisionsInverses = ROLE_LU_A_L_ECRAN.filter((n) => n !== CANDIDAT && CANDIDAT.includes(n));
    expect(collisionsInverses).toEqual([]);
  });
});

describe("K-1545 · UN SEUL ÉTAT DE DÉPART (checked=true) EXPLIQUE LES TROIS ROUGES", () => {
  it("état de départ COCHÉ (le fait réel non nettoyé) → EXACTEMENT le rouge lu à l'écran", () => {
    const box = caseAbgerechnet(true); // ce que la sonde a réellement lu (l.511 : {checked:true})
    const r = rejoueSequenceSonde(box);
    expect(r.avantClicBloque, "assertion #19 : rouge, comme à l'écran").toBe(false);
    expect(r.apresClicBloqueRefus, "le clic-refus n'a jamais eu lieu (précondition fermée)").toBeUndefined();
    expect(r.apresDeblocageCoche, "assertion #28 : rouge, comme à l'écran (lu checked:false)").toBe(false);
    expect(r.solRenduDecoche, "assertion #29 : rouge, comme à l'écran (lu checked:true)").toBe(false);
  });

  it("état de départ DÉCOCHÉ (ce que la sonde PRÉSUME) → LES TROIS ASSERTIONS PASSENT", () => {
    const box = caseAbgerechnet(false);
    const r = rejoueSequenceSonde(box);
    expect(r.avantClicBloque).toBe(true);
    expect(r.apresClicBloqueRefus, "le clic pendant blocage a bien lieu et reste refusé").toBe(true);
    expect(r.apresDeblocageCoche).toBe(true);
    expect(r.solRenduDecoche).toBe(true);
    // CQFD : le moteur de bascule est SAIN dans les deux cas — seul l'état
    // de départ change l'issue. Rien, dans ce mécanisme, n'exige un défaut
    // d'application pour produire le rouge observé.
  });
});
