// ============================================================
//  S03 — « Der Kasten, der sich nach der Bestaetigung bewegt » (05.09.2026)
//
//  Le terrain, mot pour mot : « 17:20 — Kevin Braun accepte le Tausch. Ali
//  sort du jeudi, Hasan y entre (Hasan est déjà au chantier le jeudi ⇒
//  DOUBLON : la maison doit refuser ou alerter, et c'est le vrai bord). Le
//  Tausch se rabat sur Marek Nowak. »
//  Impact attendu, ligne `Antraege` : « tentative Ali↔Hasan REFUSÉE ("Hasan
//  bereits eingeplant"), Ali↔Marek acceptée ».
//  Signature d'échec nommée par le scénario : « Hasan planifié deux fois le
//  même jeudi ».
//
//  Ce que le banc mesure, c'est la PORTE — `tauschImPlan`, la seule fonction
//  qui écrit un échange dans le plan. Elle voyait le bloc, la ligne, la case
//  et le décompte ; elle ne regardait jamais si le repreneur travaillait déjà
//  ce jour-là. L'écran, lui, le disait DÉJÀ après coup (puce ambre « Doppel:
//  2× »). C'est la famille du n°191 retournée : une règle affichée qu'aucune
//  porte ne consulte au moment du fait.
// ============================================================
import { describe, it, expect } from "vitest";
import { tauschImPlan, schonEingeplantAmTag, TAUSCH_REFUS, TAUSCH_REFUS_TEXT } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";

