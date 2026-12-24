// ============================================================
//  M3 · nuit 22.11.2026 — G15 « Teil-Ablage » (anciens lots n°676 / n°674,
//  repris de fix/luecken-statistik d59681812b, banc g15-lohn-unbekannt « Teil-Ablage »).
//  Défaut mesuré sur la prod 1b24a72e31 : quand le lecteur n'a pas les taux,
//  `mitLohnkosten` laisse intacte la ligne d'un chantier ABSENT de l'agrégat
//  déposé — Lohn 0, donc Kosten trop bas, Gewinn et Marge trop hauts, et la
//  Summe (Gewinn, Marge, « Baustellen im Minus ») avec eux. Seul le compteur
//  « ohne hinterlegte Lohnkosten » le disait.
//  Décision M3 : une marge sans Lohnkosten n'est pas une marge. Sous
//  read_from["statistik:teil_ablage_ehrlich_1122"] = "an" : la ligne est
//  marquée `lohnkostenFehlen`, Gewinn/Marge null, elle SORT des totaux Gewinn/
//  Marge (nommée à part dans `summe.lohnkostenFehlen`), le compteur reste.
//  AUS (absente, "aus", "AN", "ein", true…) : octet pour octet comme avant.
//  DONNÉES INVENTÉES (aucun chantier, aucune personne, aucun montant réel).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as L from "../../modules/statistik/lohnkosten.js";
import { mitFirmenKosten, mitLohnAgregat } from "../../modules/statistik/firmenkosten.js";
import { margeRechnungAnwenden } from "../../lib/geld.js";

const KLE = "statistik:teil_ablage_ehrlich_1122";
const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const ohneFinal = (r) => r;   // la prod n'a pas de passe finale : l'identité
const fin = () => (typeof L.lohnkostenFehlenAusSumme === "function" ? L.lohnkostenFehlenAusSumme : ohneFinal);

/** Une ligne de rentabilité calculée SANS Lohn (lecteur sans taux). Euros inventés. */
const zeile = (baustelle, erloes, kosten) => ({
  baustelle, kunde: "Kunde X", erloes, lohn: 0, kraftstoff: kosten, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0,
  kosten, gewinn: erloes - kosten, marge: Math.round(((erloes - kosten) / erloes) * 1000) / 10, defizit: false, erloesFehlt: false,
  _ct: { erloes: erloes * 100, lohn: 0, kosten: kosten * 100, gewinn: (erloes - kosten) * 100 } });
const res = () => {
  const zeilen = [zeile("Bst-A", 1000, 200), zeile("Bst-B", 2000, 300), zeile("Bst-C", 500, 100)];
  return { ankerKey: "2031-03", zeilen, summe: { erloes: 3500, lohn: 0, kraftstoff: 600, material: 0, unterkunft: 0, sonstige: 0,
    pauschalUmlage: 0, kosten: 600, gewinn: 2900, marge: 82.9, defizitaer: 0, erloesFehlt: 0, seaue: [] } };
};
const TEIL = { "Bst-A": 30000, "Bst-C": 10000 };                    // Bst-B n'a pas de Lohn déposé
const VOLL = { "Bst-A": 30000, "Bst-B": 190000, "Bst-C": 10000 };   // agrégat complet
const stellung = (wert) => _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
const bs = (r, b) => r.zeilen.find((z) => z.baustelle === b);

afterEach(() => { _readFromFuerBank(null); });

describe("G15 Teil-Ablage · témoins (verts sur la prod comme après)", () => {
  it("clé AUS (absente, « aus », « AN », « ein », true) : mitLohnkosten et la passe finale rendent la sortie d'aujourd'hui", () => {
    for (const w of [undefined, "aus", "AN", "ein", true]) {
      stellung(w);
      const r0 = res();
      const { res: r, fehlend, ergaenzt } = L.mitLohnkosten(r0, TEIL);
      expect([fehlend, ergaenzt]).toEqual([1, 2]);
      expect(bs(r, "Bst-B"), "ligne absente : l'objet d'entrée, tel quel").toBe(r0.zeilen[1]);
      expect(bs(r, "Bst-B").lohnkostenFehlen).toBeUndefined();
      expect(bs(r, "Bst-A")).toMatchObject({ lohn: 300, kosten: 500, gewinn: 500, marge: 50 });
      expect(r.summe).toMatchObject({ lohn: 400, kosten: 1000, gewinn: 2500, marge: 71.4, defizitaer: 0 });   // Gewinn de Bst-B (1700) compris — c'est le défaut, AUS le garde
      expect(r.summe.lohnkostenFehlen).toBeUndefined();
      expect(fin()(r), "AUS : la passe finale rend le MÊME objet").toBe(r);
    }
  });

  it("clé AN, chantier PRÉSENT dans l'agrégat : son calcul est celui d'aujourd'hui, au centime", () => {
    stellung("aus"); const aus = L.mitLohnkosten(res(), TEIL).res;
    stellung("an"); const an = fin()(L.mitLohnkosten(res(), TEIL).res);
    for (const b of ["Bst-A", "Bst-C"]) expect(bs(an, b)).toEqual(bs(aus, b));
  });

  it("clé AN, agrégat COMPLET : lignes et totaux inchangés, la passe finale rend le même objet", () => {
    stellung("aus"); const aus = L.mitLohnkosten(res(), VOLL);
    stellung("an"); const an = L.mitLohnkosten(res(), VOLL);
    expect(an).toEqual(aus);
    expect(an.fehlend).toBe(0);
    expect(fin()(an.res)).toBe(an.res);
    const seaux = mitFirmenKosten(an.res, { gemeinkosten: 50 });
    expect(fin()(seaux)).toBe(seaux);
  });
});

