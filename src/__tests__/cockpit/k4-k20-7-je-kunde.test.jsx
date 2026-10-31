// ============================================================
//  COCKPIT-TEST K4 · K20.7 — « Auswertung nach Kunde »
//  (Katalog docs/COCKPIT-TEST/K4-K20-KATALOG.md, Zeile K20.7).
//
//  Die Beschreibung verspricht, Controlling und Wirtschaftlichkeit würden
//  « nach Kunde ausgewertet ». Bis hier stand der Kunde in der Rentabilität
//  nur als Spalte : keine Summe, kein Filter, keine Sortierung je Kunde.
//
//  Diese Bank hält fest :
//   ① die Vorlage des Katalogs (`SORT_FELDER` kennt « kunde »,
//     `rentabilitaetJeKunde` ist eine Funktion) ;
//   ② die Summen je Kunde sind EXAKT die Summe der Baustellenzeilen,
//     Kennzahl für Kennzahl, auf den Cent ;
//   ③ Zeilen ohne Kunde landen in der Gruppe « ohne Kunde » ;
//   ④ der Filter auf einen Kunden (auch auf « ohne Kunde ») ;
//   ⑤ die Sortierung der Gruppen und der Baustellenzeilen nach Kunde ;
//   ⑥ der Schirm Rentabilität zeigt die Auswertung je Kunde.
//  Keine neue Datenquelle : die Gruppen lesen nur die Zeilen.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as logic from "../../modules/statistik/logic.js";
import { RentabilitaetTab } from "../../modules/statistik/components/StatistikBereich.jsx";
import { LOHN_NICHT_SICHTBAR } from "../../modules/statistik/lohnSichtbarkeit.js";

const { SORT_FELDER, sortiereRentabilitaet } = logic;

// Die Kennzahlen einer Baustellenzeile, wie `rentabilitaetJeBaustelle` sie liefert.
const KENNZAHLEN = ["erloes", "lohn", "kraftstoff", "material", "unterkunft", "sonstige",
  "pauschalUmlage", "kosten", "gewinn"];

const zeile = (baustelle, kunde, erloes, teile) => {
  const t = { lohn: 0, kraftstoff: 0, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0, ...teile };
  const kostenCt = Math.round(t.lohn * 100) + Math.round(t.kraftstoff * 100) + Math.round(t.material * 100)
    + Math.round(t.unterkunft * 100) + Math.round(t.sonstige * 100) + Math.round(t.pauschalUmlage * 100);
  const gewinnCt = Math.round(erloes * 100) - kostenCt;
  return { baustelle, kunde, anr: "", erloes, ...t, kosten: kostenCt / 100, gewinn: gewinnCt / 100,
    marge: erloes > 0 ? Math.round((gewinnCt / Math.round(erloes * 100)) * 1000) / 10 : null,
    defizit: erloes > 0 && gewinnCt < 0, erloesFehlt: erloes === 0 && kostenCt > 0 };
};

// Drei Kunden, eine Baustelle ohne Kunde (leer), eine mit Leerzeichen, eine ohne Feld.
// Cent-Beträge, die als Gleitkomma-Summe nicht aufgehen (0,1 + 0,2).
const ZEILEN = [
  zeile("Bahnhof Musterstadt", "Muster AG", 1000.1, { lohn: 400.2, kraftstoff: 50.05, sonstige: 10 }),
  zeile("Stellwerk Beispielstadt", "Muster AG", 2000.2, { lohn: 900.1, material: 120.35, pauschalUmlage: 33.33 }),
  zeile("Brücke Nord", "Beispiel GmbH", 500, { lohn: 700, unterkunft: 140.1 }),
  zeile("Gleis 7", "Alpha Bau", 3000, { lohn: 1000, kraftstoff: 0.1 }),
  zeile("Weiche 3", "", 0, { lohn: 0.2, sonstige: 99.99 }),
  zeile("Lager Süd", "   ", 250.25, { material: 10 }),
  { ...zeile("Depot West", "x", 100, { lohn: 20 }), kunde: undefined },
];

