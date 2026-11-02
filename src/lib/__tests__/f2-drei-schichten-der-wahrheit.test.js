// ============================================================
//  F2 · 28.09.2026 — TROIS COUCHES DE VÉRITÉ, JAMAIS MÉLANGÉES.
//
//  Ce que le diagnostic a mesuré, phrase trois : « Le prévu, le constaté et le
//  signé se confondent. Une croix au plan fabrique un LN `akzeptiert` sans
//  document (`ln/logic.js:127`). Un bouton de l'onglet Klassisch accepte une
//  photo jamais ouverte (`App.jsx:9580`). Une sortie de stock vaut
//  consommation. » Chaque fois, une couche SUPÉRIEURE est déduite d'une
//  INFÉRIEURE, et personne ne peut plus dire d'où le fait vient.
//
//  La phase A pose LA FORME et LA PORTE, rien de plus : les écrans ne changent
//  pas encore. Ce banc mesure donc les deux, et il mesure aussi que l'ancienne
//  provenance (`herkunftText`, « qui a attribué ») continue de fonctionner —
//  elle est lue par dix écrans, elle n'est pas remplacée.
//
//  DEUX ÉTAGES.
//    UNITÉ  — la forme, le rang des couches, la porte et son motif.
//    CHAÎNE — les trois refus RÉELS du diagnostic rejoués sur la porte.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  HERKUNFT_SCHICHTEN, herkunftSchichtRang, istHerkunftSchicht, herkunftForm,
  herkunftPruefen, herkunftUeberschreibtNachUnten, herkunftText, herkunftFelder,
  HERKUNFT_OHNE_SCHICHT, HERKUNFT_OHNE_QUELLE, HERKUNFT_OHNE_AUTOR,
} from "../herkunft.js";

describe("UNITÉ · la forme et le rang des couches", () => {
  it("① trois couches, dans l'ordre : plan, befund, beleg", () => {
    expect(HERKUNFT_SCHICHTEN).toEqual(["plan", "befund", "beleg"]);
    expect(herkunftSchichtRang("plan")).toBe(0);
    expect(herkunftSchichtRang("BEFUND")).toBe(1);
    expect(herkunftSchichtRang("beleg")).toBe(2);
    expect(herkunftSchichtRang("unterschrieben"), "une couche inventée n'existe pas").toBe(-1);
    expect(istHerkunftSchicht("beleg")).toBe(true);
    expect(istHerkunftSchicht("")).toBe(false);
  });

  it("② la forme est UNIQUE, et ne remplit rien par déduction", () => {
    expect(herkunftForm({ schicht: "Beleg", quelle: " LNW-Rücklauf ", autor: " Anna ",
      zeit: "2026-09-28T09:00:00.000Z", version: "2" })).toEqual({
      schicht: "beleg", quelle: "LNW-Rücklauf", autor: "Anna",
      zeit: "2026-09-28T09:00:00.000Z", version: "2" });
    expect(herkunftForm()).toEqual({ schicht: "", quelle: "", autor: "", zeit: "", version: "" });
    expect(herkunftForm({ schicht: "befund" }).autor, "l'auteur inconnu reste vide").toBe("");
  });
});

