// Gegenprobe Statistik (24.12.2026) : ein Versuch je Fund. « Ein Name = eine Zahl » zwischen Wirtschaft, Cockpit und Rentabilität.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { LohnAusAblage } from "../../modules/statistik/components/FinanzHinweise.jsx";
import { verwaltungsPauschale, prognoseRechnen, projektZeitraeume, pilotUebersicht, doppelVerdacht, defizitUrteil, vollstaendigkeit } from "../../modules/statistik/wirtschaft.js";
import { wirtschaftLage } from "../../modules/statistik/wirtschaftLage.js";
import { gegenSicht, ergebnisFuerUrteil, anschlussRentab, zeileWieRentab, pauschalZusatz, lohnAblageHinweis, lohnLuecke } from "../../modules/statistik/wirtschaftGleich1224.js";

const lies = (p) => fs.readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const Z = [{ baustelle: "Nord", erloes: 5000, kosten: 3000, gewinn: 2000, marge: 40, anzahl: 30 },
  { baustelle: "Süd", erloes: 2000, kosten: 1500, gewinn: 500, marge: 25, anzahl: 10 },
  { baustelle: "West", erloes: 0, kosten: 200, gewinn: -200, marge: null, anzahl: 0 }];

describe("B9 · Wily liest « nicht gelesen » als Objekt", () => {
  it("die Sperre fragt die Schlüssel des Objekts, nicht eine Länge", () => {
    const q = lies("modules/assistent/voll1224/geldKosten.js");
    expect(q).toContain("!Object.keys(st.ungelesen || {}).length");
    expect(q).not.toContain("(st.ungelesen || []).length");
  });
});

describe("D2 · Wirtschaft sagt « ohne Lohn »", () => {
  const zeile = { baustelle: "Nord", erloes: 5000, kosten: 800, gewinn: 4200, marge: 84 };
  it("Profil ohne Lohn : das Wort steht an Kosten, Ergebnis und Marge, kein Grün, Urteil unbekannt", () => {
    const rentab = { lohnDatenFehlen: true, ausAgregat: false };
    const g = gegenSicht(zeile, rentab);
    expect(g.kosten).toBe("800,00 € (ohne Lohn)");
    expect(g.ergebnis).toBe("4.200,00 € (ohne Lohn)");
    expect(g.marge).toContain("(ohne Lohn)");
    expect(g.ton).toBe("still");
    expect(g.hinweis).toMatch(/Ohne Lohnkosten/);
    expect(defizitUrteil({ ergebnis: ergebnisFuerUrteil(zeile, rentab) }).urteil).toBe("unbekannt");
  });
  it("Baustelle ohne abgelegten Lohn : kein Ergebnis, keine Marge", () => {
    const g = gegenSicht({ ...zeile, lohnkostenFehlen: true }, { lohnDatenFehlen: true, ausAgregat: true });
    expect(g.ergebnis).toBe("— Lohnkosten fehlen");
    expect(g.marge).toBe("—");
    expect(g.ton).toBe("still");
  });
  it("Lohn gelesen : wie vorher, grün im Plus, rot im Minus ; ein Minus ohne Lohn bleibt ein Minus", () => {
    expect(gegenSicht(zeile, { lohnDatenFehlen: false })).toMatchObject({ kosten: "800,00 €", ergebnis: "4.200,00 €", ton: "gruen", hinweis: null });
    expect(gegenSicht({ ...zeile, gewinn: -10 }, { lohnDatenFehlen: false }).ton).toBe("rot");
    expect(ergebnisFuerUrteil({ ...zeile, gewinn: -10 }, { lohnDatenFehlen: true, ausAgregat: false })).toBe(-10);
  });
  it("der Schirm benutzt diese Sicht", () => {
    const q = lies("modules/statistik/components/Wirtschaft.jsx");
    expect(q).toContain("gegenSicht(zeile, rentab)");
    expect(q).toContain("ergebnisFuerUrteil(zeile, rentab)");
    expect(q).not.toContain('className={zeile.gewinn < 0 ? "wis-rot-t" : "wis-gruen-t"}');
  });
});

