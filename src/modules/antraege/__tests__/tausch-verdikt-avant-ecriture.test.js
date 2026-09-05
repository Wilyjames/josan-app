// ============================================================
//  11.08 · DÉFAUT n°71 — LE PLAN CHANGEAIT, ET L'APP DISAIT QUE NON.
//
//  `tauschAnwenden` écrivait son verdict DANS le mutateur d'`updateWeek` :
//
//      props.updateWeek(i, w => { verdikt = tauschImPlan(w, r, name); });
//      if (!verdikt.ok) throw new Error("… nicht mehr an ihrer Stelle …");
//
//  Or ce mutateur s'exécute à l'intérieur d'un updater React, pas dans la
//  foulée de l'appel. React l'évalue parfois sur-le-champ (optimisation
//  « eager state », quand la file d'updates est vide), parfois plus tard.
//  Le verdict était donc lu AVANT d'être écrit, une fois sur deux.
//
//  Mesuré à l'écran le 11.08 : le premier échange (file vide) a réussi ; le
//  second, lancé juste après l'approbation, a levé « Diese Schicht steht
//  nicht mehr an ihrer Stelle im Plan » — alors que le mutateur avait bel et
//  bien posé le nom. La cellule portait le repreneur, l'Antrag restait
//  `genehmigt`, et la Zusage n'était jamais reportée en confirmation.
//
//  **Le travail fait, annoncé non fait** — le mensonge que le garde-fou du
//  n°70 devait empêcher, exactement retourné.
//
//  La leçon, générale : *un jugement qui dépend du moment où le cadre se
//  réveille n'est pas un jugement.* On décide sur un double, on écrit après.
// ============================================================
import { describe, it, expect } from "vitest";
import { tauschImPlan, TAUSCH_REFUS, TAUSCH_REFUS_TEXT } from "../logic.js";

const woche = () => ({
  tag: "10.08-16.08.26",
  blocks: [{
    titles: ["FINALTEST-BAU-001", "FINALTEST-BAU-001", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00", tp: "Tor 3" }],
    pers: [
      { perDay: [{ funktion: "100 SI", gemeldet: "MA-01" }, { funktion: "100 SI", gemeldet: "MA-01" }] },
      { perDay: [{ funktion: "150 SA", gemeldet: "MA-03" }, { funktion: "100 SI", gemeldet: "MA-03" }] },
    ],
  }],
});

const REF = { weekTag: "10.08-16.08.26", block: 0, pi: 1, tag: 1, datum: "2026-08-11" };

/** Le geste corrigé : décider sur un double, écrire ensuite. */
const anwenden = (w, ref, name) => {
  const verdikt = tauschImPlan(JSON.parse(JSON.stringify(w)), ref, name);
  if (!verdikt.ok) return { verdikt, geschrieben: false };
  tauschImPlan(w, ref, name);
  return { verdikt, geschrieben: true };
};

describe("n°71 · on décide avant d'écrire", () => {
  it("① le verdict se prend SANS toucher au plan", () => {
    const w = woche();
    const kopie = JSON.parse(JSON.stringify(w));
    tauschImPlan(kopie, REF, "MA-02");
    expect(w.blocks[0].pers[1].perDay[1].gemeldet, "le vrai plan n'a pas bougé").toBe("MA-03");
    expect(kopie.blocks[0].pers[1].perDay[1].gemeldet, "le double, si").toBe("MA-02");
  });

  it("② un refus ne laisse AUCUNE trace dans le plan", () => {
    const w = woche();
    // pi hors de la liste : la ligne n'existe pas.
    const res = anwenden(w, { ...REF, pi: 9 }, "MA-02");
    expect(res.verdikt.ok).toBe(false);
    expect(res.geschrieben, "rien ne doit être écrit").toBe(false);
    expect(w.blocks[0].pers[1].perDay[1].gemeldet).toBe("MA-03");
  });

  it("③ le défaut, reproduit : l'ancien ordre écrivait MÊME en cas de refus", () => {
    // L'ancien code passait le VRAI plan au mutateur et lisait le verdict
    // après coup. Sur un cas acceptable dont le verdict arrivait trop tard,
    // le plan changeait et l'appelant levait quand même.
    const w = woche();
    let verdikt = { ok: false, grund: TAUSCH_REFUS.keine_zelle }; // valeur initiale
    const spaeter = () => { verdikt = tauschImPlan(w, REF, "MA-02"); };
    // …le mutateur s'exécute APRÈS la lecture :
    const luAvant = verdikt.ok;
    spaeter();
    expect(luAvant, "l'appelant lisait faux").toBe(false);
    expect(w.blocks[0].pers[1].perDay[1].gemeldet, "…et le plan avait changé").toBe("MA-02");
  });

  it("④ un échange valable écrit, et rend son empreinte", () => {
    const w = woche();
    const res = anwenden(w, REF, "MA-02");
    expect(res.verdikt.ok).toBe(true);
    expect(res.verdikt.vorher).toBe("MA-03");
    expect(w.blocks[0].pers[1].perDay[1].gemeldet).toBe("MA-02");
    // L'empreinte vient du PLAN, pas du schichtRef figé — sinon la
    // confirmation naît « geändert » (n°70).
    expect(res.verdikt.snap).toEqual({ d: "2026-08-11", u: "07:00-15:00",
      b: "FINALTEST-BAU-001", t: "Tor 3", f: "100 SI" });
  });

  it("⑤ la fonction reste celle du POSTE, pas celle de la personne", () => {
    const w = woche();
    anwenden(w, REF, "MA-02");
    expect(w.blocks[0].pers[1].perDay[1].funktion).toBe("100 SI");
  });

  it("⑥ chaque refus porte SON motif — plus une phrase pour trois causes", () => {
    for (const grund of ["kein_block", "keine_zeile", "keine_zelle"])
      expect(TAUSCH_REFUS_TEXT[grund], grund).toBeTruthy();
    const textes = new Set(Object.values(TAUSCH_REFUS_TEXT));
    // 05.09.2026 · S03 — le chiffre `3` était l'INVENTAIRE DU JOUR ; la règle,
    // elle, est la DISTINCTION : « plus une phrase pour trois causes ». Un
    // quatrième motif est entré (`doppelt` — le repreneur déjà eingeplant,
    // terrain S03) et le banc l'aurait déclaré faute alors qu'il obéit à la
    // règle. On mesure donc la règle, pas l'inventaire : autant de phrases
    // distinctes que de motifs nommés, et jamais moins que les trois d'origine.
    expect(textes.size, "chaque cause a SA phrase — aucune n'en partage une")
      .toBe(Object.keys(TAUSCH_REFUS_TEXT).length);
    expect(textes.size, "les trois causes d'origine restent nommées")
      .toBeGreaterThanOrEqual(3);
  });

  it("⑦ le bloc absent et le jour vide ne se disent plus pareil", () => {
    const sansBlock = tauschImPlan({ blocks: [] }, REF, "MA-02");
    expect(sansBlock.grund).toBe(TAUSCH_REFUS.kein_block);
    const w = woche();
    const sansTag = tauschImPlan(w, { ...REF, tag: 5 }, "MA-02");
    expect(sansTag.grund).toBe(TAUSCH_REFUS.keine_zelle);
    expect(TAUSCH_REFUS_TEXT[sansBlock.grund]).not.toBe(TAUSCH_REFUS_TEXT[sansTag.grund]);
  });
});
