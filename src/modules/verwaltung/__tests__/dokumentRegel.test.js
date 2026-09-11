// Règle de blocage par les documents — RÉGLABLE (décision 24.07 : « on doit
// pouvoir einstellen la regle par rapport au document .. dans les reglages »).
//
// L'enjeu n'est pas théorique : passer au régime strict bloque d'un coup tous
// les Mitarbeiter au dossier incomplet. Le réglage doit donc être explicite,
// et le comportement par défaut ne doit JAMAIS changer tout seul.
import { describe, it, expect } from "vitest";
import {
  maPlanbar, nichtPlanbar, dokumentRegel, dokumentRegelLabel,
  DOKUMENT_REGELN, DOKUMENT_REGEL_STANDARD,
} from "../logic.js";

const inTagen = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const ANNA = { id: "ma-anna", name: "Anna Muster" };

const TYPEN = [
  { id: "t-arzt", name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA"] },
  { id: "t-seh", name: "Sehtest", voraussetzungFuerFunktionen: ["150 SA"] },
  { id: "t-frei", name: "Arbeitsvertrag" }, // pas une condition préalable
];
const FUNKTIONEN = ["150 SA"];

describe("quelle règle s'applique", () => {
  it("sans réglage : le comportement historique, jamais un durcissement surprise", () => {
    expect(dokumentRegel(null)).toBe("nur_abgelaufen");
    expect(dokumentRegel({})).toBe("nur_abgelaufen");
    expect(DOKUMENT_REGEL_STANDARD).toBe("nur_abgelaufen");
  });

  it("une valeur inconnue retombe sur le défaut — jamais sur le régime strict", () => {
    expect(dokumentRegel({ dokumentRegel: "quatsch" })).toBe("nur_abgelaufen");
    expect(dokumentRegel({ dokumentRegel: "" })).toBe("nur_abgelaufen");
  });

  it("les deux régimes sont nommés et lisibles à l'écran", () => {
    expect(DOKUMENT_REGELN).toEqual(["nur_abgelaufen", "auch_fehlend"]);
    for (const r of DOKUMENT_REGELN) expect(dokumentRegelLabel(r)).toBeTruthy();
    expect(dokumentRegelLabel("auch_fehlend")).not.toBe(dokumentRegelLabel("nur_abgelaufen"));
  });
});

describe("régime SOUPLE (défaut) — seul un document périmé bloque", () => {
  it("un dossier complet et valable ne bloque pas", () => {
    const docs = [
      { id: "d1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) },
      { id: "d2", mitarbeiterId: ANNA.id, typId: "t-seh", ablaufAm: inTagen(300) },
    ];
    expect(maPlanbar(docs, TYPEN, FUNKTIONEN).planbar).toBe(true);
  });

  it("un document PÉRIMÉ bloque, avec son motif", () => {
    const docs = [{ id: "d1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: "2020-01-01" }];
    const r = maPlanbar(docs, TYPEN, FUNKTIONEN);
    expect(r.planbar).toBe(false);
    expect(r.gruende[0].typName).toBe("Bahnärztliche Untersuchung");
  });

  it("un document MANQUANT ne bloque pas — on ne fige pas l'exploitation", () => {
    const docs = [{ id: "d1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) }];
    expect(maPlanbar(docs, TYPEN, FUNKTIONEN).planbar,
      "le Sehtest manque, mais la règle souple laisse travailler").toBe(true);
  });

  it("un document RENOUVELÉ débloque, même si l'ancien périmé reste au dossier", () => {
    const docs = [
      { id: "alt", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: "2020-01-01" },
      { id: "neu", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) },
    ];
    expect(maPlanbar(docs, TYPEN, FUNKTIONEN).planbar,
      "l'historique ne doit pas punir").toBe(true);
  });
});

describe("régime STRICT — un justificatif absent bloque aussi", () => {
  const streng = { dokumentRegel: "auch_fehlend" };

  it("le dossier complet passe toujours", () => {
    const docs = [
      { id: "d1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) },
      { id: "d2", mitarbeiterId: ANNA.id, typId: "t-seh", ablaufAm: inTagen(300) },
    ];
    expect(maPlanbar(docs, TYPEN, FUNKTIONEN, new Date(), streng).planbar).toBe(true);
  });

  it("un justificatif JAMAIS déposé bloque, et le motif dit lequel", () => {
    const docs = [{ id: "d1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) }];
    const r = maPlanbar(docs, TYPEN, FUNKTIONEN, new Date(), streng);
    expect(r.planbar).toBe(false);
    const fehlend = r.gruende.find((g) => g.fehlt);
    expect(fehlend, "on doit savoir QUOI déposer").toBeTruthy();
    expect(fehlend.typName).toBe("Sehtest");
  });

  it("un type qui n'est PAS une condition préalable ne bloque jamais", () => {
    const docs = [
      { id: "d1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) },
      { id: "d2", mitarbeiterId: ANNA.id, typId: "t-seh", ablaufAm: inTagen(300) },
    ];
    // « Arbeitsvertrag » manque, mais il n'est exigé pour aucune fonction
    expect(maPlanbar(docs, TYPEN, FUNKTIONEN, new Date(), streng).planbar).toBe(true);
  });

  // ============================================================
  //  11.09.2026 — CE BANC FIGEAIT LE BLOCAGE GLOBAL, ET C'EST LUI QUE L'ORDRE
  //  DU CEO RENVERSE.
  //
  //  Il lisait `TYPEN`, dont les deux premières lignes portent
  //  `voraussetzungFuerFunktionen: ["150 SA"]` et AUCUN `pflicht`. Le n°75 les
  //  tenait pour Pflicht : un homme planifié « 200 ARB » était donc bloqué par
  //  des Scheine qui ne nomment que le Sakra. L'ordre du 11.09 : « le blocage
  //  du Mitarbeiter doit concerner la fonction concernée ».
  //
  //  Les DEUX moitiés sont mesurées : la liste ne ferme que sa fonction, le
  //  vrai Pflicht (drapeau posé) les ferme toutes.
  // ============================================================
  it("11.09.2026 : une liste de fonctions ne ferme QUE les siennes ; un Pflicht les ferme toutes", () => {
    expect(maPlanbar([], TYPEN, ["200 ARB"], new Date(), streng).planbar,
      "Bahnarzt et Sehtest ne sont exigés que du Sakra — l'Arbeiter travaille").toBe(true);
    expect(maPlanbar([], TYPEN, ["150 SA"], new Date(), streng).planbar,
      "…et le Sakra, lui, doit les produire").toBe(false);
    const echterPflicht = [...TYPEN, { id: "t-bahnarzt", name: "Bahnarzt-Untersuchung", pflicht: true }];
    expect(maPlanbar([], echterPflicht, ["200 ARB"], new Date(), streng).planbar,
      "un type Pflicht manquant bloque, même pour 200 ARB — n°75 intact").toBe(false);
  });
});

describe("l'effet du réglage sur la liste « qui n'est pas planifiable »", () => {
  const BERND = { id: "ma-bernd", name: "Bernd Klein" };
  const docs = [
    // Anna : dossier complet
    { id: "a1", mitarbeiterId: ANNA.id, typId: "t-arzt", ablaufAm: inTagen(300) },
    { id: "a2", mitarbeiterId: ANNA.id, typId: "t-seh", ablaufAm: inTagen(300) },
    // Bernd : il lui manque le Sehtest
    { id: "b1", mitarbeiterId: BERND.id, typId: "t-arzt", ablaufAm: inTagen(300) },
  ];
  const funktionen = { [ANNA.id]: FUNKTIONEN, [BERND.id]: FUNKTIONEN };

  it("souple : personne n'est bloqué", () => {
    expect(nichtPlanbar([ANNA, BERND], docs, TYPEN, funktionen)).toHaveLength(0);
  });

  it("strict : seul celui dont le dossier est incomplet est bloqué", () => {
    const gesperrt = nichtPlanbar([ANNA, BERND], docs, TYPEN, funktionen,
      new Date(), { dokumentRegel: "auch_fehlend" });
    expect(gesperrt.map((x) => x.id)).toEqual([BERND.id]);
    expect(gesperrt[0].gruende.some((g) => g.fehlt), "avec le motif « manquant »").toBe(true);
  });

  it("changer le réglage change le résultat — et RIEN d'autre", () => {
    const weich = nichtPlanbar([ANNA, BERND], docs, TYPEN, funktionen);
    const hart = nichtPlanbar([ANNA, BERND], docs, TYPEN, funktionen,
      new Date(), { dokumentRegel: "auch_fehlend" });
    expect(weich.length).toBe(0);
    expect(hart.length).toBe(1);
    // Anna reste planifiable dans les deux régimes : son dossier est complet
    expect(hart.map((x) => x.id)).not.toContain(ANNA.id);
  });
});