describe("UNITÉ · la porte, et son motif", () => {
  it("③ le PLAN n'exige pas de source : il ne prouve rien et ne le prétend pas", () => {
    expect(herkunftPruefen({ schicht: "plan" })).toEqual({ ok: true, grund: "" });
  });

  it("④ un BEFUND sans source ou sans auteur est REFUSÉ, motif nommé", () => {
    expect(herkunftPruefen({ schicht: "befund" }))
      .toEqual({ ok: false, grund: HERKUNFT_OHNE_QUELLE });
    expect(herkunftPruefen({ schicht: "befund", quelle: "Durchführung" }))
      .toEqual({ ok: false, grund: HERKUNFT_OHNE_AUTOR });
    expect(herkunftPruefen({ schicht: "befund", quelle: "Durchführung", autor: "Einsatzleitung" }))
      .toEqual({ ok: true, grund: "" });
  });

  it("⑤ un BELEG suit la même règle que le Befund", () => {
    expect(herkunftPruefen({ schicht: "beleg", autor: "Anna" }).grund).toBe(HERKUNFT_OHNE_QUELLE);
    expect(herkunftPruefen({ schicht: "beleg", quelle: "LNW-Rücklauf", autor: "Anna" }).ok).toBe(true);
  });

  it("⑥ sans couche, ce n'est pas une provenance — et le refus le DIT", () => {
    expect(herkunftPruefen({}).grund).toBe(HERKUNFT_OHNE_SCHICHT);
    expect(herkunftPruefen(null).grund).toBe(HERKUNFT_OHNE_SCHICHT);
    expect(herkunftPruefen({ schicht: "unterschrieben", quelle: "x", autor: "y" }).grund)
      .toBe(HERKUNFT_OHNE_SCHICHT);
  });

  it("⑦ une couche ne se laisse pas écraser par une plus basse en silence", () => {
    const beleg = { schicht: "beleg" }, befund = { schicht: "befund" }, plan = { schicht: "plan" };
    expect(herkunftUeberschreibtNachUnten(beleg, plan), "le plan ne défait pas une preuve").toBe(true);
    expect(herkunftUeberschreibtNachUnten(beleg, befund)).toBe(true);
    expect(herkunftUeberschreibtNachUnten(befund, beleg), "la preuve monte, c'est permis").toBe(false);
    expect(herkunftUeberschreibtNachUnten(plan, befund)).toBe(false);
    expect(herkunftUeberschreibtNachUnten(beleg, beleg), "même couche : l'écart doit se voir").toBe(true);
    expect(herkunftUeberschreibtNachUnten(null, beleg), "couche inconnue : on ne décide pas").toBe(false);
  });
});

describe("CHAÎNE · les trois faits du diagnostic, rejoués sur la porte", () => {
  it("⑧ « une croix au plan » ne peut pas devenir un LN accepté", () => {
    // Le plan coche `ln` ; le LN accepté est un BELEG. Sans document ni
    // personne qui l'accepte, la porte refuse — c'est exactement ce que
    // `ln/logic.js:127` fabriquait en silence.
    const ausDemPlan = { schicht: "beleg", quelle: "", autor: "" };
    expect(herkunftPruefen(ausDemPlan).ok).toBe(false);
    expect(herkunftPruefen(ausDemPlan).grund).toBe(HERKUNFT_OHNE_QUELLE);
    // Le vrai chemin : une pièce déposée, par quelqu'un, à une heure.
    const echterBeleg = herkunftForm({ schicht: "beleg", quelle: "LNW-Rücklauf KW38",
      autor: "LN-Management", zeit: "2026-09-28T09:00:00.000Z", version: "1" });
    expect(herkunftPruefen(echterBeleg).ok).toBe(true);
  });

  it("⑨ « une sortie de stock » n'est pas une consommation confirmée", () => {
    const ausgang = herkunftForm({ schicht: "plan", quelle: "Wochenplan", autor: "Dispo" });
    const verbrauch = herkunftForm({ schicht: "befund", quelle: "Material · verbrauch",
      autor: "Sakra", zeit: "2026-09-28T16:00:00.000Z" });
    expect(herkunftPruefen(ausgang).ok).toBe(true);
    expect(herkunftPruefen(verbrauch).ok).toBe(true);
    // …et le constat ne se déduit pas de la sortie : c'est une AUTRE couche.
    expect(herkunftSchichtRang(verbrauch.schicht)).toBeGreaterThan(herkunftSchichtRang(ausgang.schicht));
    expect(herkunftUeberschreibtNachUnten(verbrauch, ausgang),
      "reposer le plan sur un constat effacerait le constat").toBe(true);
  });

  it("⑩ l'ancienne provenance (« qui a attribué ») continue de fonctionner", () => {
    const rec = { ...herkunftFelder("Anna Muster", "2026-09-28T09:00:00.000Z") };
    expect(rec.zugeordnetVon).toBe("Anna Muster");
    // `dateLabel` écrit l'année sur deux chiffres — c'est la forme de la maison.
    expect(herkunftText(rec)).toBe("Anna Muster · 28.09.26");
    expect(herkunftText({}), "un enregistrement muet n'invente rien").toBe("");
  });
});
