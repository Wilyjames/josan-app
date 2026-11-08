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
//        VORLÄUFIG EINGESCHRÄNKT (Leitstand-3, #43 6537628637, Entscheid R3 auf den Befund
//        #43 6537616907) : QCM R1 (`ef032e588`) hat QM das Recht `lohn.saetze_lesen`
//        ausdrücklich ENTZOGEN (« sauf QM ⚠ retrait »). B1.7 öffnet die Tür über « wer heute
//        die Paie schreibt », R1 zieht sie für QM zu — die beiden Entscheide desselben Tages
//        widersprechen sich an genau dieser Rolle. Bis zur Antwort des Inhabers gilt R1 :
//        ein markierter Entzug wird nicht gelockert. Klausel ② prüft darum den VORLÄUFIGEN
//        Zustand; die übrigen B1.7-Klauseln sind unberührt.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zuschlaegeFuer, ZUSCHLAG_DEF, lohnVoll, normSd, statusWirkung } from "../../../lib/lohn.js";
import { setSchreibRechteAktuell, schreibRechteAktuell, darfSchreiben } from "../../../lib/roles.js";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";   // QCM R1 : der ERSTE Konjunkt von lohnSchreibrecht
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
  /* ENTSCHIEDEN Inhaber 31.10. 03:45Z: R1 geht vor (Antwort A, #43 6538582210) — Widerspruch B1.7/R1, Leitstand-3 6537628637; K1E-14.
     Auflage 69/A1 (K3-PRÜFER-XY, #36 6538065375 §2) : Mit der Umkehrung hat diese Klausel die einzige Wache von B1.7s zweiter Hälfte
     (`String(drole)` in zuschlagSaetze.js:54) verloren; sie ist in diesem Regime nicht wieder herstellbar (ohne Tabelle sind
     master/chefin/lohn schon in der Basisliste). Bei der Antwort „B1.7 geht vor" gehört hierher auch eine Klausel,
     die eine Rolle MIT Satzrechten durch die zweite Tür lässt. */
  it("bekommt QM das Schreiben der Paie, darf QM die Zuschläge dennoch NICHT ändern (R1 ⚠ retrait)", () => {
    setSchreibRechteAktuell({ lohn: ["chefin", "lohn", "qm"] });
    // Die Tür, auf die B1.7 sich beruft, ist OFFEN : QM schreibt den Bereich « lohn ».
    // Ohne diese Zeile würde die Klausel auch dann grün bleiben, wenn QM gar nichts schreibt —
    // sie wäre dann kein Beweis für R1, sondern nur für eine fehlende Schreibberechtigung.
    expect(darfSchreiben("lohn", "qm", schreibRechteAktuell())).toBe(true);
    // Und trotzdem nicht : R1 hat QM `lohn.saetze_lesen` entzogen, und das ist der ERSTE
    // Konjunkt von `lohnSchreibrecht`. QM fällt dort, nicht an der Schreibtür — darum kann
    // keine Auflösung am zweiten Konjunkt beide Entscheide erfüllen (#43 6537616907 §2).
    expect(darfLohnsaetze("qm")).toBe(false);
    expect(darfZuschlaegeBearbeiten("qm")).toBe(false);
    // Unverändert aus B1.7 : wer die Paie nicht schreibt, darf auch so nicht …
    expect(darfZuschlaegeBearbeiten("verwaltung")).toBe(false);
    // … und die drei Standardprofile bleiben von R1 unberührt.
    expect(["master", "chefin", "lohn"].every(darfZuschlaegeBearbeiten)).toBe(true);
  });
});
