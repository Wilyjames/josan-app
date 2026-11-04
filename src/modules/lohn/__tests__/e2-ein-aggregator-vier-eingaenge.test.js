import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 — UN AGRÉGATEUR, QUATRE ENTRÉES.
//
//  CE QUE CE BANC PROUVE (Wortlaut 219, update 10 du concept) :
//
//   UNIT ① `lohnMonatKarte` est une TRADUCTION, pas un second calcul : chaque
//         chiffre de la carte est celui que `berechneLohnMonat` a rendu, au
//         centime, sans une seule addition refaite.
//   UNIT ② la carte porte LES DEUX GRAPHIES de chaque fait (`net`/`netMin`,
//         `zu`/`zuschlagSum`, `nom`/`name`, `noRate`/`ohneSatz`) et, sur
//         chaque ligne d'Einsatz, `L.zu` ET `L.zuschlaege` désignent LE MÊME
//         objet : une vue legacy et une vue du module lisent le même euro.
//   UNIT ③ CE QUE LA SECONDE CARTE NE SAVAIT PAS, et c'est de l'argent : la
//         ligne VMA du mois (BEFUND LNS-005) et l'arrondi de Brutto réglé aux
//         Konditionen. Le banc les mesure dans la carte unifiée.
//   UNIT ④ `lohnMonatSumme` LIT `res.summe` ; il ne recompose pas un total
//         à côté.
//   UNIT ⑤ les quatre entrées ont des responsabilités EXCLUSIVES : aucune
//         n'apparaît deux fois (n°60, « les quatre entrées restent »).
//   UNIT ⑥ une divergence est NOMMÉE, pas masquée par une somme recalculée,
//         et « nicht gemessen » n'est pas zéro.
//
//  MONDE INVENTÉ, aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat } from "../logic.js";
import {
  LOHN_EINGAENGE, doppelteZustaendigkeiten,
  lohnMonatKarte, lohnMonatSumme, lohnMonatEinheitlich, lohnDivergenz,
} from "../einheit.js";
import { namensSchluessel } from "../../../lib/format.js";

const MA = { id: "e2a-ma", name: "P-E2A-MA", vertrag: "vollzeit_168" };
const SD = Object.freeze({
  mitarbeiter: [MA],
  loehne: { "e2a-ma": { std: 15 } },
  funktionsZusaetze: {},
  // Une seule règle de Zuschlag, pour que la carte ait quelque chose à ranger
  // par Lohnart : dimanche, 50 %. Le 13.09.2026 est un dimanche.
  zuschlaege: { feiertage: [], regeln: [
    { id: "so", name: "Sonntagszuschlag", typ: "tag", tage: [6], proz: 50, aktiv: true },
  ] },
});
const MONAT = "2026-09";
const einsatz = (datum, id) => ({
  id, name: MA.name, funktion: "100 SI", date: datum,
  von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich",
});
const EINS = [einsatz("2026-09-10", "a"), einsatz("2026-09-13", "b")];

const lauf = (extra = {}) => berechneLohnMonat({
  einsaetze: EINS, sd: SD, konfig: {}, monat: MONAT, ...extra });

// ------------------------------------------------------------
describe("E2 UNIT ① — la carte ne recalcule rien, elle traduit", () => {
  const res = lauf();
  const karte = lohnMonatKarte(res);
  const cle = namensSchluessel(MA.name);

  it("le banc voit bien un mois qui paie — sinon il rendrait vert sur rien", () => {
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].count).toBe(2);
    expect(res.rows[0].netMin).toBe(960);
    // 16 h × 15,00 € = 240,00 € de Grundlohn ; le dimanche ajoute 50 % de
    // 8 h × 15,00 € = 60,00 €.
    expect(res.rows[0].grund).toBe(240);
    expect(res.rows[0].zuschlagSum).toBe(60);
    expect(res.rows[0].brutto).toBe(300);
  });

  it("chaque chiffre de la carte EST celui de l'agrégateur", () => {
    const A = res.rows[0];
    const K = karte[cle];
    expect(K.count).toBe(A.count);
    expect(K.net).toBe(A.netMin);
    expect(K.grund).toBe(A.grund);
    expect(K.zu).toBe(A.zuschlagSum);
    expect(K.brutto).toBe(A.brutto);
    expect(K.noRate).toBe(A.ohneSatz);
    expect(K.nom).toBe(A.name);
    expect(K.maId).toBe(A.maId);
    expect(K.zuschlaege).toBe(A.zuschlaege);
  });

  it("la clé de la carte est celle du NOM (n°321), et le nom reste le nom", () => {
    expect(Object.keys(karte)).toEqual([cle]);
    expect(cle, "la clé indexe en minuscules").toBe(MA.name.toLowerCase());
    expect(karte[cle].nom, "mais la ligne porte le NOM des Stammdaten").toBe(MA.name);
  });
});

