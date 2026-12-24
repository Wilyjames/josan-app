import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  K1-LOHN-ZUSCHLAG · 30.10.2026 — INHABER-AUFTRAG 20:30Z (Foto 1, #43 6532799236) :
//  « le lohnmanager peut lui-même entrer les taux en euro de tous les zuschläge.
//    le uz c'est après 8h corrige. » + QCM B1.2 « en % et en eur/h », B1.1 a (je Einsatz), B1.4 a (8 h für alle), B1.5 a.
//
//  ① €/h je Zuschlag : Nacht 2 h × 3,00 €/h = 6,00 € (Lohn UND Nachweis) ; ohne €-Satz der % ;
//     Addition mit einem %-Zuschlag (B1.5 a) ; Eintrag « ab Datum » am Schirm des Lohnmanagers.
//  ② BEFUND (Messung, kein Fix) : die Prod-Regel « ÜZ » als Wochentag Mo–So 25 % zahlt auf ALLE
//     Stunden — 8 h Tag → 8 h × Satz × 25 %.
//  ③ ÜZ = nach 8 h : nach dem Umwandeln 10 h Tag → 2 h ÜZ, 8 h Tag → 0 ; vor dem Datum bleibt die
//     alte Version (nichts gelöscht) ; geschlossener Monat verweigert ; ohne Recht verweigert.
//  ④ Warnung + Knopf am Schirm (ZuschlagConfig in legacy/App.jsx, Komponente UezHinweis).
//  ⑤ Layout (Foto 1) : Karten-Tabelle, NAME ≥ 12 Zeichen, LOHNART-Breite, Tage brechen um,
//     data-lbl je Zelle ; Messung am Schirm : Playwright 1440/390 (RENDU).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { zuschlaegeFuer, ZUSCHLAG_DEF, ZUSCHLAG_TYP, normSd, statusWirkung } from "../../../lib/lohn.js";
import * as Z from "../zuschlagSaetze.js";
import * as NW from "../nachweis.js";
import ZuschlagSaetze from "../components/ZuschlagSaetze.jsx";
import { css } from "../../../styles.js";
import { resolveur } from "../../../__tests__/_kaskade.js";

const RATE = 20;
const tag = (iso) => new Date(iso + "T12:00:00");
const kopie = (x) => JSON.parse(JSON.stringify(x));
const SD0 = { zuschlaege: kopie(ZUSCHLAG_DEF) };
const mitRegel = (sd, patch) => ({ ...sd, zuschlaege: { ...sd.zuschlaege, regeln: sd.zuschlaege.regeln.map((r) => (r.id === patch.id ? { ...r, ...patch } : r)) } });
const posten = (sd, e, d, name) => zuschlaegeFuer(sd, e, d, RATE).list.find((z) => z.name === name) || null;
// Die Prod-Regel aus Foto 1 (Testdaten) : « ÜZ », Wochentag(e) Mo–So, 25 %, aktiv.
const UEZ_PROD = { id: "z-uez-prod", name: "ÜZ", proz: 25, typ: "tag", von: "", bis: "", tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, lohnart: 8104 };
const SD_PROD = { zuschlaege: { ...kopie(ZUSCHLAG_DEF), regeln: [...kopie(ZUSCHLAG_DEF).regeln, UEZ_PROD] } };
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ZUS = APP.slice(APP.indexOf("function ZuschlagConfig("), APP.indexOf("function printEinsatzplan("));

describe("① € pro Stunde je Zuschlag", () => {
  const SD_EUR = mitRegel(SD0, { id: "z-nacht", einheit: "eur", eurProStunde: 3 });
  it("Nacht 2 h × 3,00 €/h = 6,00 € (unabhängig vom Grundlohn)", () => {
    const z = posten(SD_EUR, { von: "22:00", bis: "00:00", net: 120 }, tag("2026-11-04"), "Nachtzuschlag");
    expect(z.h).toBeCloseTo(2, 10);
    expect(z.eur).toBeCloseTo(6, 10);
    expect(z.eurProStunde).toBe(3);
    expect(zuschlaegeFuer(SD_EUR, { von: "22:00", bis: "00:00", net: 120 }, tag("2026-11-04"), 55).list[0].eur).toBeCloseTo(6, 10);
  });
  it("ohne €-Satz gilt der bisherige %-Wert — keine Abrechnung ändert sich", () => {
    const ohne = posten(mitRegel(SD0, { id: "z-nacht", einheit: "eur", eurProStunde: "" }), { von: "22:00", bis: "00:00", net: 120 }, tag("2026-11-04"), "Nachtzuschlag");
    const alt = posten(SD0, { von: "22:00", bis: "00:00", net: 120 }, tag("2026-11-04"), "Nachtzuschlag");
    expect(ohne.eur).toBeCloseTo(alt.eur, 10);
    expect(alt.eur).toBeCloseTo(2 * RATE * 0.25, 10);
  });
  it("B1.5 a : €/h-Nacht und %-Sonntag addieren sich", () => {
    const e = { von: "22:00", bis: "00:00", net: 120 };
    const so = tag("2026-11-08");   // Sonntag
    const r = zuschlaegeFuer(SD_EUR, e, so, RATE);
    expect(r.list.map((x) => x.name).sort()).toEqual(["Nachtzuschlag", "Sonntagszuschlag"]);
    expect(r.sum).toBeCloseTo(6 + 2 * RATE * 0.5, 10);
  });
  it("der Nachweis rechnet dieselben 6,00 € und schreibt « 3,00 €/h »", () => {
    const NAME = "P-K1LZ-EUR";
    const basis = { mitarbeiter: [{ id: "m-e1", name: NAME, vertrag: "vollzeit_168" }], loehne: { "m-e1": { std: RATE } } };
    const E = [{ id: "e-0", name: NAME, monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag: 2, funktion: "200 HELFER",
      von: "22:00", bis: "00:00", net: 120, baustelle: "B", wirk: statusWirkung(""), uhrzeit: "22:00-00:00", date: new Date(Date.UTC(2026, 10, 4)) }];
    const n = NW.nachweisMonat({ monat: "2026-11", name: NAME, sd: normSd({ ...basis, zuschlaege: SD_EUR.zuschlaege }), einsaetze: E, ist: {} });
    expect(n.lohnkosten.zuschlaege.nz.summe).toBeCloseTo(6, 10);
    expect(NW.zuschlagSatzLabel(n.lohnkosten.zuschlaege.nz)).toBe("3,00 €/h");
    expect(NW.zuschlagSatzLabel({ prozent: 25 })).toBe("25%");
  });
  it("der Lohnmanager trägt € pro Stunde « ab Datum » ein : vorher %, danach €/h", () => {
    const { sd } = Z.satzAbDatum(SD0, { art: Z.ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "3", einheit: Z.EINHEIT_EUR, gueltigAb: "2026-12-01" });
    const e = { von: "22:00", bis: "00:00", net: 120 };
    expect(posten(sd, e, tag("2026-11-30"), "Nachtzuschlag").eur).toBeCloseTo(2 * RATE * 0.25, 10);
    expect(posten(sd, e, tag("2026-12-02"), "Nachtzuschlag").eur).toBeCloseTo(6, 10);
    expect(sd.zuschlaege.regeln.filter((r) => r.name === "Nachtzuschlag")).toHaveLength(2);   // nichts überschrieben
    const ue = Z.saetzeUebersicht(sd, "2026-12-05").find((x) => x.name === "Nachtzuschlag");
    expect(ue.jetzt).toBe(3);
    expect(ue.einheit).toBe("€/h");
  });
  it("Prüfung : höchstens 2 Nachkommastellen, geschlossener Monat verweigert", () => {
    expect(Z.eingabePruefen({ art: Z.ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "3,005", einheit: Z.EINHEIT_EUR, gueltigAb: "2026-12-01" }, { sd: SD0 }).join(" ")).toMatch(/2 Nachkommastellen/);
    expect(Z.eingabePruefen({ art: Z.ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "3,50", einheit: Z.EINHEIT_EUR, gueltigAb: "2026-12-01" }, { sd: SD0 })).toEqual([]);
    expect(Z.eingabePruefen({ art: Z.ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "3", einheit: Z.EINHEIT_EUR, gueltigAb: "2026-10-01" }, { sd: SD0, geschlossen: ["2026-10"] }).join(" ")).toMatch(/geschlossen/);
  });
  it("der Schirm « Zuschlagssätze ab Datum » bietet die Einheit an", () => {
    const html = renderToStaticMarkup(createElement(ZuschlagSaetze, { sd: SD0, setStammdaten: () => {}, drole: "lohn", geschlossen: [] }));
    expect(html).toContain("in € pro Stunde");
  });
});

describe("② BEFUND : die Prod-Regel « ÜZ » (Wochentag Mo–So, 25 %) zahlt auf ALLE Stunden", () => {
  it("8 h Tag → 8 h × Satz × 25 % (nicht 0)", () => {
    const z = posten(SD_PROD, { von: "06:00", bis: "14:00", net: 480 }, tag("2026-11-04"), "ÜZ");
    expect(z.h).toBeCloseTo(8, 10);
    expect(z.eur).toBeCloseTo(8 * RATE * 0.25, 10);
  });
  it("4 h Tag → 4 h ÜZ, schon ab der ersten Stunde", () => {
    expect(posten(SD_PROD, { von: "06:00", bis: "10:00", net: 240 }, tag("2026-11-05"), "ÜZ").h).toBeCloseTo(4, 10);
  });
});

describe("③ ÜZ = nach 8 h : die Umwandlung ab Datum", () => {
  const i = SD_PROD.zuschlaege.regeln.findIndex((r) => r.id === UEZ_PROD.id);
  const neuSd = () => Z.uezNach8hUmwandeln(SD_PROD, i, { gueltigAb: "2026-11-01" }).sd;   // in jedem it : ein Befund = ein Rot
  it("10 h Tag → 2 h ÜZ, 8 h Tag → 0", () => {
    const sd = neuSd();
    const z10 = posten(sd, { von: "06:00", bis: "16:00", net: 600 }, tag("2026-11-04"), "ÜZ");
    expect(z10.h).toBeCloseTo(2, 10);
    expect(z10.eur).toBeCloseTo(2 * RATE * 0.25, 10);
    expect(posten(sd, { von: "06:00", bis: "14:00", net: 480 }, tag("2026-11-04"), "ÜZ")).toBe(null);
  });
  it("nichts gelöscht : die alte Version steht noch da und rechnet VOR dem Datum wie bisher", () => {
    const sd = neuSd();
    expect(sd.zuschlaege.regeln.find((r) => r.id === UEZ_PROD.id)).toMatchObject({ typ: "tag", proz: 25, aktiv: true });
    expect(sd.zuschlaege.regeln.filter((r) => r.name === "ÜZ")).toHaveLength(2);
    expect(posten(sd, { von: "06:00", bis: "14:00", net: 480 }, tag("2026-10-28"), "ÜZ").h).toBeCloseTo(8, 10);
    const neu = sd.zuschlaege.regeln.find((r) => r.name === "ÜZ" && r.typ === "ueberstunden");
    expect(neu).toMatchObject({ referenzStunden: 8, gueltigAb: "2026-11-01", proz: 25, lohnart: 8104, tage: [] });
  });
  it("die Schwelle ist einstellbar (z. B. 9 h) und heißt am Schirm « nach X h/Tag »", () => {
    const s9 = Z.uezNach8hUmwandeln(SD_PROD, i, { gueltigAb: "2026-11-01", referenz: 9 }).sd;
    expect(posten(s9, { von: "06:00", bis: "16:00", net: 600 }, tag("2026-11-04"), "ÜZ").h).toBeCloseTo(1, 10);
    expect(ZUSCHLAG_TYP.ueberstunden).toBe("Überstunden (nach X h/Tag)");
  });
  it("geschlossener Monat und zweite Umwandlung verweigert", () => {
    const sd = neuSd();
    expect(() => Z.uezNach8hUmwandeln(SD_PROD, i, { gueltigAb: "2026-10-01", geschlossen: ["2026-10"] })).toThrow(/geschlossen/);
    expect(() => Z.uezNach8hUmwandeln(sd, i, { gueltigAb: "2026-12-01" })).toThrow(/keine ÜZ-Regel/);
    expect(Z.uezFalschAngelegt(sd.zuschlaege.regeln, i)).toBe(false);
    expect(Z.uezAbloesung(sd.zuschlaege.regeln, i)).toMatchObject({ gueltigAb: "2026-11-01" });
  });
  it("die Tür : ohne Recht verweigert, mit Recht geschrieben und im Verlauf", async () => {
    await expect(Z.uezUmwandelnEintragen({ sd: SD_PROD, i, drole: "mitarbeiter", gueltigAb: "2026-11-01", schreiben: () => {} })).rejects.toMatchObject({ code: "kein_recht" });
    let geschrieben = null; const spur = [];
    await Z.uezUmwandelnEintragen({ sd: SD_PROD, i, drole: "lohn", gueltigAb: "2026-11-01", schreiben: (n) => { geschrieben = n; }, journal: (...a) => spur.push(a) });
    expect(geschrieben.zuschlaege.regeln).toHaveLength(SD_PROD.zuschlaege.regeln.length + 1);
    expect(spur[0][0]).toBe("zuschlag_regel_geaendert");
    expect(spur[0][3]).toMatch(/nach 8 h\/Tag ab 01\.11\.2026/);
  });
  it("Vorschlag « gültig ab » : der 1. des laufenden Monats, sonst der erste offene", () => {
    expect(Z.uezVorschlagAb("2026-10-30", [])).toBe("2026-10-01");
    expect(Z.uezVorschlagAb("2026-10-30", ["2026-09", "2026-10"])).toBe("2026-11-01");
    expect(Z.uezVorschlagAb("2026-12-15", ["2026-12"])).toBe("2027-01-01");
  });
});

describe("④ Warnung + Umwandeln-Knopf am Schirm", () => {
  it("erkannt : Name « Ü… »/« ÜZ »/« Überstund… » + Wochentag über alle 7 Tage ; sonst nicht", () => {
    expect(Z.uezAlsWochentag(UEZ_PROD)).toBe(true);
    expect(Z.uezAlsWochentag({ ...UEZ_PROD, name: "Überstundenzuschlag" })).toBe(true);
    expect(Z.uezAlsWochentag({ ...UEZ_PROD, name: "Sonntagszuschlag" })).toBe(false);
    expect(Z.uezAlsWochentag({ ...UEZ_PROD, tage: [6] })).toBe(false);
    expect(Z.uezAlsWochentag({ ...UEZ_PROD, typ: "ueberstunden", tage: [] })).toBe(false);
  });
  it("UezHinweis zeigt die rote Marke und den Knopf nur bei der falschen Regel", async () => {
    const { UezHinweis } = await import("../components/ZuschlagRegelZusatz.jsx");
    const regeln = SD_PROD.zuschlaege.regeln;
    const i = regeln.findIndex((r) => r.id === UEZ_PROD.id);
    const html = renderToStaticMarkup(createElement(UezHinweis, { sd: SD_PROD, regeln, i, drole: "lohn", setStammdaten: () => {} }));
    expect(html).toContain("wchip red");
    expect(html).toContain(Z.UEZ_FALSCH);
    expect(html).toContain(Z.UEZ_UMWANDELN);
    expect(html).toContain('data-testid="uez-umwandeln"');
    expect(renderToStaticMarkup(createElement(UezHinweis, { sd: SD_PROD, regeln, i: 0, drole: "lohn", setStammdaten: () => {} }))).toBe("");
  });
  it("die Tabelle Zuschlag-Regeln (legacy/App.jsx) trägt Hinweis, €/h-Wahl und Schwelle", () => {
    expect(ZUS).toContain("<UezHinweis sd={sd} regeln={Z.regeln} i={i} drole={drole}");
    expect(ZUS).toContain("<ZuschlagEinheitWahl r={r}");
    expect(ZUS).toContain('r.typ==="ueberstunden"?<UezSchwelle');
    expect(APP).toContain("<ZuschlagConfig sd={sd} setStammdaten={setStammdaten} drole={drole} toast={toast}/>");   // 18.11.2026 (M6, JETON 03:56Z) : + toast, pour « Regel deaktiviert »
  });
});

describe("⑤ Layout der Tabelle (Foto 1)", () => {
  const R = resolveur(css);
  const TD = (cls, lbl) => ({ tag: "td", classes: cls, attrs: { "data-lbl": lbl } });
  const kette = (rest, breite) => R.rechnen([{ tag: "html", classes: [], attrs: {} }, { tag: "body", classes: [], attrs: {} },
    { tag: "table", classes: ["tbl", "tbl-karten", "zr-regeln"], attrs: {} }, { tag: "tbody", classes: [], attrs: {} },
    { tag: "tr", classes: [], attrs: {} }, ...rest], { breite });
  it("Karten-Tabelle statt waagerechtem Scroll-Kasten ; jede Zelle hat ihr data-lbl", () => {
    expect(ZUS).toContain('<div className="tbl-wrap ts-karten zr-wrap"><table className="tbl tbl-karten zr-regeln">');
    expect(ZUS).not.toContain('<div className="table-scroll"><table className="tbl">');
    const zeile = ZUS.slice(ZUS.indexOf("<tbody key={regelSchutz.runde}>{Z.regeln.map("), ZUS.indexOf("</tbody></table></div>"));
    for (const l of ["Aktiv", "Name", "Satz", "Art", "von", "bis", "Tage", "gültig ab", "Lohnart"]) expect(zeile).toContain(`data-lbl={tt("${l}")}`);
  });
  it("NAME : mindestens 12 Zeichen breit (w-monat) ; LOHNART : eigene Breite ; Tage brechen um", () => {
    expect(ZUS).toMatch(/<td className="zr-name" data-lbl=\{tt\("Name"\)\}><input className="inp cell w-monat"/);
    expect(ZUS).not.toContain('<td style={{whiteSpace:"nowrap"}}>{r.typ==="tag"');
    const name = kette([TD(["zr-name"], "Name"), { tag: "input", classes: ["inp", "cell", "w-monat"], attrs: {} }], 1440).get("width").wert;
    expect(name).toMatch(/calc\(12ch/);
    const la = kette([TD(["r"], "Lohnart"), { tag: "input", classes: ["inp", "cell", "lohn", "zr-lohnart"], attrs: {} }], 1440).get("width").wert;
    expect(la).toMatch(/calc\(5ch/);
    const tage = kette([TD(["zr-tage"], "Tage")], 1440);
    expect(tage.get("white-space").wert).toBe("normal");
  });
  it("390 px : Zellen als Karte (block/flex), Name voll breit, Tage umbrechend", () => {
    const td = kette([TD(["zr-tage"], "Tage")], 390);
    expect(["block", "flex"]).toContain(td.get("display").wert);
    expect(td.get("flex-wrap").wert).toBe("wrap");
    expect(kette([TD(["zr-name"], "Name"), { tag: "input", classes: ["inp", "cell", "w-monat"], attrs: {} }], 390).get("width").wert).toBe("100%");
  });
});
