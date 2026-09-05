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
//  DÉCISION DE WILFRID (05.09, 22 h) : « quand un Beleg est contrôlé, c'est le
//  montant CONTRÔLÉ (le Beleg accepté, plus ou moins la Belegdifferenz —
//  décision 7) qui descend au chantier ; sans Beleg contrôlé, l'avance reste la
//  valeur provisoire et le dit. »
//
//  CE QUE CES BANCS TIENNENT : le chantier porte le contrôlé dès qu'il existe,
//  l'avance tant qu'il n'existe pas, et la position DIT laquelle des deux elle
//  porte — sans quoi 75,00 € dépensés ne se distingueraient pas de 75,00 €
//  avancés.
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
  belege: belege.map((b) => ({ id: b.id, transaktionId: "tx:" + b.id,
    status: b.status, belegBetrag: b.belegBetrag })),
});
const eine = (fuelreq) => kostenAusKraftstoff(fuelreq)[0];

describe("LNS-009 · le Beleg contrôlé descend au chantier, l'avance ne reste que faute de mieux", () => {
  it("① un Beleg contrôlé À LA BAISSE : le chantier porte 75,00 €, pas 100,00 €", () => {
    const p = eine(welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 75 }]));
    expect(p.betrag, "l'argent réellement sorti").toBe(75);
    expect(p.vorschuss, "…et l'avance reste lisible à côté").toBe(100);
    expect(p.belegBetrag).toBe(75);
    expect(p.belegDifferenz, "décision 7 : la Belegdifferenz est nommée").toBe(-25);
    expect(p.vorlaeufig).toBe(false);
  });

  it("② un Beleg contrôlé À LA HAUSSE descend lui aussi — l'écart n'a pas de signe privilégié", () => {
    const p = eine(welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 118.5 }]));
    expect(p.betrag).toBe(118.5);
    expect(p.belegDifferenz).toBe(18.5);
    expect(p.vorlaeufig).toBe(false);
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
    const p = eine(welt([anfrage("a1", 100, "B01")], [
      { id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 40 },
      { id: "b2", anfrageId: "a1", status: "geprueft", belegBetrag: 35.5 },
    ]));
    expect(p.betrag).toBe(75.5);
    expect(p.belegDifferenz).toBe(-24.5);
    expect(p.vorlaeufig).toBe(false);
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

  it("⑨ un Beleg contrôlé à ZÉRO retire la position : rien n'est sorti", () => {
    // `belegPruefen` a rebooké l'avance entière au Kraftstoff-Konto de l'homme ;
    // la porter au chantier compterait deux fois le même euro.
    expect(kostenAusKraftstoff(welt([anfrage("a1", 100, "B01")],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 0 }]))).toEqual([]);
  });

  it("⑩ une Anfrage NON genehmigt ne descend toujours nulle part", () => {
    expect(kostenAusKraftstoff(welt([anfrage("a1", 100, "B01", { status: "offen" })],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 75 }]))).toEqual([]);
  });

  it("⑪ une Besondere Fahrt (sans chantier) suit la même règle et reste pauschale", () => {
    const p = eine(welt([anfrage("a1", 100, null)],
      [{ id: "b1", anfrageId: "a1", status: "geprueft", belegBetrag: 60 }]));
    expect(p.betrag).toBe(60);
    expect(p.baustelle, "Wortlaut §64 : sans chantier, la dépense sert la maison").toBe(null);
    expect(p.vorlaeufig).toBe(false);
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