describe("E2 UNIT ② — les deux graphies désignent le même fait", () => {
  const karte = lohnMonatKarte(lauf());
  const K = karte[namensSchluessel(MA.name)];

  it("l'agrégat porte les deux noms de chaque champ", () => {
    expect(K.net).toBe(K.netMin);
    expect(K.zu).toBe(K.zuschlagSum);
    expect(K.nom).toBe(K.name);
    expect(K.noRate).toBe(K.ohneSatz);
  });

  it("sur chaque Einsatz, `L.zu` et `L.zuschlaege` sont LE MÊME objet", () => {
    expect(K.rows).toHaveLength(2);
    for (const r of K.rows) {
      expect(r.L.zu, "une vue legacy lit `L.zu.sum`").toBe(r.L.zuschlaege);
      expect(r.L.net, "et `L.net` vaut les minutes retenues").toBe(r.L.netMin);
      expect(typeof r.L.zu.sum).toBe("number");
    }
  });

  it("la somme des lignes affichées est celle de la colonne du mois", () => {
    const somme = K.rows.reduce((s, r) => s + r.L.zu.sum, 0);
    expect(Math.round(somme * 100) / 100).toBe(K.zu);
  });
});

describe("E2 UNIT ③ — ce que la seconde carte ne savait pas : le VMA et l'arrondi", () => {
  it("le régime « auszahlung » ouvre la ligne VMA, et la carte la porte", () => {
    const sdVma = { ...SD, vma: { modus: "auszahlung", satz: 14, schwelle: 8, gueltigAb: "" } };
    const res = berechneLohnMonat({ einsaetze: EINS, sd: sdVma, konfig: {}, monat: MONAT });
    const K = lohnMonatKarte(res)[namensSchluessel(MA.name)];
    expect(res.rows[0].vmaTage, "deux journées de 8 h nettes").toBe(2);
    expect(K.vmaTage).toBe(2);
    expect(K.vma).toBe(28);
    expect(K.vmaLohnart).toBeGreaterThan(0);
    // Le VMA est exonéré : il ne monte JAMAIS le brut imposable.
    expect(K.brutto).toBe(300);
  });

  it("le régime par défaut (« hinweis ») ne verse rien, et le dit par un zéro mesuré", () => {
    const K = lohnMonatKarte(lauf())[namensSchluessel(MA.name)];
    expect(K.vmaTage).toBe(0);
    expect(K.vma).toBe(0);
  });

  it("l'arrondi de Brutto réglé aux Konditionen voyage avec la carte", () => {
    const res = lauf({ konfig: { rundung: "euro" } });
    const K = lohnMonatKarte(res)[namensSchluessel(MA.name)];
    expect(K.brutto).toBe(300);
    expect(K.bruttoGerundet).toBe(300);
    expect(res.rundung).toBe("euro");
  });

  it("les quatre faits que la carte legacy n'avait jamais sont là", () => {
    const K = lohnMonatKarte(lauf())[namensSchluessel(MA.name)];
    for (const f of ["ausfallMin", "istCount", "einsatzStd", "katTage"]) {
      expect(K, `le champ ${f} manque`).toHaveProperty(f);
    }
    expect(K.einsatzStd).toBe(16);
  });
});

