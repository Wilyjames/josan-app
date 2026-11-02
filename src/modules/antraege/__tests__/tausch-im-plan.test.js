// ============================================================
//  11.08 — L'ÉCHANGE DE SCHICHT NE POUVAIT PAS ABOUTIR.
//
//  Le commit « Le Schichttausch va jusqu au bout » s'arrêtait à la dernière
//  ligne du parcours. `tauschAnwenden` (App.jsx) portait DEUX fautes, l'une
//  sur l'autre, et aucun banc ne pouvait les voir : la règle vivait dans un
//  composant qu'aucun test ne monte.
//
//   ① `updateWeek` appelé sans être en portée — `Dispo(props)` ne le
//      destructure pas. Appliquer un échange levait un ReferenceError.
//   ② la forme visée n'était pas celle de l'état vivant : `b.p[pi][tag]`
//      avec `zelle[1]` est la forme SÉRIALISÉE (woche.js:179), alors qu'en
//      mémoire un bloc porte `pers[pi].perDay[tag] = {funktion,gemeldet,…}`.
//      Même ① réparé, `b.p` valait `undefined`, et l'échange sortait par
//      « Diese Schicht steht nicht mehr an ihrer Stelle » — un message qui
//      accuse le plan d'un défaut de code.
//
//  Le garde-fou d'origine a bien tenu : la fonction LÈVE avant que l'Antrag
//  ne soit marqué fait. Rien n'a jamais été inscrit « échangé » sur un plan
//  inchangé. Elle cassait franchement au lieu de mentir.
//
//  La règle est désormais PURE : elle prend la semaine, elle rend son verdict.
// ============================================================
import { describe, it, expect } from "vitest";
import { tauschImPlan, TAUSCH_REFUS } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";

/** Une semaine vivante : lundi + mardi, deux personnes sur le bloc 0. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "FINALTEST-BAU-001";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.pers = [
    { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) },
    { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) },
  ];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Bruno Klein", abgerechnet: "", auto: "" };
  return { tag: "10.08-16.08.26", monday: new Date(2026, 7, 10).toISOString(), blocks: [b] };
}
const REF = { block: 0, pi: 0, tag: 0 };

describe("l'échange écrit dans le plan — la bonne case, la bonne forme", () => {
  it("① le nom change de main", () => {
    const w = woche();
    expect(tauschImPlan(w, REF, "Carla Süß")).toMatchObject({ ok: true });
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Carla Süß");
  });

  // n°70 : l'appelant doit reporter la Zusage du repreneur en confirmation.
  // Sans l'empreinte VUE PAR LE PLAN, cette confirmation naîtrait « geändert »
  // — présente, et sans effet sur la paie. C'est donc ici qu'elle se prend.
  it("① bis · il rend l'empreinte de la Schicht, et le nom qu'il remplace", () => {
    const w = woche();
    const v = tauschImPlan(w, REF, "Carla Süß");
    expect(v.vorher, "qui cède la Schicht").toBeTruthy();
    expect(v.snap, "de quoi bâtir l'empreinte").toBeTruthy();
    expect(v.snap.f, "la fonction reste celle du poste")
      .toBe(w.blocks[0].pers[0].perDay[0].funktion || "");
    expect(v.snap.u).toBe(w.blocks[0].days[0].uhrzeit || "");
  });

  it("② la FONCTION reste celle du poste, pas celle de la personne", () => {
    const w = woche();
    tauschImPlan(w, REF, "Carla Süß");
    expect(w.blocks[0].pers[0].perDay[0].funktion, "le poste ne suit pas la personne").toBe("100 SI");
  });

  it("③ personne d'autre n'est touché", () => {
    const w = woche();
    tauschImPlan(w, REF, "Carla Süß");
    expect(w.blocks[0].pers[1].perDay[0].gemeldet, "le collègue de la même Schicht").toBe("Bruno Klein");
    expect(w.blocks[0].pers[0].perDay[1].gemeldet, "le mardi de la même personne").toBe("");
  });

  it("④ la forme SÉRIALISÉE n'est pas celle-ci — c'était la faute ②", () => {
    // Un bloc au format de stockage (`p`, cases-tableaux) n'a pas de `pers` :
    // l'ancienne écriture visait ces cases-là et ne trouvait jamais rien.
    const w = { tag: "x", blocks: [{ p: [[["100 SI", "Anna Weber", "", ""]]] }] };
    expect(tauschImPlan(w, REF, "Carla Süß")).toEqual({ ok: false, grund: TAUSCH_REFUS.keine_zeile });
  });
});

describe("ce qu'il refuse, et pourquoi il le NOMME", () => {
  it("⑤ un bloc qui n'existe plus", () => {
    expect(tauschImPlan(woche(), { block: 9, pi: 0, tag: 0 }, "X"))
      .toEqual({ ok: false, grund: TAUSCH_REFUS.kein_block });
  });

  it("⑥ une ligne qui n'existe plus", () => {
    expect(tauschImPlan(woche(), { block: 0, pi: 9, tag: 0 }, "X"))
      .toEqual({ ok: false, grund: TAUSCH_REFUS.keine_zeile });
  });

  it("⑦ un jour hors de la semaine", () => {
    expect(tauschImPlan(woche(), { block: 0, pi: 0, tag: 9 }, "X"))
      .toEqual({ ok: false, grund: TAUSCH_REFUS.keine_zelle });
  });

  it("⑧ LE POINT DUR : une Schicht déjà décomptée refuse l'échange", () => {
    // `weekEinsaetze` lit `name = abgerechnet || gemeldet`. Écrire le seul
    // `gemeldet` ici produirait un échange ACCORDÉ, ÉCRIT, et INVISIBLE.
    const w = woche();
    w.blocks[0].pers[0].perDay[0].abgerechnet = "Anna Weber";
    const v = tauschImPlan(w, REF, "Carla Süß");
    expect(v.ok).toBe(false);
    expect(v.grund).toBe(TAUSCH_REFUS.abgerechnet);
    expect(v.wer, "le message doit pouvoir nommer qui").toBe("Anna Weber");
    expect(w.blocks[0].pers[0].perDay[0].gemeldet, "et rien n'a bougé").toBe("Anna Weber");
  });

  it("⑨ …sauf si c'est déjà décompté sur LE MÊME collègue — alors il n'y a rien à faire", () => {
    const w = woche();
    w.blocks[0].pers[0].perDay[0].abgerechnet = "Carla Süß";
    expect(tauschImPlan(w, REF, "Carla Süß")).toMatchObject({ ok: true });
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Carla Süß");
  });

  it("⑩ une semaine absente ou vide ne casse rien", () => {
    expect(tauschImPlan(null, REF, "X").ok).toBe(false);
    expect(tauschImPlan({}, REF, "X").ok).toBe(false);
    expect(tauschImPlan(woche(), null, "X").ok).toBe(false);
  });
});