describe("G15 Teil-Ablage · le défaut (rouge sur la prod 1b24a72e31)", () => {
  it("clé AN : la ligne d'un chantier ABSENT de l'agrégat est marquée lohnkostenFehlen", () => {
    stellung("an");
    const { res: r, fehlend } = L.mitLohnkosten(res(), TEIL);
    expect(fehlend, "le compteur « ohne hinterlegte Lohnkosten » reste").toBe(1);
    expect(bs(r, "Bst-B").lohnkostenFehlen).toBe(true);   // prod : undefined
    expect(L.TEIL_ABLAGE_EHRLICH_SCHALTER).toBe(KLE);
    expect(L.LOHNKOSTEN_FEHLEN_WORT).toBe("Lohnkosten fehlen");
  });

  it("clé AN : Gewinn/Marge de cette ligne ne sont pas des chiffres, et elle SORT des totaux Gewinn/Marge (nommée à part)", () => {
    stellung("an");
    expect(typeof L.lohnkostenFehlenAusSumme).toBe("function");   // prod : absente
    const r = L.lohnkostenFehlenAusSumme(L.mitLohnkosten(res(), TEIL).res);
    expect(bs(r, "Bst-B")).toMatchObject({ lohnkostenFehlen: true, gewinn: null, marge: null, defizit: false, erloes: 2000 });   // jamais cachée : la ligne reste, Erlös compris
    expect(r.zeilen.map((z) => z.baustelle)).toEqual(["Bst-A", "Bst-B", "Bst-C"]);
    expect(r.summe.gewinn).toBe(800);   // 500 (A) + 300 (C) ; prod : 2500 (dont 1700 de B, sans Lohn)
    expect(r.summe.marge).toBe(53.3);   // 800 / 1500 ; prod : 71.4
    expect(r.summe.erloes, "l'Erlös de la maison ne bouge pas").toBe(3500);
    expect(r.summe.lohnkostenFehlen).toEqual({ anzahl: 1, baustellen: ["Bst-B"], erloes: 2000, kostenOhneLohn: 300 });
    expect(L.lohnkostenFehlenAusSumme(r), "deux passes = une").toBe(r);
  });

  it("clé AN : les seaux « ohne Baustelle » se retranchent du total honnête, pas de l'autre", () => {
    stellung("an");
    const r = L.lohnkostenFehlenAusSumme(mitFirmenKosten(L.mitLohnkosten(res(), TEIL).res, { gemeinkosten: 100 }));
    expect(r.summe.gewinn).toBe(700);
    expect(r.summe.marge).toBe(46.7);
    expect(r.summe.kosten, "Kosten de la maison : inchangés (Lohn de B inconnu, non inventé)").toBe(1100);
  });

  it("clé AN : sous la marge sur factures (wirtschaft:marge_rechnung), la ligne ne repart pas en chiffres", () => {
    stellung("an");
    const m = margeRechnungAnwenden(L.mitLohnkosten(res(), TEIL).res, { forderungen: [] }, { an: true });
    expect(typeof m.zeilen[1].gewinn, "la marge sur factures recalcule B depuis ses Kosten sans Lohn").toBe("number");
    const r = L.lohnkostenFehlenAusSumme(m);
    expect(bs(r, "Bst-B").gewinn).toBe(null);
    expect(r.summe.gewinn).toBe(800);
    expect(r.summe.marge).toBe(53.3);
  });

  it("clé AN : un déficit d'une ligne sans Lohnkosten ne compte pas dans « Baustellen im Minus »", () => {
    stellung("an");
    const r0 = res(); r0.zeilen[1] = { ...zeile("Bst-B", 100, 300), gewinn: -200, marge: -200, defizit: true, _ct: { erloes: 10000, lohn: 0, kosten: 30000, gewinn: -20000 } };
    const r = L.lohnkostenFehlenAusSumme(L.mitLohnkosten(r0, TEIL).res);
    expect(bs(r, "Bst-B").defizit).toBe(false);
    expect(r.summe.defizitaer).toBe(0);
  });

  it("clé AN : mitLohnAgregat (la règle de l'écran et du Cockpit) garde le compteur et marque la ligne", () => {
    stellung("an");
    const lk = mitLohnAgregat({ res: res(), lohnDatenFehlen: true }, { "2031-03": { ...TEIL, _ts: "2031-03-31T10:00:00Z" } });
    expect(lk.fehlend).toBe(1);
    expect(bs(lk.res, "Bst-B").lohnkostenFehlen).toBe(true);
  });

  it("les lecteurs des totaux passent par la passe finale (écran Statistik, firmenErgebnis/Cockpit) et l'écran dit « Lohnkosten fehlen »", () => {
    const sb = lies("src/modules/statistik/components/StatistikBereich.jsx");
    expect(sb).toMatch(/res: mitLuecken\(lohnkostenFehlenAusSumme\(margeRechnungAnwenden\(fertig\.res/);   // 24.12 : mitLuecken (quellenGelesen1224.js) nomme par-dessus les sources non lues
    expect(sb).toMatch(/r\.lohnkostenFehlen \?/);
    expect(sb).toMatch(/LOHNKOSTEN_FEHLEN_WORT/);
    expect(lies("src/modules/statistik/firmenkosten.js")).toMatch(/res: lohnkostenFehlenAusSumme\(margeRechnungAnwenden\(res, geld/);
    expect(lies("src/modules/koordination/components/GfCockpit.jsx")).toMatch(/S\.lohnkostenFehlen/);
  });
});
