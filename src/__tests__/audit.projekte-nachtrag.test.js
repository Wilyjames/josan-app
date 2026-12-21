// ============================================================
//  Test final 10.08 · F10 — S-091 → S-100 : DU CADRE CONTRACTUEL À LA RECETTE.
//
//  La chaîne `U-012`/`U-013` en entier, sur deux projets construits pour
//  s'opposer :
//
//   · `PROJEKT-001` — 32 h vendues, 70 h faites. Le dépassement se voit, se
//     chiffre, et peut devenir de l'argent SI le client dit oui.
//   · `PROJEKT-002` — 100 h vendues, 80 h faites, des coûts qui explosent
//     quand même. Le projet perd de l'argent et **aucun Nachtrag ne le
//     sauvera** : on n'a pas dépassé le devis, on l'a mal vendu.
//
//  Le fil rouge du §9.3, mot pour mot dans le code : « Erlös seulement si
//  genehmigt ». Tant que le client n'a pas dit oui, le montant est une
//  DEMANDE, pas une recette — et un chiffre d'affaires qui se nourrit
//  d'espoirs est un mensonge qui se découvre en fin d'année.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  nachtragKandidaten, budgetStand, budgetHinweis, naechsteNachtragNr,
} from "../modules/projekte/logic.js";
import {
  nachtragUebergangFehler, nachtragErloesCt, forecast, nachtragUebersicht,
  NACHTRAG_UEBERGANG,
} from "../modules/projekte/nachtrag.js";

const EUR = (ct) => Math.round(ct) / 100;

// ---- PROJEKT-001 : 32 h vendues à 25 €/h, budget 600 € ----
const P1 = {
  id: "PROJEKT-001", kunde: "DB Netz", nr: "P-001",
  budget: { gesamt: 600 },
  sollStunden: { 100: 32 },
  preise: { 100: 25 },
};
const ist1 = { stunden: { 100: 70 }, material: {}, ausserhalb: [], ausfaelle: [], verbraucht: 0 };

// ---- PROJEKT-002 : 100 h vendues, 80 h faites, coûts au-delà du budget ----
const P2 = {
  id: "PROJEKT-002", kunde: "DB Netz", nr: "P-002",
  budget: { gesamt: 2000 },
  sollStunden: { 100: 100 },
  preise: { 100: 25 },
};
const ist2 = { stunden: { 100: 80 }, material: {}, ausserhalb: [], ausfaelle: [], verbraucht: 2400 };

// ============================================================
//  S-092 / S-093 — LE CADRE, PUIS CE QUI A VRAIMENT ÉTÉ FAIT
// ============================================================
describe("S-092 / S-093 · 32 vendues, 70 faites, 38 de Mehrleistung", () => {
  it("① le cadre contractuel est posé — et il est lisible", () => {
    expect(P1.sollStunden["100"], "beauftragt").toBe(32);
    expect(budgetStand(P1, { verbraucht: 0 }).gesamt).toBe(600);
  });

  it("② le dépassement est détecté, chiffré, et nommé par sa différence", () => {
    const k = nachtragKandidaten({ projekt: P1, ist: ist1 });
    const st = k.find((x) => x.ref === "st:100");
    expect(st, "la machine détecte — l'homme décidera (n°34)").toBeTruthy();
    expect(st.menge, "70 − 32 = 38 h de Mehrleistung").toBe(38);
    expect(st.betrag, "38 h × 25 €").toBe(950);
    expect(st.betreff).toContain("70 h geleistet");
    expect(st.betreff).toContain("32 h vereinbart");
  });

  it("③ un candidat déjà saisi ne se propose pas deux fois", () => {
    const dejaLa = [{ projektId: "PROJEKT-001", ref: "st:100", status: "erfasst" }];
    const k = nachtragKandidaten({ projekt: P1, ist: ist1, vorhandene: dejaLa });
    expect(k.find((x) => x.ref === "st:100"), "le doublon est bloqué par sa ref").toBeFalsy();
  });

  it("④ un Nachtrag REFUSÉ rouvre le candidat — un non n'efface pas le fait", () => {
    const refuse = [{ projektId: "PROJEKT-001", ref: "st:100", status: "abgelehnt" }];
    const k = nachtragKandidaten({ projekt: P1, ist: ist1, vorhandene: refuse });
    expect(k.find((x) => x.ref === "st:100")).toBeTruthy();
  });

  it("⑤ les numéros se suivent sans trou", () => {
    expect(naechsteNachtragNr([], "PROJEKT-001")).toBe("N-001");
    expect(naechsteNachtragNr([{ projektId: "PROJEKT-001" }], "PROJEKT-001")).toBe("N-002");
  });
});

