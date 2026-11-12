// ============================================================
//  13.08 · DÉFAUT n°114 — LE CADRE CONTRACTUEL N'AUGMENTAIT JAMAIS.
//
//  S-097, joué à l'écran sur la production. Le Wortlaut (Grand scénario n°11)
//  ne laisse pas de place au doute — après `genehmigt` :
//
//      « cadre contractuel augmenté
//        Statistik reçoit la nouvelle recette
//        LN/Facturation peut la traiter »
//
//  MESURÉ le 13.08 sur FINALTEST-PROJEKT-001, josan-cockpit.de :
//
//      BUDGET (€, VOM KUNDEN)      600,00 €
//      Ist (70 h corrigées)      1 750,00 €
//      NACHTRÄGE (2)   N-001  950,00 €  GENEHMIGT
//                      N-002  500,00 €  GENEHMIGT   → 1 450,00 € genehmigt
//
//      écran :  292 % · Rest: −1150,00 €
//               BUDGET ÜBERSCHRITTEN: 1150,00 €
//
//  Le client avait signé 1 450 € de plus, et l'app annonçait un dépassement
//  de 1 150 € sur le cadre du premier jour. Le vrai cadre vaut 2 050 € : on
//  est à 85 %, avec 300 € de reste. Un chef de projet qui lit « dépassé de
//  1 150 € » arrête un chantier qui se porte bien.
//
//  Et l'app l'écrivait elle-même, deux centimètres plus bas :
//
//      « Genehmigte Nachträge zählen zum Erlös des Projekts »
//
//  La donnée existait (`nachtragErloesCt`, déjà utilisée par le forecast).
//  Personne ne l'appelait dans `budgetStand`. Troisième forme de défaut de ce
//  projet : la règle est écrite, la donnée est là, rien ne les met en présence.
// ============================================================
import { describe, it, expect } from "vitest";
import { budgetStand, budgetHinweis, nachtragKandidaten } from "../logic.js";
import { forecast } from "../nachtrag.js";

const PROJEKT = { id: "p1", titel: "FINALTEST-PROJEKT-001", budget: { gesamt: 600 } };
const IST = { verbraucht: 1750, gesamtStunden: 70 };

/** Les deux Nachträge mesurés à l'écran. */
const N = (id, betrag, status) => ({ id, projektId: "p1", betrag, betragCt: betrag * 100, status });
const GENEHMIGT = [N("N-001", 950, "genehmigt"), N("N-002", 500, "genehmigt")];

describe("n°114 · un avenant accordé élargit le cadre", () => {
  it("① le défaut, reproduit : sans avenants, le cadre reste la commande", () => {
    const b = budgetStand(PROJEKT, IST);
    expect(b.gesamt).toBe(600);
    expect(b.rest).toBe(-1150);
    expect(b.stufe, "292 % — l'écran mesuré").toBe("ueber");
  });

  it("② le cas mesuré, corrigé : 600 + 1450 = 2050 €", () => {
    const b = budgetStand(PROJEKT, IST, GENEHMIGT);
    expect(b.gesamt).toBe(2050);
    expect(b.rest, "300 € de reste, pas 1150 € de trou").toBe(300);
    expect(Math.round(b.quote * 100), "85 %, pas 292 %").toBe(85);
    // 85 % franchit le seuil d'alerte à 80 % : « warnung » est la bonne
    // réponse, et non « ok ». Mon premier banc attendait « ok » — c'était le
    // banc qui avait tort. Un projet à 85 % de son cadre mérite qu'on le
    // regarde ; il ne mérite pas qu'on le déclare dépassé.
    expect(b.stufe, "on surveille, on n'accuse plus").toBe("warnung");
  });

  it("③ le cadre dit D'OÙ il vient — sinon c'est un chiffre de plus", () => {
    const b = budgetStand(PROJEKT, IST, GENEHMIGT);
    expect(b.basis).toBe(600);
    expect(b.nachtrag).toBe(1450);
    expect(b.basis + b.nachtrag).toBe(b.gesamt);
  });

  it("④ un avenant EN ATTENTE n'élargit rien — ce n'est pas une commande", () => {
    for (const st of ["erfasst", "eingereicht", "pruefung", "abgelehnt"]) {
      const b = budgetStand(PROJEKT, IST, [N("N-9", 950, st)]);
      expect(b.gesamt, st).toBe(600);
    }
  });

  it("⑤ `abgerechnet` compte aussi — un accord facturé reste un accord", () => {
    expect(budgetStand(PROJEKT, IST, [N("N-1", 950, "abgerechnet")]).gesamt).toBe(1550);
  });

  it("⑥ sans budget saisi, un avenant seul ne fabrique pas un cadre trompeur", () => {
    const b = budgetStand({ id: "p2", budget: { gesamt: 0 } }, IST, GENEHMIGT);
    expect(b.gesamt, "1450 € accordés : c'est un vrai cadre").toBe(1450);
    expect(b.stufe).toBe("ueber");   // 1750 consommés sur 1450
  });

  // ------------------------------------------------------------
  //  n°114 (b) — CE QUI A FAIT ÉCHOUER MA PREMIÈRE CORRECTION.
  //
  //  Bancs verts, production inchangée : l'écran affichait toujours 292 %.
  //  Mes fixtures portaient `betragCt` ; un Nachtrag ENREGISTRÉ porte
  //  `betrag`, en euros. `nachtragErloesCt` lisait donc zéro, sans rien dire.
  //  Deux endroits de l'écran convertissaient déjà à la volée — la troisième
  //  conversion aurait marché, la quatrième aurait été oubliée.
  // ------------------------------------------------------------
  it("⑦ LA FORME RÉELLE : un Nachtrag stocké n'a que `betrag`, en euros", () => {
    const stockes = [
      { id: "N-001", projektId: "p1", betrag: 950, status: "genehmigt" },
      { id: "N-002", projektId: "p1", betrag: 500, status: "genehmigt" },
    ];
    expect(stockes[0].betragCt, "aucun centime dans l'objet stocké").toBeUndefined();
    const b = budgetStand(PROJEKT, IST, stockes);
    expect(b.nachtrag, "1450 € lus depuis des euros").toBe(1450);
    expect(b.gesamt).toBe(2050);
  });

  it("⑧ les deux formes donnent le même cadre — jamais l'une contre l'autre", () => {
    const enCt = budgetStand(PROJEKT, IST, GENEHMIGT).gesamt;
    // `betragCt` retiré sans le destructurer : la forme
    // `({ betragCt, ...reste }) => reste` disait la même chose mais laissait
    // une variable jamais lue — lint rouge sur HEAD depuis le n°116.
    const ohneCt = GENEHMIGT.map((n) => {
      const kopie = { ...n }; delete kopie.betragCt; return kopie;
    });
    const enEur = budgetStand(PROJEKT, IST, ohneCt).gesamt;
    expect(enEur).toBe(enCt);
  });

  it("⑨ aucune régression : l'appel à deux arguments se comporte comme avant", () => {
    const avant = budgetStand({ id: "p3", budget: { gesamt: 1000 } }, { verbraucht: 250 });
    expect(avant.gesamt).toBe(1000);
    expect(avant.rest).toBe(750);
    expect(avant.stufe).toBe("ok");
  });
});

