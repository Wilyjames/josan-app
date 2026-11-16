// ============================================================
//  12.08 · DÉFAUT n°105 — LA VACANCE N'ÉTAIT CHIFFRÉE QUE SI ELLE ÉTAIT
//  TOTALE.
//
//  S-046 : « le contrat de la maison après le raccourcissement — contrat NON
//  supprimé, **vacance payée visible** ».
//
//  Le premier volet tient, et l'écran le dit lui-même : *« Ein Vertrag wird
//  nie gelöscht — er wird beendet und bleibt lesbar »*. Mesuré : un contrat
//  « Beendet » (1 350 €/Monat) reste lisible à côté de l'actif (3 000 €).
//
//  Le second manquait. La branche « maison ENTIÈREMENT vide » annonce depuis
//  toujours « leer — 900,00 €/Monat für niemanden ». Celle de la
//  sous-occupation ne donnait qu'un coût PAR TÊTE :
//
//      FINALTEST-UK-01: 3/12 geplant — 1000,00 € je Kopf
//
//  12 places, 3 réservées, 3 000 €/mois : **neuf lits vides à 250 € la place,
//  soit 2 250 €/mois payés pour rien** — deux fois et demie ce que la maison
//  entièrement vide annonce juste à côté. Rien ne le disait.
//
//  Le « je Kopf » se lit à l'envers : il MONTE quand la maison se vide. Il
//  signale l'anomalie sans jamais nommer la perte.
// ============================================================
import { describe, it, expect } from "vitest";
import { verschwendung } from "../logic.js";

const HEUTE = new Date(2026, 7, 12);
const haus = (o = {}) => ({ id: "u1", name: "UK-01", plaetze: 12, kostenMonat: 3000,
  baustelle: "BAU-001", belegungen: [], ...o });
/** `belegt` vient des Zuordnungen : geplant fait foi (n°97). */
const zuord = (geplant) => [{ id: "z1", unterkunftId: "u1", baustelle: "BAU-001",
  von: "2026-08-01", bis: "", geplant, tatsaechlich: 0 }];

const fund = (u, z, typ) => verschwendung([u], { datum: HEUTE, zuordnungen: z })
  .find((f) => f.typ === typ);

describe("n°105 · une maison à moitié vide dit ce qu'elle coûte pour rien", () => {
  it("① le cas mesuré : 3/12 à 3 000 € → 2 250 €/Monat pour 9 lits vides", () => {
    const f = fund(haus(), zuord(3), "unterbelegt");
    expect(f.leerePlaetze).toBe(9);
    expect(f.leerKostenMonat).toBe(2250);
    expect(f.text).toContain("2.250,00 €/Monat für 9 leere Plätze");
  });

  it("② le coût par tête reste dit — les deux chiffres, pas l'un OU l'autre", () => {
    expect(fund(haus(), zuord(3), "unterbelegt").text).toContain("1.000,00 € je Kopf");
  });

  it("③ une maison ENTIÈREMENT vide garde sa phrase d'origine", () => {
    const f = fund(haus({ plaetze: 4, kostenMonat: 900 }), zuord(0), "leer");
    expect(f.text).toContain("leer — 900,00 €/Monat für niemanden");
    expect(fund(haus({ plaetze: 4, kostenMonat: 900 }), zuord(0), "unterbelegt"),
      "elle ne tombe pas dans les deux branches").toBeUndefined();
  });

  it("④ au-dessus du seuil de 50 %, aucune alerte — la règle ne change pas", () => {
    expect(fund(haus(), zuord(7), "unterbelegt"), "7/12 = 58 %").toBeUndefined();
  });

  it("⑤ juste sous le seuil, la perte est chiffrée au centime", () => {
    // 5/12 = 41,6 % → alerte ; 7 places vides sur 12 à 3000 € = 1750,00 €
    const f = fund(haus(), zuord(5), "unterbelegt");
    expect(f.leerePlaetze).toBe(7);
    expect(f.leerKostenMonat).toBe(1750);
  });

  it("⑥ sans loyer connu, on n'invente aucune perte", () => {
    const f = fund(haus({ kostenMonat: 0 }), zuord(3), "unterbelegt");
    expect(f.leerKostenMonat).toBe(0);
    expect(f.text, "pas de « 0,00 € für 9 leere Plätze » qui ne veut rien dire")
      .not.toContain("leere Plätze");
  });

  it("⑦ une maison sans places déclarées ne divise par zéro nulle part", () => {
    expect(() => verschwendung([haus({ plaetze: 0 })], { datum: HEUTE, zuordnungen: zuord(1) }))
      .not.toThrow();
  });

  it("⑧ part occupée + part vide = le loyer, au centime", () => {
    for (const g of [1, 2, 3, 5]) {
      const f = fund(haus(), zuord(g), "unterbelegt");
      if (!f) continue;
      const belegterTeil = 3000 * g / 12;
      expect(f.leerKostenMonat + belegterTeil, `${g}/12`).toBeCloseTo(3000, 2);
    }
  });

  it("⑨ « je Kopf » et « leere Plätze » ne sont PAS deux parts du même gâteau", () => {
    // `kostenJeKopf` répartit le loyer ENTIER sur les têtes présentes — c'est
    // pour cela qu'il monte quand la maison se vide. Les additionner n'a aucun
    // sens ; ce banc garde la nuance, parce que je m'y suis trompé en l'écrivant.
    const f = fund(haus(), zuord(1), "unterbelegt");
    expect(f.kostenJeKopf, "une tête porte tout le loyer sur le papier").toBe(3000);
    expect(f.leerKostenMonat, "et onze places vides en coûtent 2750").toBe(2750);
    expect(f.kostenJeKopf + f.leerKostenMonat, "leur somme ne veut rien dire")
      .toBeGreaterThan(3000);
  });
});