// ============================================================
//  S-094 / S-095 / S-098 — LE CHEMIN, ET QUI A LE DROIT
// ============================================================
describe("S-094 → S-098 · le circuit du Nachtrag, et la porte de la GF", () => {
  it("① on ne soumet pas au client ce que personne n'a relu", () => {
    // Le §S-094/095 dit « erfasst » puis « eingereicht ». L'app en fait TROIS
    // étapes : la Prüfung s'intercale, volontairement.
    expect(nachtragUebergangFehler("erfasst", "eingereicht"),
      "le saut direct est refusé — et le refus se motive").toBeTruthy();
    expect(nachtragUebergangFehler("erfasst", "pruefung")).toBeNull();
    expect(nachtragUebergangFehler("pruefung", "eingereicht")).toBeNull();
  });

  it("② SEULE la Geschäftsführung tranche — §9.3", () => {
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: false }))
      .toBe("nur die Geschäftsführung entscheidet über einen Nachtrag");
    expect(nachtragUebergangFehler("eingereicht", "abgelehnt", { istGf: false })).toBeTruthy();
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: true })).toBeNull();
  });

  it("③ le garde-fou est FERMÉ par défaut — un appelant qui s'oublie ne passe pas", () => {
    // `istGf` vaut false quand l'option n'est pas donnée : un verrou qui
    // s'ouvre sur l'étourderie ne garde rien.
    expect(nachtragUebergangFehler("eingereicht", "genehmigt")).toBeTruthy();
  });

  it("④ on ne facture jamais ce que le client n'a pas accepté", () => {
    expect(nachtragUebergangFehler("eingereicht", "abgerechnet", { istGf: true }),
      "eingereicht → abgerechnet saute le oui du client").toBeTruthy();
    expect(nachtragUebergangFehler("genehmigt", "abgerechnet", { istGf: true })).toBeNull();
  });

  it("⑤ un refus se retravaille, il ne s'efface pas ; un abgerechnet est terminal", () => {
    expect(NACHTRAG_UEBERGANG.abgelehnt).toEqual(["pruefung"]);
    expect(NACHTRAG_UEBERGANG.abgerechnet, "rien après la facture").toEqual([]);
  });
});

// ============================================================
//  S-096 / S-097 — LA CRÉANCE N'EST PAS UNE RECETTE
// ============================================================
describe("S-096 / S-097 · « Erlös seulement si genehmigt »", () => {
  const nt = (status) => ({ id: "n1", projektId: "PROJEKT-001", status, betragCt: 95000 });

  it("① avant le oui du client : AUCUNE recette acquise", () => {
    for (const st of ["erfasst", "pruefung", "eingereicht"])
      expect(nachtragErloesCt(nt(st)), st).toBe(0);
  });

  it("② le refus ne rapporte rien non plus, évidemment", () => {
    expect(nachtragErloesCt(nt("abgelehnt"))).toBe(0);
  });

  it("③ genehmigt — et abgerechnet, qui est un genehmigt facturé", () => {
    expect(EUR(nachtragErloesCt(nt("genehmigt")))).toBe(950);
    expect(EUR(nachtragErloesCt(nt("abgerechnet")))).toBe(950);
  });

  it("④ le forecast tient les deux colonnes SÉPARÉES, et le dit en toutes lettres", () => {
    const avant = forecast({ budgetCt: 60000, istKostenCt: 140000, nachtraege: [nt("eingereicht")] });
    expect(EUR(avant.nachtragOffenCt), "l'espoir chiffré").toBe(950);
    expect(avant.nachtragGenehmigtCt, "…et rien d'acquis").toBe(0);
    expect(avant.hinweis).toContain("noch nicht genehmigt");
    expect(avant.margeSicherCt, "la marge sûre reste négative").toBeLessThan(0);
    expect(avant.margeMoeglichCt, "…la marge possible, elle, remonte")
      .toBeGreaterThan(avant.margeSicherCt);

    const apres = forecast({ budgetCt: 60000, istKostenCt: 140000, nachtraege: [nt("genehmigt")] });
    expect(EUR(apres.nachtragGenehmigtCt), "le oui du client fait basculer la colonne").toBe(950);
    expect(apres.nachtragOffenCt).toBe(0);
    expect(apres.hinweis, "…et l'avertissement s'éteint").toBe("");
    expect(apres.margeSicherCt, "la même somme, mais ACQUISE")
      .toBe(avant.margeMoeglichCt);
  });

  it("⑤ un Nachtrag qui dort est signalé — un espoir oublié n'est pas un espoir", () => {
    const u = nachtragUebersicht(
      [{ id: "n9", status: "erfasst", betragCt: 95000, createdAt: "2026-07-01" }],
      { heute: new Date("2026-08-10T12:00:00") });
    expect(u.liegenGeblieben, "40 jours en Entwurf").toHaveLength(1);
    expect(u.text).toContain("1 liegt seit mindestens 40 Tagen");   // m1/ba-04 (revue F9) : le fait gardé (un Nachtrag qui dort est signalé) reste ; le texte dit le singulier et la durée réelle
  });
});