describe("E1 · der Anschluss an die Rentabilität", () => {
  it("Zeilen + Kosten ohne Baustelle = Summe", () => {
    const res = { zeilen: Z, summe: { kosten: 5900, gewinn: 1100, seaue: [{ art: "buero", betrag: 1200 }] } };
    const a = anschlussRentab(res);
    expect(a.baustellen).toEqual({ kosten: 4700, gewinn: 2300 });
    expect(a.firma).toEqual({ betrag: 1200, kosten: 5900, gewinn: 1100 });
    expect(a.baustellen.kosten + a.firma.betrag).toBe(res.summe.kosten);
  });
  it("das Cockpit zeigt ihn", () => {
    expect(lies("modules/statistik/components/WirtschaftCockpit.jsx")).toContain('data-anker="wirtschaft.cockpit.anschluss"');
  });
});

describe("E2 · « Betrag im Monat » ist ein Betrag der Firma", () => {
  it("1.000 € im Monat, 3 Baustellen, ein Jahr : 12.000 € zusammen, nicht 36.000 €", () => {
    const p = verwaltungsPauschale({ zeilen: Z, regeln: { verwaltungMethode: "je_monat", verwaltungWert: 1000 }, monate: 12 });
    expect(p.reduce((s, x) => s + Math.round(x.betrag * 100), 0)).toBe(1200000);
    expect(p.find((x) => x.baustelle === "Nord").betrag).toBe(9000);   // 30 von 40 Schichten
    expect(p.find((x) => x.baustelle === "Süd").betrag).toBe(3000);
    expect(p.some((x) => x.baustelle === "West")).toBe(false);          // keine Schicht, kein Anteil
  });
  it("ohne Schichten : gleiche Teile, die Summe stimmt auf den Cent", () => {
    const p = verwaltungsPauschale({ zeilen: Z.map((z) => ({ ...z, anzahl: 0 })), regeln: { verwaltungMethode: "je_monat", verwaltungWert: 100 } });
    expect(p.reduce((s, x) => s + Math.round(x.betrag * 100), 0)).toBe(10000);
    expect(p.length).toBe(3);
  });
  it("die anderen Methoden bleiben", () => {
    expect(verwaltungsPauschale({ zeilen: Z, regeln: { verwaltungMethode: "je_schicht", verwaltungWert: 15 } })[0].betrag).toBe(450);
    expect(verwaltungsPauschale({ zeilen: Z, regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 10 } })[0].betrag).toBe(500);
  });
});

describe("E3 · « Kosten » im Cockpit = « Kosten » der Rentabilität", () => {
  it("die Zeile behält die Zahlen der Rentabilität, die Pauschale hat ihren eigenen Namen", () => {
    const mit = { baustelle: "Nord", kosten: 3900, gewinn: 1100, marge: 22, verwaltung: 900, ohneVerwaltung: { kosten: 3000, gewinn: 2000, marge: 40 } };
    expect(zeileWieRentab(mit)).toEqual({ kosten: 3000, gewinn: 2000, marge: 40 });
    expect(zeileWieRentab(Z[0])).toEqual({ kosten: 3000, gewinn: 2000, marge: 40 });
    const q = lies("modules/statistik/components/WirtschaftCockpit.jsx");
    expect(q).toContain("euro(zeileWieRentab(r).kosten)");
    expect(q).toContain("ohneVerwaltung: { kosten: z.kosten, gewinn: z.gewinn, marge: z.marge }");
    expect(q).not.toContain('data-lbl={tt("Kosten")}>{euro(r.kosten)}');
  });
});

