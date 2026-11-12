// ============================================================
//  05.09.2026 · BEFUND LNS-009 — LE TANKBELEG CONTRÔLÉ NE REDESCENDAIT
//  JAMAIS AU CHANTIER.
//
//  Mesuré au banc VT-LNS (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, LNS-009) :
//
//      chaîne du cahier §9 ... Anfrage → Freigabe 100,00 € → Tankbeleg
//                              → Prüfung → Lohnabzug bestätigt
//      NW01 a dépensé ........ 75,00 €, rendu 25,00 € par la Lohnart 2000
//      NW03 a dépensé ........ 60,00 €, rendu 40,00 €
//      la position portait ... 100,00 € chacune
//
//  `kostenAusKraftstoff` promet dans son en-tête « l'argent réellement sorti,
//  pas l'estimation » et lisait `betragDerAnfrage`, c'est-à-dire l'AVANCE
//  libérée. 65,00 € facturés à deux chantiers et déjà rentrés en caisse par la
//  paie : la Rentabilität de B01 et B03 était fausse de ce montant, et rien à
//  l'écran ne le disait. Le mécanisme ne dépend d'aucun monde — toute avance
//  non entièrement dépensée creuse le même écart.
//
//  DÉCISION DE LE PROPRIÉTAIRE (05.09, 22 h) : « quand un Beleg est contrôlé, c'est le
//  montant CONTRÔLÉ (le Beleg accepté, plus ou moins la Belegdifferenz —
//  décision 7) qui descend au chantier ; sans Beleg contrôlé, l'avance reste la
//  valeur provisoire et le dit. »
//
//  CE QUE CES BANCS TIENNENT : le chantier porte le contrôlé dès qu'il existe,
//  l'avance tant qu'il n'existe pas, et la position DIT laquelle des deux elle
//  porte — sans quoi 75,00 € dépensés ne se distingueraient pas de 75,00 €
//  avancés.
//
//  ------------------------------------------------------------
//  RESSERRÉ LE 06.09.2026 — DÉCISION 33.
//
//  « Le coût corrigé va au mois du contrôle. Un mois clos ne bouge jamais ; la
//  position du mois clos garde l'avance, la différence contrôlée se date du
//  jour de la Prüfung. » (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 33.)
//
//  La réparation du 05.09 au soir avait le bon TOTAL et la mauvaise DATE : elle
//  remplaçait l'avance par le contrôlé SUR LA MÊME position, donc au mois de
//  l'Anfrage. Un Tankbeleg de septembre contrôlé en octobre réécrivait
//  septembre — un mois pourtant photographié.
//
//  RIEN N'EST DÉSARMÉ : les douze exigences ci-dessous tiennent toutes le même
//  fait qu'hier — ce que le chantier porte AU TOTAL, et le fait que la position
//  dise d'où vient son chiffre. Ce qui s'ajoute est la SÉPARATION en deux
//  mouvements et la DATE de chacun : l'avance à son jour, la Belegdifferenz au
//  jour de la Prüfung.
//  ------------------------------------------------------------
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff } from "../sammler.js";

/** Une Anfrage genehmigt, son montant libéré, son chantier. */
const anfrage = (id, betrag, baustelle, o = {}) => ({
  id, name: "MA", status: "angenommen", betragFreigegeben: betrag,
  createdAt: "2026-09-10T08:00:00.000Z",
  schichtInfo: baustelle ? { baustelle } : null, ...o,
});
/** La chaîne beleg → transaktion → anfrage, celle que la maison connaît. */
const welt = (anfragen, belege) => ({
  anfragen,
  transaktionen: belege.map((b) => ({ id: "tx:" + b.id, anfrageId: b.anfrageId })),
  // DÉCISION 33 : la Prüfung porte SON jour. Ici le 02.10 — après la clôture du
  // mois de l'Anfrage (10.09), c'est le cas exact que la décision tranche.
  belege: belege.map((b) => ({ id: b.id, transaktionId: "tx:" + b.id,
    status: b.status, belegBetrag: b.belegBetrag,
    geprueftAm: b.geprueftAm || (b.status === "geprueft" ? "2026-10-02T11:00:00.000Z" : null) })),
});
const eine = (fuelreq) => kostenAusKraftstoff(fuelreq)[0];
/** DÉCISION 33 — l'AVANCE (au jour de l'Anfrage) et la CORRECTION (au jour de
 *  la Prüfung), séparées, et ce que le chantier porte au total. */