// ============================================================
//  S-100 — LE PROJET QUI PERD, ET QU'AUCUN NACHTRAG NE SAUVERA
// ============================================================
describe("S-100 · rouge, et sans issue par le Nachtrag", () => {
  it("① le budget est dépassé, et l'app le dit en euros", () => {
    const b = budgetStand(P2, ist2);
    expect(b.stufe).toBe("ueber");
    expect(b.rest, "2000 vendus, 2400 dépensés").toBe(-400);
  });

  it("② AUCUN Nachtrag facturable — on n'a pas dépassé le devis, on l'a mal vendu", () => {
    const k = nachtragKandidaten({ projekt: P2, ist: ist2 });
    const facturables = k.filter((x) => x.betrag > 0);
    expect(facturables, "80 h faites sur 100 vendues : rien à réclamer au client")
      .toHaveLength(0);
  });

  // ------------------------------------------------------------
  //  13.08 · n°116 — CE BANC A CHANGÉ D'AVIS, ET C'EST LE SUJET.
  //
  //  Il vérifiait que l'alerte budget figurait parmi les CANDIDATS, « à 0 €,
  //  donc inoffensive ». En jouant S-100 dans l'app, on a vu ce que le banc
  //  ne pouvait pas voir : chaque ligne de cette liste porte un bouton
  //  « ⚖ Als Nachtrag erfassen ». Un montant à zéro n'empêche personne de
  //  cliquer — et un projet à 80 h sur 100 se retrouvait proposé à la
  //  facturation alors que rien n'était au-dessus du Soll.
  //
  //  Décision de Proprietaire le 13.08 : l'alerte informe, elle ne propose plus.
  //  L'information ne se perd pas — elle change de place et de nature.
  //  Encore un cas où un banc vert cachait ce que l'écran montrait.
  // ------------------------------------------------------------
  it("③ l'alerte budget a QUITTÉ les candidats — plus de bouton à cliquer", () => {
    const k = nachtragKandidaten({ projekt: P2, ist: ist2 });
    expect(k.find((x) => x.typ === "budget"), "un 0 € n'empêche pas de cliquer").toBeUndefined();
  });

  it("③ bis …et elle vit toujours, comme avertissement de pilotage", () => {
    const h = budgetHinweis({ projekt: P2, ist: ist2 });
    expect(h, "le mur est toujours annoncé").toBeTruthy();
    expect(["warnung", "ueber"]).toContain(h.stufe);
    expect(h.text).toMatch(/Budget/);
  });

  it("④ la marge reste rouge même en comptant TOUS les espoirs", () => {
    const f = forecast({ budgetCt: 200000, istKostenCt: 240000, erloesGesichertCt: 200000,
      nachtraege: nachtragKandidaten({ projekt: P2, ist: ist2 })
        .filter((x) => x.betrag > 0)
        .map((x, i) => ({ id: "k" + i, status: "eingereicht", betragCt: x.betrag * 100 })) });
    expect(f.ueberBudget).toBe(true);
    expect(f.margeSicherCt).toBeLessThan(0);
    expect(f.margeMoeglichCt,
      "aucun espoir à ajouter : la marge possible ne dépasse pas la marge sûre")
      .toBe(f.margeSicherCt);
  });

  it("⑤ le contraste avec PROJEKT-001 est le cœur du scénario", () => {
    const k1 = nachtragKandidaten({ projekt: P1, ist: ist1 }).filter((x) => x.betrag > 0);
    const k2 = nachtragKandidaten({ projekt: P2, ist: ist2 }).filter((x) => x.betrag > 0);
    expect(k1.length, "dépassement du VOLUME → une créance existe").toBeGreaterThan(0);
    expect(k2.length, "dépassement du COÛT seul → personne à qui la présenter").toBe(0);
  });
});