describe("E4 · die Prognose hängt nicht mehr am Knopf Monat / Jahr", () => {
  const projekte = [{ titel: "Nord", zeitraum: { von: "2026-01-01", bis: "2027-06-30" } }];
  const heute = new Date("2026-10-28T12:00:00");
  const zeit = (fenster) => projektZeitraeume({ projekte, zeilen: [{ baustelle: "Nord" }], heute, fenster }).nord;
  it("gleicher Takt (300 € am Tag) : Jahr und Monat geben dieselbe Prognose", () => {
    const jahr = zeit({ von: "2026-01-01", bis: "2026-12-31" }), monat = zeit({ von: "2026-10-01", bis: "2026-10-31" });
    expect(jahr.tageImFenster).toBe(jahr.tageGelaufen);
    expect(monat.tageImFenster).toBeGreaterThan(20);
    expect(monat.tageImFenster).toBeLessThan(31);
    const p = (z) => prognoseRechnen({ kostenIst: 300 * z.tageImFenster, erloesIst: 400 * z.tageImFenster, tageGelaufen: z.tageGelaufen, tageRest: z.tageRest, tageBasis: z.tageImFenster });
    expect(p(monat).kostenEnde).toBe(p(jahr).kostenEnde);
    expect(p(monat).ergebnis).toBe(p(jahr).ergebnis);
    expect(p(jahr).kostenEnde).toBe(300 * (jahr.tageGelaufen + jahr.tageRest));
  });
  it("vorher : die Kosten des Monats durch die Tage seit Projektbeginn (zehnmal zu wenig)", () => {
    const m = zeit({ von: "2026-10-01", bis: "2026-10-31" });
    const alt = prognoseRechnen({ kostenIst: 300 * m.tageImFenster, tageGelaufen: m.tageGelaufen, tageRest: m.tageRest });
    const neu = prognoseRechnen({ kostenIst: 300 * m.tageImFenster, tageGelaufen: m.tageGelaufen, tageRest: m.tageRest, tageBasis: m.tageImFenster });
    expect(neu.kostenEnde).toBeGreaterThan(alt.kostenEnde * 5);
  });
  it("ohne Fenster (Planspiel) : wie bisher ; Zeitraum ohne Projekttag : kein Takt", () => {
    expect(zeit(null).tageImFenster).toBeUndefined();
    expect(prognoseRechnen({ kostenIst: 1000, tageGelaufen: 10, tageRest: 10 }).kostenEnde).toBe(2000);
    expect(prognoseRechnen({ kostenIst: 1000, tageGelaufen: 10, tageRest: 10, tageBasis: 0 }).kostenEnde).toBe(1000);
    const r = pilotUebersicht({ zeilen: [Z[0]], zeitraumBy: { nord: { tageGelaufen: 300, tageRest: 100, tageImFenster: 30 } } }).rows[0];
    expect(r.prognose.kostenEnde).toBe(3000 / 30 * 400);
  });
});

describe("E5 · « Ergebnis zusammen » nennt die Kosten ohne Baustelle", () => {
  const rows = Z.map((z) => ({ ...z }));
  it("mit Büro und Abwesenheiten : beide Zahlen stehen da, die zweite ist die der Rentabilität", () => {
    const l = wirtschaftLage({ rows, heute: "2026-12-24", zeitraum: "Dezember 2026", firma: { betrag: 1200, kosten: 5900, gewinn: 1100 } });
    expect(l.satz).toContain("Ergebnis der Baustellen zusammen 2.300,00 €");
    expect(l.satz).toContain("Dazu kommen 1.200,00 € Kosten ohne Baustelle. Ergebnis der Firma: 1.100,00 €, wie in der Rentabilität.");
  });
  it("ohne solche Kosten : der Satz wie vorher ; mit Pauschale zählt das Ergebnis der Rentabilität", () => {
    expect(wirtschaftLage({ rows, heute: "2026-12-24", zeitraum: "Dezember 2026" }).satz).toContain("Ergebnis zusammen 2.300,00 €.");
    const mitP = rows.map((r) => ({ ...r, gewinn: r.gewinn - 100, ohneVerwaltung: { kosten: r.kosten, gewinn: r.gewinn, marge: r.marge } }));
    expect(wirtschaftLage({ rows: mitP, heute: "2026-12-24", zeitraum: "Dezember 2026" }).satz).toContain("Ergebnis zusammen 2.300,00 €.");
  });
});