// ============================================================
//  LA CONFIRMATION INDÉPENDANTE — le KPI le savait déjà.
//
//  La capture d'écran de la correction a montré, dix pixels plus haut, un KPI
//  que je n'avais pas relevé :
//
//      LEERSTAND (BEZAHLT, UNBEWOHNT)   3150,00 €
//
//  soit exactement **2250 (UK-01) + 900 (UK-02)**. Vérification faite dans le
//  code : `sollIstLeerstand` calcule `kosten × (1 − quote)` depuis toujours.
//
//  Le défaut était donc plus précis que je ne l'avais dit : **le total était
//  affiché, sa décomposition non.** On lisait 3 150 € sans pouvoir savoir
//  d'où ils venaient — et la seule ligne qui nommait une maison, « leer —
//  900 €/Monat für niemanden », n'en expliquait que 900.
//
//  Ce banc tient la concordance des deux calculs. S'ils divergent un jour,
//  c'est ici que ça casse — pas sous les yeux d'un lecteur qui additionne.
// ============================================================
import { sollIstLeerstand } from "../logic.js";

describe("n°105 bis · la ligne et le KPI disent le même euro", () => {
  it("⑩ UK-01 : 3/12 à 3 000 € → 2 250 € des deux côtés", () => {
    const kpi = sollIstLeerstand({ soll: 3000, kapazitaet: 12, tatsaechlich: 3 });
    expect(kpi.leerstandKosten).toBe(2250);
    expect(fund(haus(), zuord(3), "unterbelegt").leerKostenMonat).toBe(kpi.leerstandKosten);
  });

  it("⑪ UK-02 : entièrement vide → tout le loyer, des deux côtés", () => {
    const kpi = sollIstLeerstand({ soll: 900, kapazitaet: 4, tatsaechlich: 0 });
    expect(kpi.leerstandKosten).toBe(900);
    expect(fund(haus({ plaetze: 4, kostenMonat: 900 }), zuord(0), "leer").kostenMonat).toBe(900);
  });

  it("⑫ le total du KPI est bien la somme des deux maisons", () => {
    const a = sollIstLeerstand({ soll: 3000, kapazitaet: 12, tatsaechlich: 3 }).leerstandKosten;
    const b = sollIstLeerstand({ soll: 900, kapazitaet: 4, tatsaechlich: 0 }).leerstandKosten;
    expect(a + b, "le « 3.150,00 € » lu à l'écran").toBe(3150);
  });

  it("⑬ une maison pleine ne compte pour rien dans le Leerstand", () => {
    expect(sollIstLeerstand({ soll: 3000, kapazitaet: 12, tatsaechlich: 12 }).leerstandKosten).toBe(0);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