// ============================================================
//  S-099 — DÉFAUT n°44 : LE OUI DU CLIENT NE SE FACTURAIT PAS TOUT SEUL.
//
//  Un Nachtrag `genehmigt` est une somme que le CLIENT A ACCEPTÉE. Avant
//  correction, deux silences la laissaient dormir :
//   ① `nachtragUebersicht` ne signalait que `erfasst` et `pruefung` — des
//      brouillons. Le dossier accepté-non-facturé n'était nulle part ;
//   ② la cloche du `genehmigt` ne partait qu'au Projektmanager, celui qui
//      l'avait demandé. Le LN-Management — qui rapproche les Rechnungen des
//      Baustellen — n'en entendait jamais parler.
//
//  Une créance acquise et jamais réclamée : le contraire exact du §9.3, qui
//  interdit de compter un espoir comme une recette. Ici on faisait l'inverse —
//  on oubliait une recette bien réelle.
// ============================================================
describe("S-099 · un Nachtrag accepté ne doit pas dormir", () => {
  const genehmigtLe = (datum) => ([{ id: "n7", status: "genehmigt", betragCt: 95000,
    createdAt: datum, updatedAt: datum }]);

  it("① accepté et non facturé depuis 10 jours : l'app le dit", () => {
    const u = nachtragUebersicht(genehmigtLe("2026-07-31"),
      { heute: new Date("2026-08-10T12:00:00") });
    expect(u.liegenGeblieben, "AVANT : la liste ignorait les genehmigt").toHaveLength(1);
    expect(u.liegenGeblieben[0].status).toBe("genehmigt");
    expect(u.liegenGeblieben[0].text).toContain("nicht abgerechnet");
    expect(u.liegenGeblieben[0].betragCt, "et il porte son montant").toBe(95000);
  });

  it("② il est signalé DEUX FOIS plus tôt qu'un brouillon — il pèse plus lourd", () => {
    const heute = new Date("2026-08-10T12:00:00");
    // 8 jours : sous le seuil des brouillons (14), au-dessus de celui-ci (7).
    const g = nachtragUebersicht(genehmigtLe("2026-08-02"), { heute });
    expect(g.liegenGeblieben, "accepté par le client : on n'attend pas 14 jours").toHaveLength(1);
    const brouillon = nachtragUebersicht(
      [{ id: "n8", status: "erfasst", betragCt: 95000, createdAt: "2026-08-02" }], { heute });
    expect(brouillon.liegenGeblieben, "un brouillon de 8 jours reste dans les temps").toHaveLength(0);
  });

  it("③ une fois facturé, il se tait — abgerechnet n'attend plus rien", () => {
    const u = nachtragUebersicht(
      [{ id: "n7", status: "abgerechnet", betragCt: 95000, createdAt: "2026-06-01" }],
      { heute: new Date("2026-08-10T12:00:00") });
    expect(u.liegenGeblieben).toHaveLength(0);
  });

  it("④ un refus ne dort pas non plus — il n'y a rien à encaisser", () => {
    const u = nachtragUebersicht(
      [{ id: "n7", status: "abgelehnt", betragCt: 95000, createdAt: "2026-06-01" }],
      { heute: new Date("2026-08-10T12:00:00") });
    expect(u.liegenGeblieben).toHaveLength(0);
  });

  it("⑤ le montant accepté reste compté comme ACQUIS — le §9.3 n'a pas bougé", () => {
    const u = nachtragUebersicht(genehmigtLe("2026-07-31"),
      { heute: new Date("2026-08-10T12:00:00") });
    expect(u.genehmigtCt, "signaler qu'il dort ne le retire pas des recettes").toBe(95000);
    expect(u.offenCt).toBe(0);
  });
});