const vorschussPos = (fuelreq) => kostenAusKraftstoff(fuelreq)
  .find((x) => x.quelle === "kraftstoff_anfrage");
const differenzPos = (fuelreq) => kostenAusKraftstoff(fuelreq)
  .find((x) => x.quelle === "kraftstoff_belegdifferenz");
const getragen = (fuelreq) => Math.round(kostenAusKraftstoff(fuelreq)
  .reduce((s, x) => s + (+x.betrag || 0), 0) * 100) / 100;

describe("LNS-009 · le Beleg contrôlé descend au chantier, l'avance ne reste que faute de mieux", () => {
  it("① un Beleg contrôlé À LA BAISSE : le chantier porte 75,00 €, pas 100,00 €", () => {
    const w = welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 75 }]);
    expect(getragen(w), "l'argent réellement sorti").toBe(75);
    const v = vorschussPos(w), d = differenzPos(w);
    expect(v.betrag, "…et l'avance reste à SON jour, dans le mois qui l'a payée").toBe(100);
    expect(v.datum).toBe("2026-09-10");
    expect(v.vorschuss, "elle reste lisible comme telle").toBe(100);
    expect(v.belegBetrag).toBe(75);
    expect(v.belegDifferenz, "décision 7 : la Belegdifferenz est nommée").toBe(-25);
    expect(v.vorlaeufig).toBe(false);
    // DÉCISION 33 : la correction est une position à elle, datée du contrôle.
    expect(d.betrag).toBe(-25);
    expect(d.datum, "le jour de la Prüfung, pas celui de l'Anfrage").toBe("2026-10-02");
    expect(d.bezeichnung).toContain("Belegdifferenz");
  });

  it("② un Beleg contrôlé À LA HAUSSE descend lui aussi — l'écart n'a pas de signe privilégié", () => {
    const w = welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 118.5 }]);
    expect(getragen(w)).toBe(118.5);
    expect(differenzPos(w).betrag).toBe(18.5);
    expect(differenzPos(w).datum).toBe("2026-10-02");
    expect(vorschussPos(w).belegDifferenz).toBe(18.5);
    expect(vorschussPos(w).vorlaeufig).toBe(false);
  });

  it("③ SANS Beleg, l'avance reste la meilleure valeur connue — et la position le DIT", () => {
    const p = eine(welt([anfrage("a1", 400, "B01")], []));
    expect(p.betrag).toBe(400);
    expect(p.vorlaeufig, "provisoire tant que personne n'a vérifié le ticket").toBe(true);
    expect(p.belegBetrag).toBe(null);
    expect(p.belegDifferenz).toBe(null);
    expect(p.bezeichnung).toMatch(/\(Vorschuss\)$/);
  });

  it("④ un Beleg déposé mais PAS ENCORE contrôlé ne change rien : le chiffre reste provisoire", () => {
    const p = eine(welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "offen", belegBetrag: 75 }]));
    expect(p.betrag, "un justificatif non vérifié ne vaut pas un contrôle").toBe(100);
    expect(p.vorlaeufig).toBe(true);
  });

  it("⑤ DEUX Belege dont un seul contrôlé : pas de mélange d'avance et de justificatif", () => {
    const p = eine(welt([anfrage("a1", 100, "B01")], [
      { id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 40 },
      { id: "b2", anfrageId: "a1", status: "offen", belegBetrag: 35 },
    ]));
    expect(p.betrag, "40,00 € contrôlés ne font pas le compte de l'Anfrage").toBe(100);
    expect(p.vorlaeufig).toBe(true);
  });

  it("⑥ DEUX Belege tous contrôlés s'additionnent, et c'est leur somme qui descend", () => {
    const w = welt([anfrage("a1", 100, "B01")], [
      { id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 40 },
      { id: "b2", anfrageId: "a1", status: "geprueft", belegBetrag: 35.5,
        geprueftAm: "2026-10-06T09:00:00.000Z" },
    ]);
    expect(getragen(w)).toBe(75.5);
    expect(vorschussPos(w).belegDifferenz).toBe(-24.5);
    expect(vorschussPos(w).vorlaeufig).toBe(false);
    expect(differenzPos(w).betrag).toBe(-24.5);
    expect(differenzPos(w).datum, "le contrôle s'achève au DERNIER Beleg").toBe("2026-10-06");
  });

  it("⑦ un Beleg contrôlé SANS montant n'est pas un contrôle : l'avance tient", () => {
    const p = eine(welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: null }]));
    expect(p.betrag).toBe(100);
    expect(p.vorlaeufig).toBe(true);
  });

  it("⑧ un Beleg effacé ne compte pas — la position retombe sur l'avance", () => {
    const w = welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 75 }]);
    w.belege[0].geloescht = true;
    expect(eine(w).betrag).toBe(100);
    expect(eine(w).vorlaeufig).toBe(true);
  });

  it("⑨ un Beleg contrôlé à ZÉRO ne laisse RIEN au chantier — mais chaque jour garde son geste", () => {
    // `belegPruefen` a rebooké l'avance entière au Kraftstoff-Konto de l'homme ;
    // la porter au chantier compterait deux fois le même euro. RESSERRÉ le
    // 06.09 (décision 33) : le net reste zéro, et il le devient au JOUR DU
    // CONTRÔLE — l'avance de 100,00 € est bel et bien sortie le 10.09, et le
    // mois qui l'a payée ne se réécrit pas après coup.
    const w = welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 0 }]);
    expect(getragen(w), "le chantier ne porte rien au bout de la chaîne").toBe(0);
    expect(vorschussPos(w).betrag).toBe(100);
    expect(vorschussPos(w).datum).toBe("2026-09-10");
    expect(differenzPos(w).betrag).toBe(-100);
    expect(differenzPos(w).datum).toBe("2026-10-02");
  });

  it("⑩ une Anfrage NON genehmigt ne descend toujours nulle part", () => {
    expect(kostenAusKraftstoff(welt([anfrage("a1", 100, "B01", { status: "offen" })],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 75 }]))).toEqual([]);
  });

  it("⑪ une Besondere Fahrt (sans chantier) suit la même règle et reste pauschale", () => {
    const w = welt([anfrage("a1", 100, null)],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 60 }]);
    expect(getragen(w)).toBe(60);
    expect(vorschussPos(w).baustelle,
      "Wortlaut §64 : sans chantier, la dépense sert la maison").toBe(null);
    expect(differenzPos(w).baustelle, "…et sa correction non plus").toBe(null);
    expect(vorschussPos(w).vorlaeufig).toBe(false);
  });

  it("⑫ le total d'un mois : deux avances de 100,00 €, 135,00 € réellement sortis", () => {
    const liste = kostenAusKraftstoff(welt(
      [anfrage("a1", 100, "B01"), anfrage("a2", 100, "B03"), anfrage("a3", 400, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 75 },
        { id: "b2", anfrageId: "a2", status: "geprueft", belegBetrag: 60 }]));
    expect(liste.reduce((s, p) => s + p.betrag, 0), "400 + 75 + 60").toBe(535);
    expect(liste.reduce((s, p) => s + p.vorschuss, 0), "l'avance libérée, elle, vaut 600").toBe(600);
    expect(liste.filter((p) => p.vorlaeufig)).toHaveLength(1);
  });
});