// ------------------------------------------------------------
//  LES CONSÉQUENCES — ce qui LISAIT le mauvais cadre.
// ------------------------------------------------------------
describe("n°114 bis · plus personne ne réclame un avenant déjà signé", () => {
  // n°116 (13.08, décision le propriétaire) : le budget a QUITTÉ la liste des
  // candidats. Ces trois cas gardent la frontière — l'alerte survit, le
  // bouton « Als Nachtrag erfassen » a disparu.
  it("⑧ le budget ne fabrique plus de candidat, élargi ou pas", () => {
    for (const v of [[], GENEHMIGT]) {
      const k = nachtragKandidaten({ projekt: PROJEKT, ist: IST, vorhandene: v });
      expect(k.some((x) => x.typ === "budget"), JSON.stringify(v.length)).toBe(false);
    }
  });

  it("⑨ l'alerte de pilotage, elle, connaît le cadre élargi", () => {
    const h = budgetHinweis({ projekt: PROJEKT, ist: IST, nachtraege: GENEHMIGT });
    expect(h.stufe, "85 % du cadre : on surveille").toBe("warnung");
    expect(h.text).toContain("2.050,00 €");
    expect(h.text, "et elle dit d'où vient le cadre").toContain("600,00 € + 1.450,00 €");
  });

  it("⑩ sans avenants, elle crie le vrai dépassement", () => {
    const h = budgetHinweis({ projekt: PROJEKT, ist: IST, nachtraege: [] });
    expect(h.stufe).toBe("ueber");
    expect(h.text).toContain("Budget überschritten");
  });

  it("⑩bis un projet au rythme prévu ne déclenche RIEN — le cas de S-100", () => {
    // 80 h sur 100 contractées, budget = Soll × prix : 80 % de budget pour
    // 80 % d'heures. C'est l'avancement normal, pas un avenant.
    const p = { id: "p9", budget: { gesamt: 3000 }, sollStunden: { 100: 100 } };
    const k = nachtragKandidaten({ projekt: p, ist: { verbraucht: 2400, stunden: { 100: 80 } },
      katalogKunde: {}, vorhandene: [] });
    expect(k.some((x) => x.typ === "budget"),
      "l'écran proposait « Als Nachtrag erfassen » sur un projet sain").toBe(false);
  });

  it("⑪ le forecast juge le dépassement sur le cadre, pas sur la commande", () => {
    const f = forecast({ budgetCt: 60000, istKostenCt: 175000, nachtraege: GENEHMIGT });
    expect(f.budgetCt, "la commande d'origine reste lisible").toBe(60000);
    expect(f.rahmenCt).toBe(205000);
    expect(f.ueberBudget, "1750 € sur un cadre de 2050 €").toBe(false);
    expect(f.budgetRestCt).toBe(30000);
    expect(f.budgetQuote).toBe(85.37);
  });

  it("⑫ la phrase du forecast ne parle plus d'un dépassement inexistant", () => {
    const f = forecast({ budgetCt: 60000, istKostenCt: 175000, nachtraege: GENEHMIGT });
    expect(f.text).not.toContain("überschritten");
    // La marge, elle, reste ce qu'elle est : 1450 € acquis − 1750 € de coûts.
    expect(f.margeSicherCt).toBe(-30000);
  });

  it("⑬ un vrai dépassement se dit encore — on n'a pas éteint l'alarme", () => {
    const f = forecast({ budgetCt: 60000, istKostenCt: 300000, nachtraege: GENEHMIGT });
    expect(f.ueberBudget).toBe(true);
    expect(f.text).toContain("überschritten");
    expect(f.budgetRestCt).toBe(-95000);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