const ct = (x) => Math.round(x * 100);
const summeCt = (zeilen, f) => zeilen.reduce((s, r) => s + ct(r[f] || 0), 0);
const OHNE = (k) => !String(k || "").trim();

describe("K20.7 · Auswertung nach Kunde", () => {
  it("① Vorlage des Katalogs : Sortierung nach Kunde und eine Summe je Kunde", () => {
    expect(SORT_FELDER, "keine Sortierung nach Kunde").toContain("kunde");
    expect(typeof logic.rentabilitaetJeKunde, "keine Summe je Kunde").toBe("function");
    // Die bestehende Reihenfolge bleibt : « kunde » kommt hinten dazu (Proben lesen nach Rang).
    expect(SORT_FELDER.slice(0, 5)).toEqual(["gewinn", "erloes", "kosten", "marge", "name"]);
  });

  it("② je Kunde ist jede Kennzahl exakt die Summe seiner Baustellenzeilen (auf den Cent)", () => {
    const { gruppen } = logic.rentabilitaetJeKunde(ZEILEN);
    const muster = gruppen.find((g) => g.kunde === "Muster AG");
    const zeilenMuster = ZEILEN.filter((r) => r.kunde === "Muster AG");
    for (const f of KENNZAHLEN) {
      expect(ct(muster[f]), `Muster AG · ${f}`).toBe(summeCt(zeilenMuster, f));
    }
    expect(muster.erloes).toBe(3000.3);
    expect(muster.kosten).toBe(1514.03);
    expect(muster.gewinn).toBe(1486.27);
    expect(muster.marge, "Marge = Gewinn / Erlös, wie je Baustelle").toBe(49.5);
    expect(muster.anzahlBaustellen).toBe(2);
    expect(muster.baustellen).toEqual(["Bahnhof Musterstadt", "Stellwerk Beispielstadt"]);

    // Jede Gruppe für sich, und alle Gruppen zusammen = alle Zeilen.
    for (const g of gruppen) {
      const eigene = ZEILEN.filter((r) => (g.ohneKunde ? OHNE(r.kunde) : String(r.kunde).trim() === g.kunde));
      // Wert für Wert gleich, nicht nur auf den Cent gerundet : kein Gleitkomma-Rest.
      for (const f of KENNZAHLEN) expect(g[f], `${g.label} · ${f}`).toBe(summeCt(eigene, f) / 100);
      expect(g.anzahlBaustellen).toBe(eigene.length);
    }
    for (const f of KENNZAHLEN) {
      expect(gruppen.reduce((s, g) => s + ct(g[f]), 0), `Σ Gruppen · ${f}`).toBe(summeCt(ZEILEN, f));
    }
    expect(gruppen.reduce((s, g) => s + g.anzahlBaustellen, 0)).toBe(ZEILEN.length);
    // Defizite zählen je Kunde mit.
    expect(gruppen.find((g) => g.kunde === "Beispiel GmbH").defizitaer).toBe(1);
  });

  it("②b Cent-genau : 0,10 € + 0,20 € = 0,30 € je Kennzahl, ohne Gleitkomma-Rest", () => {
    const klein = [0.1, 0.2, 1.1, 2.2, 0.7].map((x, i) => ({ baustelle: "B" + i, kunde: "Klein KG",
      erloes: x, lohn: x, kraftstoff: x, material: x, unterkunft: x, sonstige: x, pauschalUmlage: x, kosten: x, gewinn: -x }));
    const [g] = logic.rentabilitaetJeKunde(klein).gruppen;
    for (const f of KENNZAHLEN) expect(g[f], f).toBe(f === "gewinn" ? -4.3 : 4.3);
    const [g2] = logic.rentabilitaetJeKunde(klein.slice(0, 2)).gruppen;
    expect(g2.erloes).toBe(0.3);
    // Cent mal hundert ist kein Cent : 0,02 × 100 + 0,29 × 100 ergibt einen Rest.
    const [g3] = logic.rentabilitaetJeKunde([0.02, 0.29].map((x, i) => ({ baustelle: "C" + i, kunde: "Klein KG",
      erloes: x, kosten: x, gewinn: 0 }))).gruppen;
    expect(g3.erloes).toBe(0.31);
    expect(g3.kosten).toBe(0.31);
  });

  it("③ Baustellen ohne Kunde (leer, Leerzeichen, ohne Feld) bilden EINE Gruppe « ohne Kunde »", () => {
    const { gruppen } = logic.rentabilitaetJeKunde(ZEILEN);
    const ohne = gruppen.filter((g) => g.ohneKunde);
    expect(ohne).toHaveLength(1);
    expect(ohne[0].label).toBe("ohne Kunde");
    expect(ohne[0].kunde).toBe("");
    expect(ohne[0].baustellen.slice().sort()).toEqual(["Depot West", "Lager Süd", "Weiche 3"]);
    expect(gruppen).toHaveLength(4);   // Muster AG · Beispiel GmbH · Alpha Bau · ohne Kunde
    expect(logic.OHNE_KUNDE).toBe("ohne Kunde");
  });

  it("④ der Filter zeigt einen Kunden — oder nur « ohne Kunde » — und null zeigt alle", () => {
    const alle = logic.rentabilitaetJeKunde(ZEILEN);
    const nur = logic.rentabilitaetJeKunde(ZEILEN, { kunde: "Muster AG" });
    expect(nur.gruppen.map((g) => g.kunde)).toEqual(["Muster AG"]);
    expect(nur.gruppen[0].erloes).toBe(3000.3);
    const ohne = logic.rentabilitaetJeKunde(ZEILEN, { kunde: "" });
    expect(ohne.gruppen.map((g) => g.label)).toEqual(["ohne Kunde"]);
    expect(logic.rentabilitaetJeKunde(ZEILEN, { kunde: "Niemand" }).gruppen).toEqual([]);
    expect(alle.gruppen).toHaveLength(4);
    // Die Auswahlliste des Filters kennt alle Kunden, auch wenn gefiltert ist.
    expect(nur.kunden.map((k) => k.label)).toEqual(["Alpha Bau", "Beispiel GmbH", "Muster AG", "ohne Kunde"]);
  });

  it("⑤ Sortierung : Gruppen wie die Baustellen (Gewinn, Erlös, Kosten, Marge, Kunde) ; Zeilen nach Kunde", () => {
    const reihe = (sortBy) => logic.rentabilitaetJeKunde(ZEILEN, { sortBy }).gruppen.map((g) => g.label);
    expect(reihe("gewinn"), "Defizit zuerst").toEqual(["Beispiel GmbH", "ohne Kunde", "Muster AG", "Alpha Bau"]);
    expect(reihe("erloes"), "größter Erlös zuerst").toEqual(["Muster AG", "Alpha Bau", "Beispiel GmbH", "ohne Kunde"]);
    expect(reihe("kosten")).toEqual(["Muster AG", "Alpha Bau", "Beispiel GmbH", "ohne Kunde"]);
    expect(reihe("kunde"), "alphabetisch, « ohne Kunde » zuletzt").toEqual(["Alpha Bau", "Beispiel GmbH", "Muster AG", "ohne Kunde"]);
    expect(reihe("name")).toEqual(reihe("kunde"));
    // Die Tabelle je Baustelle sortiert nach Kunde, dann nach Baustelle.
    const z = sortiereRentabilitaet(ZEILEN, "kunde").map((r) => r.baustelle);
    expect(z.slice(0, 4)).toEqual(["Gleis 7", "Brücke Nord", "Bahnhof Musterstadt", "Stellwerk Beispielstadt"]);
    expect(z.slice(4).sort()).toEqual(["Depot West", "Lager Süd", "Weiche 3"]);
    // Reine Funktion : die Eingabe bleibt unberührt.
    expect(ZEILEN[0].baustelle).toBe("Bahnhof Musterstadt");
  });

  it("⑥ der Schirm Rentabilität zeigt die Summen je Kunde, mit Filter", () => {
    const summe = Object.fromEntries(KENNZAHLEN.map((f) => [f, summeCt(ZEILEN, f) / 100]));
    const res = {
      zeilen: ZEILEN, summe: { ...summe, marge: null, defizitaer: 1, erloesFehlt: 1, anzahlBaustellen: ZEILEN.length, seaue: [] },
      pauschal: { gesamt: 0, verteilt: 0, carburant: 0, kosten: 0, nichtUmgelegt: 0, anzahlBaustellen: 0, basen: {} },
      periode: "monat", ankerKey: "2026-10", sortBy: "gewinn",
    };
    const ctx = {
      rentab: { res, geld: null }, periode: "monat", anker: "2026-10-15",
      setPeriode: () => {}, setAnker: () => {}, sortBy: "gewinn", setSortBy: () => {},
      fin: null, setFin: null, rechnreg: null, toast: null, data: {}, fuelwk: {}, ist: null,
      st: { alleKosten: [], zuordnungen: {}, einstellungen: {}, echterKraftstoff: null },
    };
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const rendern = (c) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(RentabilitaetTab, { ctx: c, goto: () => {} })));
    const html = rendern(ctx);
    const i = html.indexOf('data-testid="renta-je-kunde"');
    expect(i, "die Auswertung je Kunde steht im Schirm").toBeGreaterThan(-1);
    const teil = html.slice(i);
    expect(teil).toContain("JE KUNDE");
    expect(teil, "Filter « Kunde »").toContain("Alle Kunden");
    // Die Gruppe Muster AG mit ihrem Erlös 3000,30 € und Gewinn 1486,27 € (zwei Baustellen).
    const iM = teil.indexOf(">Muster AG<");
    expect(iM).toBeGreaterThan(-1);
    const zeileM = teil.slice(iM, teil.indexOf("</tr>", iM));
    expect(zeileM).toContain("3000,30 €");
    expect(zeileM).toContain("1486,27 €");
    expect(teil).toContain(">ohne Kunde<");
    // Gewinn-Sortierung : Defizit zuerst.
    const reihe = (h) => ["Beispiel GmbH", "ohne Kunde", "Muster AG", "Alpha Bau"]
      .map((k) => [k, h.indexOf(">" + k + "<", h.indexOf('data-testid="renta-je-kunde"'))])
      .sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    expect(reihe(html)).toEqual(["Beispiel GmbH", "ohne Kunde", "Muster AG", "Alpha Bau"]);
    // Die Sortierung « Kunde (A–Z) » des Reiters gilt auch hier.
    const html2 = rendern({ ...ctx, sortBy: "kunde" });
    expect(html2, "die Sortierung nennt « Kunde »").toContain("Kunde (A–Z)");
    expect(reihe(html2)).toEqual(["Alpha Bau", "Beispiel GmbH", "Muster AG", "ohne Kunde"]);
  });

  // ----------------------------------------------------------------
  //  ⑦ (m2) DIE ZWEITE SORTIERSTUFE. Zwei Kunden mit demselben Gewinn
  //  stehen nicht zufällig : die Gruppen werden zuerst alphabetisch
  //  gebildet (« ohne Kunde » zuletzt), dann nach der Kennzahl des
  //  Reiters sortiert. Weil die Sortierung stabil ist, bleibt bei
  //  Gleichstand die alphabetische Ordnung stehen. Diese Lücke hat
  //  K1-PRÜFER-N benannt (ROT 6530199423, m2).
  // ----------------------------------------------------------------
  it("⑦ bei gleicher Kennzahl entscheidet die zweite Stufe : Kunde A–Z, « ohne Kunde » zuletzt", () => {
    //  Drei Gruppen, dieselbe Zahl in JEDER Kennzahl : nur die zweite
    //  Stufe kann sie noch ordnen.
    const gleich = [
      zeile("Werk Zeta", "Zeta AG", 1000, { lohn: 400 }),
      zeile("Werk Alpha", "Alpha AG", 1000, { lohn: 400 }),
      zeile("Werk Namenlos", "", 1000, { lohn: 400 }),
    ];
    const reihe = (sortBy) => logic.rentabilitaetJeKunde(gleich, { sortBy }).gruppen.map((g) => g.label);
    const erwartet = ["Alpha AG", "Zeta AG", "ohne Kunde"];
    for (const sortBy of ["gewinn", "erloes", "kosten", "marge", "kunde", "name"]) {
      expect(reihe(sortBy), `Gleichstand bei « ${sortBy} »`).toEqual(erwartet);
    }
    //  Und die zweite Stufe entscheidet NUR bei Gleichstand : ein höherer
    //  Gewinn schlägt das Alphabet.
    const ungleich = [
      zeile("Werk Zeta", "Zeta AG", 2000, { lohn: 100 }),
      zeile("Werk Alpha", "Alpha AG", 1000, { lohn: 900 }),
    ];
    expect(logic.rentabilitaetJeKunde(ungleich, { sortBy: "gewinn" }).gruppen.map((g) => g.label),
      "Defizit zuerst, nicht A–Z").toEqual(["Alpha AG", "Zeta AG"]);
    expect(logic.rentabilitaetJeKunde(ungleich, { sortBy: "erloes" }).gruppen.map((g) => g.label),
      "größter Erlös zuerst, nicht A–Z").toEqual(["Zeta AG", "Alpha AG"]);

    //  Eine Gruppe ohne Erlös hat KEINE Marge (null, nicht 0) und steht in
    //  der Marge-Sortierung hinten — « absent ≠ vide », auch beim Sortieren.
    const ohneErloes = [
      zeile("Kosten ohne Erlös", "Null KG", 0, { lohn: 50 }),
      zeile("Mit Erlös", "Alpha AG", 1000, { lohn: 400 }),
    ];
    const mitMarge = logic.rentabilitaetJeKunde(ohneErloes, { sortBy: "marge" }).gruppen;
    expect(mitMarge.find((g) => g.kunde === "Null KG").marge).toBe(null);
    expect(mitMarge.map((g) => g.label)).toEqual(["Alpha AG", "Null KG"]);

    //  Reine Funktion : die Eingabe bleibt unberührt.
    expect(gleich.map((r) => r.baustelle)).toEqual(["Werk Zeta", "Werk Alpha", "Werk Namenlos"]);
  });

  // ----------------------------------------------------------------
  //  ⑧ (m3) UNBEKANNTER LOHN. Null ist ein Betrag, keine Absenz. Steht
  //  dem Profil die Lohnrechnung nicht zur Verfügung, sagt die Spalte
  //  `LOHN_NICHT_SICHTBAR` und die davon berührten Kosten tragen « * » —
  //  in der Auswertung je Kunde genauso wie in der Tabelle je Baustelle.
  //  Drei Zustände, nicht zwei : selbst rechnen · ein Aggregat lesen ·
  //  nichts haben. Zweite Lücke aus dem ROT von K1-PRÜFER-N (m3).
  //
  //  Zug r363.4s · ENTSCHIEDEN (Leitstand-3, R3) : diese Klausel verlangte
  //  « ? », das Hauswort ist aber `LOHN_NICHT_SICHTBAR` aus
  //  `lohnSichtbarkeit.js` — es kommt aus einem Inhaber-Entscheid (C4,
  //  `60220d982`). Zwei grüne Zweige hatten den Schirm zweisprachig
  //  gemacht : je Baustelle das Hauswort, je Kunde noch « ? ». Die Klausel
  //  ist auf das Hauswort nachgelesen und NENNT es, statt es abzuschreiben,
  //  damit die beiden Tabellen nicht wieder auseinanderlaufen können.
  //  Die Kosten-Markierung « * » bleibt unberührt.
  // ----------------------------------------------------------------
  it("⑧ ohne Lohndaten sagt die Auswertung je Kunde « Lohn nicht sichtbar » und markiert die Kosten", () => {
    const summe = Object.fromEntries(KENNZAHLEN.map((f) => [f, summeCt(ZEILEN, f) / 100]));
    const res = {
      zeilen: ZEILEN, summe: { ...summe, marge: null, defizitaer: 1, erloesFehlt: 1, anzahlBaustellen: ZEILEN.length, seaue: [] },
      pauschal: { gesamt: 0, verteilt: 0, carburant: 0, kosten: 0, nichtUmgelegt: 0, anzahlBaustellen: 0, basen: {} },
      periode: "monat", ankerKey: "2026-10", sortBy: "gewinn",
    };
    const ctxMit = (rentab) => ({
      rentab: { res, geld: null, ...rentab }, periode: "monat", anker: "2026-10-15",
      setPeriode: () => {}, setAnker: () => {}, sortBy: "gewinn", setSortBy: () => {},
      fin: null, setFin: null, rechnreg: null, toast: null, data: {}, fuelwk: {}, ist: null,
      st: { alleKosten: [], zuordnungen: {}, einstellungen: {}, echterKraftstoff: null },
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const rendern = (c) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(RentabilitaetTab, { ctx: c, goto: () => {} })));
    //  Der Abschnitt je Kunde, und darin die Zeile eines Kunden mit Lohn.
    const jeKunde = (html) => html.slice(html.indexOf('data-testid="renta-je-kunde"'));
    const zeileVon = (html, kunde) => {
      const t = jeKunde(html);
      const i = t.indexOf(">" + kunde + "<");
      expect(i, `die Zeile « ${kunde} » steht im Abschnitt je Kunde`).toBeGreaterThan(-1);
      return t.slice(i, t.indexOf("</tr>", i));
    };
    const zelle = (zeileHtml, lbl) => {
      const m = new RegExp('data-lbl="' + lbl + '"[^>]*>([^<]*)<').exec(zeileHtml);
      expect(m, `die Spalte « ${lbl} »`).not.toBe(null);
      return m[1];
    };

    //  (1) NICHTS DA : die Spalte schweigt.
    const stumm = rendern(ctxMit({ lohnDatenFehlen: true, ausAgregat: false }));
    const zMuster = zeileVon(stumm, "Muster AG");
    expect(zelle(zMuster, "Lohn"), "unbekannt, nicht null").toBe(LOHN_NICHT_SICHTBAR);
    expect(zelle(zMuster, "Lohn")).not.toContain("€");
    expect(zelle(zMuster, "Kosten"), "die Kosten sagen, dass etwas fehlt").toContain("*");
    expect(zelle(zMuster, "Kosten")).toContain("1514,03 €");
    expect(zelle(zMuster, "Erlös"), "der Erlös bleibt, er hängt nicht am Lohn").toBe("3000,30 €");
    //  Auch « ohne Kunde » schweigt — die Regel gilt für jede Zeile.
    expect(zelle(zeileVon(stumm, "ohne Kunde"), "Lohn")).toBe(LOHN_NICHT_SICHTBAR);
    //  Und der Schirm sagt WARUM, einmal und groß.
    expect(stumm, "der Hinweis über der Tabelle").toContain('data-testid="renta-ohne-lohn"');

    //  (2) EIN AGGREGAT GELESEN : der Wert ist da, also steht er da.
    const ausAgregat = rendern(ctxMit({ lohnDatenFehlen: true, ausAgregat: true }));
    expect(zelle(zeileVon(ausAgregat, "Muster AG"), "Lohn"), "aus dem Aggregat gelesen").toBe("1300,30 €");
    expect(zelle(zeileVon(ausAgregat, "Muster AG"), "Kosten")).not.toContain("*");

    //  (3) SELBST GERECHNET : nichts zu sagen.
    const selbst = rendern(ctxMit({ lohnDatenFehlen: false, ausAgregat: false }));
    expect(zelle(zeileVon(selbst, "Muster AG"), "Lohn")).toBe("1300,30 €");
    expect(zelle(zeileVon(selbst, "Muster AG"), "Kosten")).not.toContain("*");
    expect(selbst, "kein Hinweis, wenn nichts fehlt").not.toContain('data-testid="renta-ohne-lohn"');

    //  Die Tabelle je Baustelle und die Auswertung je Kunde sagen dasselbe:
    //  ein Schirm, eine Sprache.
    const jeBaustelle = stumm.slice(0, stumm.indexOf('data-testid="renta-je-kunde"'));
    expect(jeBaustelle, "auch je Baustelle sagt das Hauswort")
      .toMatch(new RegExp('data-lbl="Lohn"[^>]*>' + LOHN_NICHT_SICHTBAR + '<'));
  });
});
