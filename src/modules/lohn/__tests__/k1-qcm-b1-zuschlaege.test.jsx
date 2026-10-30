// ============================================================
//  K1-QCM-B · 30.10.2026 — DIE ANTWORTEN DES INHABERS B1.1–B1.7 AUF DEN
//  ZUSCHLAGSSÄTZEN (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, #43 6527934779).
//   B1.1 ÜZ je EINSATZ (wie heute) — zwei Einsätze am Tag werden nicht addiert ;
//   B1.2 ÜZ-Stunden gehen ins Konto (AZK) ; der Zuschlag nur, wenn die Stunde
//        bezahlt wird. Sätze in % und €/h stellt der Lohnmanager im Panel ein
//        (feat/lohn-einstellungen-panel) — hier steht kein Satz fest ;
//   B1.3 auf den BRUTTO-Stundenlohn ;
//   B1.4 Tagesreferenz 8 h für ALLE, auch Teilzeit (nicht anteilig) ;
//   B1.5 Zuschläge werden ADDIERT (Nacht + Sonntag + ÜZ) ;
//   B1.6 KEIN Samstagszuschlag : der Schirm trägt keinen Samstagssatz ein ;
//   B1.7 ändern dürfen die drei Standardprofile UND jeder, der heute die Paie schreibt.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zuschlaegeFuer, ZUSCHLAG_DEF, lohnVoll, normSd, statusWirkung } from "../../../lib/lohn.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { satzAbDatum, eingabePruefen, zuschlagSatzEintragen, darfZuschlaegeBearbeiten, saetzeUebersicht,
  ART_ZUSCHLAG, ART_UEZ, UEZ_NAME } from "../zuschlagSaetze.js";
import ZuschlagSaetze from "../components/ZuschlagSaetze.jsx";
import { nachweisMonat } from "../nachweis.js";

const RATE = 20;
const SD0 = { zuschlaege: JSON.parse(JSON.stringify(ZUSCHLAG_DEF)) };
// Der Lohnmanager hat einen ÜZ-Satz eingetragen (der Wert ist Testdaten, nicht Code).
const SD = satzAbDatum(SD0, { art: ART_UEZ, wert: "25", gueltigAb: "2026-11-01" }).sd;
const tag = (iso) => new Date(iso + "T12:00:00");
const uez = (sd, e, d) => zuschlaegeFuer(sd, e, d, RATE).list.find((z) => z.typ === "ueberstunden") || null;

describe("B1.1 · ÜZ je Einsatz", () => {
  it("5 h + 4,5 h am selben Tag : 0 h ÜZ (je Einsatz unter 8 h)", () => {
    expect(uez(SD, { von: "06:00", bis: "11:00", net: 300 }, tag("2026-11-04"))).toBe(null);
    expect(uez(SD, { von: "13:00", bis: "17:30", net: 270 }, tag("2026-11-04"))).toBe(null);
  });
  it("ein Einsatz von 10 h : 2 h ÜZ", () => {
    expect(uez(SD, { von: "06:00", bis: "16:00", net: 600 }, tag("2026-11-04")).h).toBeCloseTo(2, 10);
  });
  it("der Schirm nennt den Entscheid, die Frage ist nicht mehr « offen »", () => {
    const html = renderToStaticMarkup(createElement(ZuschlagSaetze, { sd: SD, setStammdaten: () => {}, drole: "lohn", geschlossen: [] }));
    expect(html).not.toContain("Frage an den Inhaber offen");
    expect(html).toContain("je Einsatz");
  });
});

describe("B1.2 · ins Konto, Zuschlag nur auf bezahlte Stunden", () => {
  const sd = { ...SD, mitarbeiter: [{ id: "m1", name: "Test Eins" }], loehne: { m1: { std: RATE } } };
  const e = { name: "Test Eins", funktion: "", status: "bestaetigt", von: "06:00", bis: "16:00", net: 600 };
  it("bezahlte Stunde : ÜZ in der Lohnzeile", () => {
    const L = lohnVoll(sd, { ...e, wirk: { lohn: true, zuschl: true, zaehlt: true } }, tag("2026-11-04"));
    expect(L.zu.list.find((x) => x.name === UEZ_NAME).h).toBeCloseTo(2, 10);
  });
  it("unbezahlte Stunde : kein ÜZ", () => {
    const L = lohnVoll(sd, { ...e, wirk: { lohn: false, zuschl: false, zaehlt: true } }, tag("2026-11-04"));
    expect(L.zu.list.some((x) => x.name === UEZ_NAME)).toBe(false);
  });
  it("die Stunden über 8 h bleiben im AZK (der ÜZ-Satz nimmt dem Konto nichts weg)", () => {
    const NAME = "P-QCMB-AZK";
    const basis = { mitarbeiter: [{ id: "m-q1", name: NAME, vertrag: "teilzeit_80" }], loehne: { "m-q1": { std: RATE } } };
    const E = [{ id: "q-0", name: NAME, monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag: 2,
      funktion: "200 HELFER", von: "06:00", bis: "16:00", net: 600, baustelle: "B", wirk: statusWirkung(""),
      uhrzeit: "06:00-16:00", date: new Date(Date.UTC(2026, 10, 4)) }];
    const ohne = nachweisMonat({ monat: "2026-11", name: NAME, sd: normSd({ ...basis, zuschlaege: SD0.zuschlaege }), einsaetze: E, ist: {} });
    const mit = nachweisMonat({ monat: "2026-11", name: NAME, sd: normSd({ ...basis, zuschlaege: SD.zuschlaege }), einsaetze: E, ist: {} });
    expect(mit.azk.ist).toBe(ohne.azk.ist);
    expect(mit.azk.neu).toBe(ohne.azk.neu);
    expect(mit.zeilen.find((z) => z.art === "einsatz").uez).toBeCloseTo(2, 10);
  });
});