describe("E2 UNIT ④ — le total est LU, jamais recomposé", () => {
  it("`lohnMonatSumme` rend exactement `res.summe`", () => {
    const res = lauf();
    const tot = lohnMonatSumme(res);
    expect(tot.net).toBe(res.summe.netMin);
    expect(tot.grund).toBe(res.summe.grund);
    expect(tot.zu).toBe(res.summe.zuschlagSum);
    expect(tot.brutto).toBe(res.summe.brutto);
    expect(tot.count).toBe(res.summe.count);
    expect(tot.gemessen).toBe(true);
  });

  it("sans résultat, le total dit qu'il n'a rien mesuré au lieu de rendre un zéro muet", () => {
    expect(lohnMonatSumme(null).gemessen).toBe(false);
  });

  it("`lohnMonatEinheitlich` rend les trois d'un seul geste, tous d'accord", () => {
    const { res, karte, tot } = lohnMonatEinheitlich({
      einsaetze: EINS, sd: SD, konfig: {}, monat: MONAT });
    expect(karte[namensSchluessel(MA.name)].brutto).toBe(res.rows[0].brutto);
    expect(tot.brutto).toBe(res.summe.brutto);
    expect(tot.brutto).toBe(300);
  });
});

describe("E2 UNIT ⑤ — quatre entrées, aucune responsabilité en double", () => {
  it("les quatre entrées du menu VERWALTUNG sont là, et elles seules", () => {
    expect(LOHN_EINGAENGE.map((e) => e.view).sort())
      .toEqual(["lohn", "lohnauto", "lohnmonat", "loehne"].sort());
  });

  it("aucune responsabilité n'appartient à deux entrées", () => {
    const doppelt = doppelteZustaendigkeiten();
    expect(doppelt, `responsabilités partagées : ${JSON.stringify(doppelt)}`).toEqual([]);
  });

  it("les deux entrées qui CALCULENT citent le même agrégateur", () => {
    const rechnen = LOHN_EINGAENGE.filter((e) => e.quelle === "berechneLohnMonat");
    expect(rechnen.map((e) => e.view)).toEqual(["lohnauto", "lohnmonat"]);
  });
});

describe("E2 UNIT ⑥ — une divergence se nomme, elle ne se masque pas", () => {
  it("tout le monde d'accord au centime : « einig »", () => {
    const d = lohnDivergenz([
      { quelle: "Lohn", wert: 300 }, { quelle: "Lohn-Monat", wert: 300 },
      { quelle: "Nachweis", wert: 300.004 },
    ]);
    expect(d.stand).toBe("einig");
    expect(d.spanne).toBe(0);
  });

  it("un centime d'écart est un écart, et il est CHIFFRÉ", () => {
    const d = lohnDivergenz([
      { quelle: "Lohn", wert: 355.79 }, { quelle: "DATEV", wert: 355.78 },
    ]);
    expect(d.stand).toBe("abweichung");
    expect(d.spanne).toBe(0.01);
    expect(d.werte.map((w) => w.quelle)).toEqual(["Lohn", "DATEV"]);
  });

  it("une surface qui n'a rien rendu n'est pas une surface à zéro", () => {
    const d = lohnDivergenz([
      { quelle: "Lohn", wert: 300 }, { quelle: "Export", wert: null },
    ]);
    expect(d.stand).toBe("unvollstaendig");
    expect(d.fehlend).toEqual(["Export"]);
    // Et surtout : le zéro n'a pas été inventé pour faire une moyenne.
    expect(d.werte).toHaveLength(1);
  });

  it("personne n'a mesuré : l'état le dit, et il n'y a pas d'écart à zéro", () => {
    const d = lohnDivergenz([{ quelle: "Lohn", wert: null }]);
    expect(d.stand).toBe("nicht gemessen");
    expect(d.spanne).toBeNull();
  });

  it("une liste vide se raconte de la même façon, sans fabriquer un accord", () => {
    expect(lohnDivergenz([]).stand).toBe("nicht gemessen");
    expect(lohnDivergenz(null).stand).toBe("nicht gemessen");
  });
});