describe("E6 · ein Haus, zwei Bewohner, ein leerer Platz : kein « sicher doppelt »", () => {
  const haus = (id, mehr) => ({ id, kategorie: "unterkunft", quelle: "unterkunft", quelleId: "haus-1", betrag: 200, datum: "2026-11-01", baustelle: "Nord", ...mehr });
  it("die Teile einer Unterkunft zählen nicht als gleiche Identität", () => {
    const v = doppelVerdacht([haus("uk:haus-1:2026-11:ma-1", { belegung: { maId: "ma-1" } }), haus("uk:haus-1:2026-11:ma-2", { belegung: { maId: "ma-2" } }),
      haus("uk:leerstand:haus-1:2026-11", { leerstand: true })]);
    expect(v.filter((x) => x.typ === "gleiche_identitaet")).toEqual([]);
  });
  it("ein echtes Doppel bleibt gemeldet", () => {
    const v = doppelVerdacht([{ id: "a", kategorie: "kraftstoff", quelle: "fuel", quelleId: "kfa-1", betrag: 80, datum: "2026-08-03", baustelle: "Speyer" },
      { id: "b", kategorie: "kraftstoff", quelle: "fuel", quelleId: "kfa-1", betrag: 80, datum: "2026-08-12", baustelle: "Speyer" }]);
    expect(v.some((x) => x.typ === "gleiche_identitaet")).toBe(true);
  });
});

describe("E7 · « davon Besondere Fahrten » steht nicht mehr mit 0,00 € da", () => {
  const eur = (n) => `${n} €`;
  it("0 € : das Wort fällt weg ; mit Betrag : es bleibt", () => {
    expect(pauschalZusatz({ carburant: 0, kosten: 450 }, (x) => x, eur)).toBe(" — davon globale Kosten 450 €");
    expect(pauschalZusatz({ carburant: 0, kosten: 0 }, (x) => x, eur)).toBe("");
    expect(pauschalZusatz({ carburant: 80, kosten: 450 }, (x) => x, eur)).toBe(" — davon Besondere Fahrten (Kraftstoff) 80 € + globale Kosten 450 €");
  });
  it("Schirm und Export benutzen denselben Zusatz", () => {
    const q = lies("modules/statistik/components/StatistikBereich.jsx");
    expect(q.split("pauschalZusatz(res.pauschal").length - 1).toBe(2);
    expect(q).not.toContain('{tt("davon Besondere Fahrten (Kraftstoff)")} {eur(res.pauschal.carburant)}');
  });
});

describe("D5 · der Stand der Lohn-Ablage steht auch in Wirtschaft und im Cockpit", () => {
  it("Profil mit Ablage : Datum und der Satz zu späteren Stunden ; sonst nichts", () => {
    expect(lohnAblageHinweis({ ausAgregat: true, agregatTs: "x", fehlend: 2 }, () => "20.12.2026, 10:29")).toBe("Lohnkosten aus der hinterlegten Summe je Baustelle (20.12.2026, 10:29). Änderungen der letzten Minuten können fehlen. Ob ein Mitarbeiter ohne Lohnsatz dabei ist, sieht dieses Profil nicht. 2 Baustelle(n) ohne hinterlegte Lohnkosten.");
    expect(lohnAblageHinweis({ ausAgregat: false })).toBe(null);
  });
  it("beide Schirme zeigen ihn", () => {
    expect(lies("modules/statistik/components/Wirtschaft.jsx")).toContain('data-anker="wirtschaft.lohn-ablage"');
    expect(lies("modules/statistik/components/WirtschaftCockpit.jsx")).toContain('data-anker="wirtschaft.cockpit.lohn-ablage"');
  });
});