describe("B1.3 · auf den Brutto-Stundenlohn", () => {
  it("Euro = Stunden × Brutto-Stundensatz × Satz", () => {
    const z = uez(SD, { von: "06:00", bis: "16:00", net: 600 }, tag("2026-11-04"));
    expect(z.eur).toBeCloseTo(2 * RATE * 0.25, 10);
  });
});

describe("B1.4 · 8 h für alle, auch Teilzeit", () => {
  it("Teilzeit und Vollzeit : dieselbe Referenz, derselbe ÜZ", () => {
    const sd = { ...SD, mitarbeiter: [{ id: "t", name: "Teil Zeit", vertrag: "teilzeit_80" }, { id: "v", name: "Voll Zeit", vertrag: "vollzeit_168" }],
      loehne: { t: { std: RATE }, v: { std: RATE } } };
    const w = { lohn: true, zuschl: true, zaehlt: true };
    const e = { funktion: "", status: "bestaetigt", von: "06:00", bis: "15:00", net: 540, wirk: w };
    const t = lohnVoll(sd, { ...e, name: "Teil Zeit" }, tag("2026-11-04")).zu.list.find((x) => x.name === UEZ_NAME);
    const v = lohnVoll(sd, { ...e, name: "Voll Zeit" }, tag("2026-11-04")).zu.list.find((x) => x.name === UEZ_NAME);
    expect(t.h).toBeCloseTo(1, 10);
    expect(v.h).toBeCloseTo(1, 10);
  });
});

describe("B1.5 · Zuschläge werden addiert", () => {
  it("Sonntagnacht 10 h : Nacht + Sonntag + ÜZ, die Summe ist die Summe der Zeilen", () => {
    const r = zuschlaegeFuer(SD, { von: "20:00", bis: "06:00", net: 600 }, tag("2026-11-08"), RATE);
    const namen = r.list.map((z) => z.name);
    expect(namen).toEqual(expect.arrayContaining(["Nachtzuschlag", "Sonntagszuschlag", UEZ_NAME]));
    expect(r.sum).toBeCloseTo(r.list.reduce((s, z) => s + z.eur, 0), 10);
  });
});

describe("B1.6 · kein Samstagszuschlag", () => {
  it("die Eingabe eines Samstagssatzes wird verweigert", () => {
    expect(eingabePruefen({ art: ART_ZUSCHLAG, name: "Samstagszuschlag", wert: "25", gueltigAb: "2026-11-01" }, { sd: SD }).length).toBeGreaterThan(0);
    expect(eingabePruefen({ art: ART_ZUSCHLAG, name: "Nachtzuschlag", wert: "30", gueltigAb: "2026-11-01" }, { sd: SD })).toEqual([]);
  });
  it("die Tür schreibt keinen Samstagssatz", async () => {
    let geschrieben = 0;
    await expect(zuschlagSatzEintragen({ sd: SD, drole: "lohn", schreiben: () => { geschrieben++; },
      eingabe: { art: ART_ZUSCHLAG, name: "Samstagszuschlag", wert: "25", gueltigAb: "2026-11-01" } })).rejects.toMatchObject({ code: "eingabe" });
    expect(geschrieben).toBe(0);
  });
  it("der Schirm bietet Samstag nicht zur Eingabe an, zeigt ihn aber weiter (aus)", () => {
    const html = renderToStaticMarkup(createElement(ZuschlagSaetze, { sd: SD, setStammdaten: () => {}, drole: "lohn", geschlossen: [] }));
    expect(html).not.toContain('value="zuschlag|Samstagszuschlag"');
    expect(html).toContain("Samstagszuschlag");
    expect(saetzeUebersicht(SD, "2026-11-04").find((z) => z.name === "Samstagszuschlag").gesperrt).toBe(true);
  });
  it("ein Samstag zahlt keinen Samstagszuschlag", () => {
    expect(zuschlaegeFuer(SD, { von: "06:00", bis: "14:00", net: 480 }, tag("2026-11-07"), RATE).list.some((z) => z.name === "Samstagszuschlag")).toBe(false);
  });
});

describe("B1.7 · die drei Profile und jeder, der heute die Paie schreibt", () => {
  afterEach(() => setSchreibRechteAktuell(null));
  it("Standard : master, chefin, lohn ; QM (liest die Paie, schreibt sie nicht) nicht", () => {
    expect(["master", "chefin", "lohn"].every(darfZuschlaegeBearbeiten)).toBe(true);
    expect(darfZuschlaegeBearbeiten("qm")).toBe(false);
    expect(darfZuschlaegeBearbeiten("verwaltung")).toBe(false);
  });
  it("bekommt QM das Schreiben der Paie, darf QM auch die Zuschläge ändern", () => {
    setSchreibRechteAktuell({ lohn: ["chefin", "lohn", "qm"] });
    expect(darfZuschlaegeBearbeiten("qm")).toBe(true);
    expect(darfZuschlaegeBearbeiten("verwaltung")).toBe(false);
  });
});