const leereZeile = () => ({ perDay: Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** KW37 du scénario : BS-KETTE-NORD, jeudi (index 3), quatre hommes.
 *  Ali (ligne 0) est celui dont on veut échanger la case. */
function kw37() {
  const b = emptyBlock();
  b.titles[3] = "BS-KETTE-NORD";
  b.days[3] = { ...b.days[3], uhrzeit: "13:00-23:00", kunde: "KD-NORD", anr: "AU-2026-0912" };
  b.pers = [leereZeile(), leereZeile(), leereZeile(), leereZeile()];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Ali Demir", abgerechnet: "", auto: "" };
  b.pers[1].perDay[3] = { funktion: "325 BÜP", gemeldet: "Marek Nowak", abgerechnet: "", auto: "" };
  b.pers[2].perDay[3] = { funktion: "150 SA", gemeldet: "Hasan Yilmaz", abgerechnet: "", auto: "" };
  b.pers[3].perDay[3] = { funktion: "100 SI", gemeldet: "Piotr Kowal", abgerechnet: "", auto: "" };
  return { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
}
const REF_ALI = { block: 0, pi: 0, tag: 3 };

describe("S03 · le doublon du jeudi — la porte refuse AVANT d'écrire", () => {
  it("① ⭐ Ali↔Hasan est REFUSÉ : Hasan est déjà au chantier ce jeudi", () => {
    const w = kw37();
    const v = tauschImPlan(w, REF_ALI, "Hasan Yilmaz");
    expect(v.ok, "le scénario l'exige : « la maison doit refuser ou alerter »").toBe(false);
    expect(v.grund).toBe(TAUSCH_REFUS.doppelt);
    expect(v.wer, "le refus doit NOMMER l'homme — « Hasan bereits eingeplant »")
      .toBe("Hasan Yilmaz");
    expect(v.wo, "…et le chantier qui l'occupe déjà").toBe("BS-KETTE-NORD");
  });

  it("② ⭐ et RIEN n'a bougé dans le plan — le refus vient avant l'écriture", () => {
    const w = kw37();
    tauschImPlan(w, REF_ALI, "Hasan Yilmaz");
    expect(w.blocks[0].pers[0].perDay[3].gemeldet, "la case d'Ali").toBe("Ali Demir");
    expect(w.blocks[0].pers[2].perDay[3].gemeldet, "la case de Hasan").toBe("Hasan Yilmaz");
  });

  it("③ ⭐ le rabattement sur Marek… est refusé AUSSI, et pour la même raison", () => {
    // Marek est lui aussi au jeudi dans le sol de S01. Le scénario le nomme
    // comme la solution — mais la solution n'est vraie que si sa case du
    // jeudi est libre. La porte ne fait pas de faveur au nom qu'on préfère :
    // elle dit « déjà eingeplant » à qui l'est. C'est ce que l'Einsatzleitung
    // doit lire pour choisir un homme qui, lui, est libre.
    const v = tauschImPlan(kw37(), REF_ALI, "Marek Nowak");
    expect(v.ok).toBe(false);
    expect(v.grund).toBe(TAUSCH_REFUS.doppelt);
    expect(v.wer).toBe("Marek Nowak");
  });

  it("④ ⭐ un homme LIBRE ce jeudi-là reprend la case sans un mot", () => {
    const w = kw37();
    const v = tauschImPlan(w, REF_ALI, "Ionut Rusu");
    expect(v.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[3].gemeldet).toBe("Ionut Rusu");
    expect(v.snap.u, "l'empreinte porte la NOUVELLE heure du jeudi").toBe("13:00-23:00");
  });

  it("⑤ le doublon traverse les Baustellen — un deuxième Kasten compte autant", () => {
    const w = kw37();
    const b2 = emptyBlock();
    b2.titles[3] = "BS-KETTE-SUED";
    b2.days[3] = { ...b2.days[3], uhrzeit: "06:00-16:00", kunde: "KD-SUED" };
    b2.pers = [leereZeile()];
    b2.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Elena Marin", abgerechnet: "", auto: "" };
    w.blocks.push(b2);
    const v = tauschImPlan(w, REF_ALI, "Elena Marin");
    expect(v.ok, "un homme n'est pas moins doublé parce que c'est un autre chantier").toBe(false);
    expect(v.wo).toBe("BS-KETTE-SUED");
  });

  it("⑥ le MARDI de Hasan ne gêne pas l'échange du JEUDI", () => {
    const w = kw37();
    const b = w.blocks[0];
    b.titles[1] = "BS-KETTE-NORD";
    b.days[1] = { ...b.days[1], uhrzeit: "06:00-16:00", kunde: "KD-NORD" };
    b.pers[2].perDay[1] = { funktion: "150 SA", gemeldet: "Hasan Yilmaz", abgerechnet: "", auto: "" };
    // …et on libère son jeudi : le doublon disparaît, l'échange passe.
    b.pers[2].perDay[3] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    expect(tauschImPlan(w, REF_ALI, "Hasan Yilmaz")).toMatchObject({ ok: true });
  });

  it("⑦ une Schicht où PERSONNE ne va n'occupe pas l'homme (Storniert, Ausfall)", () => {
    // Même autorité que partout ailleurs (`niemandVorOrt`) : un jour annulé
    // ne peut pas empêcher un échange sur un jour qui, lui, a lieu.
    for (const st of ["Storniert", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      const w = kw37();
      const b2 = emptyBlock();
      b2.titles[3] = "BS-KETTE-NACHT";
      b2.days[3] = { ...b2.days[3], uhrzeit: "21:00-05:00", kunde: "KD-NORD", status: st };
      b2.pers = [leereZeile()];
      b2.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Ionut Rusu", abgerechnet: "", auto: "" };
      w.blocks.push(b2);
      expect(tauschImPlan(w, REF_ALI, "Ionut Rusu"), st).toMatchObject({ ok: true });
    }
  });

  it("⑧ un jour SANS Schicht (ni heure, ni client, ni n°, ni titre) ne double personne", () => {
    const w = kw37();
    const b2 = emptyBlock();
    b2.pers = [leereZeile()];
    b2.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Ionut Rusu", abgerechnet: "", auto: "" };
    w.blocks.push(b2);
    expect(tauschImPlan(w, REF_ALI, "Ionut Rusu")).toMatchObject({ ok: true });
  });

  it("⑨ `abgerechnet` compte comme présence — c'est lui qui nomme l'homme payé", () => {
    // `weekEinsaetze` : name = abgerechnet || gemeldet. Un homme décompté
    // sous ce champ est bien au travail ce jour-là.
    const w = kw37();
    w.blocks[0].pers[2].perDay[3] = { funktion: "150 SA", gemeldet: "",
      abgerechnet: "Hasan Yilmaz", auto: "" };
    expect(tauschImPlan(w, REF_ALI, "Hasan Yilmaz")).toMatchObject({
      ok: false, grund: TAUSCH_REFUS.doppelt });
  });

  it("⑩ un espace surnuméraire ne fait pas passer le doublon (`gleicherName`)", () => {
    const w = kw37();
    expect(tauschImPlan(w, REF_ALI, "  Hasan   Yilmaz ")).toMatchObject({
      ok: false, grund: TAUSCH_REFUS.doppelt });
  });

  it("⑪ se retrouver SOI-MÊME dans la case échangée n'est pas un doublon", () => {
    const w = kw37();
    w.blocks[0].pers[0].perDay[3].abgerechnet = "Carla Süß";
    expect(tauschImPlan(w, REF_ALI, "Carla Süß")).toMatchObject({ ok: true });
  });

  it("⑫ le motif a son mot, et l'appelant peut l'afficher sans le fabriquer", () => {
    expect(TAUSCH_REFUS_TEXT[TAUSCH_REFUS.doppelt]).toBeTruthy();
  });

  it("⑬ la recherche seule rend le chantier, ou une chaîne vide — jamais une exception", () => {
    expect(schonEingeplantAmTag(kw37(), REF_ALI, "Hasan Yilmaz")).toBe("BS-KETTE-NORD");
    expect(schonEingeplantAmTag(kw37(), REF_ALI, "Sabine Klar")).toBe("");
    expect(schonEingeplantAmTag(null, REF_ALI, "X")).toBe("");
    expect(schonEingeplantAmTag(kw37(), null, "X")).toBe("");
    expect(schonEingeplantAmTag(kw37(), REF_ALI, "")).toBe("");
    expect(schonEingeplantAmTag(kw37(), { block: 0, pi: 0, tag: 9 }, "Hasan Yilmaz")).toBe("");
  });
});