describe("D4 · Kosten & Erlöse widerspricht sich nicht mehr für ein Profil ohne Lohnsätze", () => {
  it("der Hinweis nennt den Lohn aus der Ablage ; ohne Ablage steht nichts", () => {
    const h = renderToStaticMarkup(<LohnAusAblage an lohn={52000} anker="finanzen.lohn-aus-ablage" />);
    expect(h).toContain("Dieses Profil sieht keine Lohnsätze.");
    expect(h).toContain("52.000,00 €");
    expect(renderToStaticMarkup(<LohnAusAblage an={false} lohn={52000} />)).toBe("");
  });
  it("der alte Satz « was zu keinem Einsatz gehört » steht für dieses Profil nicht mehr", () => {
    const q = lies("legacy/App.jsx");
    expect(q).toContain('SE.lohn-sum.lohn>0.005&&!(erg&&erg[0]&&erg[0].ausAgregat)');
    expect(q.split("<LohnAusAblage ").length - 1).toBe(2);
  });
});

describe("D3 · « Mitarbeiter ohne Lohnsatz » : ein Profil ohne Lohnsätze bekommt den Satz, nicht eine stumme 0", () => {
  it("Kosten & Erlöse, Rentabilität, Wirtschaft und Cockpit sagen es", () => {
    expect(renderToStaticMarkup(<LohnAusAblage an lohn={1} />)).toContain("Ob ein Mitarbeiter ohne Lohnsatz dabei ist, sieht dieses Profil nicht.");
    expect(lohnAblageHinweis({ ausAgregat: true })).toContain("Ob ein Mitarbeiter ohne Lohnsatz dabei ist, sieht dieses Profil nicht.");
    expect(lies("modules/statistik/components/StatistikBereich.jsx")).toContain('{". "}{tt(OHNE_SATZ_UNBEKANNT)}');
  });
});

describe("D2 am Schirm gesehen (Bank, 24.12.) : zwei Fehler der ersten Fassung", () => {
  const zeile = { baustelle: "Nord", erloes: 1, kosten: 21.07, gewinn: -20.07, marge: -2007, ohne: ["lohn"] };
  const rentab = { lohnDatenFehlen: true, ausAgregat: false };
  it("« ohne Lohn » steht nicht zweimal : die Zeile sagt es schon selbst", () => {
    const g = gegenSicht(zeile, rentab);
    expect(g.kosten).toBe("21,07 €");
    expect(g.ergebnis).toBe("-20,07 €");
    expect(g.hinweis).toMatch(/Ohne Lohnkosten/);
    expect(gegenSicht({ ...zeile, ohne: undefined }, rentab).kosten).toBe("21,07 € (ohne Lohn)");
  });
  it("ohne Lohn ist das Datenbild nicht 100 % und ein Defizit nicht « bestätigt »", () => {
    const v = vollstaendigkeit({ luecken: lohnLuecke(zeile, rentab) });
    expect(v.prozent).toBeLessThan(100);
    expect(v.darfDefizitHeissen).toBe(false);
    expect(lohnLuecke(zeile, { lohnDatenFehlen: false })).toEqual([]);
    expect(lies("modules/statistik/components/Wirtschaft.jsx")).toContain("...lohnLuecke(zeile, rentab)");
  });
});

describe("E4 am Schirm gesehen : die genannte Basis sind die Tage des Zeitraums", () => {
  it("« aus N gelaufenen Tagen » nennt die Tage im Fenster, nicht die seit Projektbeginn", () => {
    const quelle = lies("modules/statistik/wirtschaft.js");
    expect(quelle).toContain("zeit.tageImFenster != null ? zeit.tageImFenster : zeit.tageGelaufen");
    const r = pilotUebersicht({ zeilen: [Z[0]], zeitraumBy: { nord: { tageGelaufen: 300, tageRest: 100, tageImFenster: 0 } } }).rows[0];
    expect(r.prognose == null || r.prognose.kostenEnde === 3000).toBe(true);   // kein Projekttag im Zeitraum : kein Takt
  });
});
