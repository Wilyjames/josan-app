// ============================================================
//  r363.6 · K1-UNTERKUNFT-NAVI — Bank der Arbeitssicht « Bedarf ».
//  Vorher rot (es gibt weder `ukBedarf.js` noch den Reiter), nachher grün.
//  ① Person für Person mit allen Angaben (Baustelle + Adresse, KW, Tage,
//    Schicht, offen/versorgt) ; ② Navigation KW ◀▶ in der Hausschrift ;
//  ③ Häuser in der Nähe mit freien Betten im Zeitraum ; ④ Links ohne
//  Schlüssel, externer Dienst nur hinter Schalter (Standard AUS) ;
//  ⑤ « Neue Anfragen » nach Baustelle und KW ; ⑥ Schirm und Verdrahtung.
// ============================================================
/* global process */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ukBedarf, neueAnfragen, haeuserInDerNaehe, tageReihe, kartenLink, routenLink, naeheSuchLink,
  externeSuche, geoEinstellungLesen, GEO_SCHALTER_SCHLUESSEL } from "../../modules/unterkunft/ukBedarf.js";
import UnterkunftBedarf, { NeueAnfragen } from "../../modules/unterkunft/components/UnterkunftBedarf.jsx";
import { kwSchluessel } from "../../modules/gemeinsam/modulNavigation.js";

const KW44 = { jahr: 2026, kw: 44 };
const KW45 = { jahr: 2026, kw: 45 };
const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen, tage = [0, 1, 2], addr = "") => ({ addr, titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
const WEEKS = [
  { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [block("Hbf Speyer", ["Anna", "Bilal", "Carlo"], [0, 1, 2, 3, 4]), block("Gleis Nord", ["Dora"], [3]), block("Ohne Adr", ["Emil"], [1])] },
  { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [block("Hbf Speyer", ["Fritz"], [0, 1])] }];
const MA = [{ id: "m1", name: "Anna", start: "Fernstr. 2, 10115 Berlin" }, { id: "m2", name: "Bilal", start: "Fernstr. 3, 10115 Berlin" },
  { id: "m3", name: "Carlo", start: "Fernstr. 4, 10115 Berlin" }, { id: "m4", name: "Dora", start: "Ringweg 9, 67346 Speyer" },
  { id: "m5", name: "Emil", start: "Fernstr. 6, 10115 Berlin" }, { id: "m6", name: "Fritz", start: "Fernstr. 7, 10115 Berlin" }];
const ADR = { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer", "Gleis Nord": "Nordweg 3, 67346 Speyer" };
const UK = [
  { id: "u1", name: "Haus Rhein", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Speyer", plaetze: 2, eigentuemer: "Vermieter A", telefon: "0000 1",
    belegungen: [{ maId: "m1", name: "Anna", von: "2026-10-25", bis: "2026-10-31", bett: "B1" }] },
  { id: "u2", name: "Pension Dom", adresse: "Domplatz 1, 67346 Speyer", plaetze: 4, belegungen: [] },
  { id: "u3", name: "Wohnung Ost", adresse: "Ostweg 1, 68159 Mannheim", plaetze: 3, belegungen: [] },
  { id: "u4", name: "Altbau", adresse: "Weg 1, 67105 Schifferstadt", plaetze: 2, belegungen: [] },
];
const lage = (kw = KW44) => ukBedarf({ kw, weeks: WEEKS, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR });

describe("K1-UNTERKUNFT-NAVI · Unterkunft-Bedarf (rein)", () => {
  it("① je Person alle Angaben: Baustelle mit Adresse, KW, Tage, Schicht, Status offen/versorgt/prüfen/kein Bedarf", () => {
    const L = lage();
    expect(L.label).toBe("KW 44 · 26.10.–01.11.2026");
    const p = (n) => L.personen.find((x) => x.name === n);
    expect(p("Anna")).toMatchObject({ baustelle: "Hbf Speyer", baustellenAdresse: "Bahnhofplatz 1, 67346 Speyer", plz: "67346", ort: "Speyer",
      von: "2026-10-26", bis: "2026-10-30", naechte: 5, tageText: "Mo–Fr", zeiten: ["07:00-15:00"], status: "versorgt", kw: "2026-W44" });
    expect(p("Anna").unterkunft).toMatchObject({ id: "u1", name: "Haus Rhein" });
    expect(p("Bilal")).toMatchObject({ status: "offen", unterkunft: null, maId: "m2" });
    expect(p("Dora").status).toBe("ohne_bedarf");      // wohnt in Speyer : kein Bett nötig
    expect(p("Emil")).toMatchObject({ status: "pruefen", fehlt: ["Baustellen-Adresse"] });
    expect(L.summe).toMatchObject({ personen: 5, offen: 2, pruefen: 1, versorgt: 1, ohneBedarf: 1, baustellen: 3 });
    const hbf = L.baustellen.find((b) => b.baustelle === "Hbf Speyer");
    expect(hbf).toMatchObject({ personen: 3, offen: 2, versorgt: 1, von: "2026-10-26", bis: "2026-10-30" });
    expect(tageReihe(["2026-10-26", "2026-10-28"], L.tage)).toBe("Mo, Mi");
  });

  it("② KW-Navigation : die nächste KW zeigt ihren eigenen Bedarf (Hausschlüssel, keine zweite Rechnung)", () => {
    const L = lage(KW45);
    expect(L.schluessel).toBe(kwSchluessel(KW45));
    expect(L.personen.map((x) => [x.name, x.status])).toEqual([["Fritz", "offen"]]);
  });

  it("③ Häuser in der Nähe : erst an der Baustelle, dann gleiche PLZ, PLZ-Region, Rest ; freie Betten im Zeitraum", () => {
    const h = haeuserInDerNaehe({ baustelle: "Hbf Speyer", adresse: ADR["Hbf Speyer"], von: "2026-10-26", bis: "2026-10-30", unterkuenfte: UK });
    expect(h.map((x) => [x.id, x.naehe, x.freiMin])).toEqual([["u1", 0, 1], ["u2", 1, 4], ["u4", 2, 2], ["u3", 4, 3]]);
    expect(h[0]).toMatchObject({ eigentuemer: "Vermieter A", telefon: "0000 1", naeheText: "an dieser Baustelle" });
  });

  it("④ Adress-Schnittstellen : nur Links mit der Adresse, kein Schlüssel ; externer Dienst Standard AUS", async () => {
    expect(kartenLink("Bahnhofplatz 1, 67346 Speyer")).toBe("https://www.openstreetmap.org/search?query=Bahnhofplatz%201%2C%2067346%20Speyer");
    expect(routenLink("A 1", "B 2")).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&origin=A%201&destination=B%202&travelmode=driving$/);
    expect(naeheSuchLink("Bahnhofplatz 1, 67346 Speyer")).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/Monteurzimmer/);
    expect(kartenLink("")).toBe("");
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/unterkunft/ukBedarf.js"), "utf8");
    expect(src).not.toMatch(/key=|apikey|api_key|token=/i);
    expect(geoEinstellungLesen({ getItem: () => null })).toEqual({ aktiv: false, anbieter: "" });
    let gerufen = 0;
    const adapter = async () => { gerufen += 1; return []; };
    expect(await externeSuche("X 1", { einstellung: geoEinstellungLesen({ getItem: () => null }), adapter })).toMatchObject({ aufgerufen: false });
    expect(await externeSuche("X 1", { einstellung: { aktiv: true } })).toMatchObject({ aufgerufen: false });
    expect(gerufen).toBe(0);
    expect(await externeSuche("X 1", { einstellung: { aktiv: true }, adapter })).toMatchObject({ aufgerufen: true });
    expect(GEO_SCHALTER_SCHLUESSEL.startsWith("app:")).toBe(true);
  });

  it("⑤ Neue Anfragen : nur offen/prüfen, diese und die nächsten KW, nach Baustelle, dann KW", () => {
    const a = neueAnfragen({ ab: KW44, wochen: 2, weeks: WEEKS, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR });
    expect(a.map((x) => [x.baustelle, x.kw, x.name, x.status])).toEqual([
      ["Hbf Speyer", "2026-W44", "Bilal", "offen"], ["Hbf Speyer", "2026-W44", "Carlo", "offen"], ["Hbf Speyer", "2026-W45", "Fritz", "offen"],
      ["Ohne Adr", "2026-W44", "Emil", "pruefen"]]);
  });
});

const speicher = (z) => ({ getItem: (k) => (k.startsWith("app:modulnav:") && z ? JSON.stringify(z) : null), setItem: () => {} });
const html = (props) => renderToStaticMarkup(createElement(UnterkunftBedarf, { unterkuenfte: UK, weeks: WEEKS, mitarbeiter: MA, baustellenAdr: ADR, ...props }));

describe("K1-UNTERKUNFT-NAVI · Schirm « Bedarf »", () => {
  it("⑥ Kopf = gemeinsame Navigation, KW in Hausschrift, Gruppe je Baustelle mit Adresse, Links, Häuser in der Nähe, Legende", () => {
    const h = html({ speicher: speicher({ kw: "2026-W44", filter: {}, gruppe: "baustelle" }), drole: "verwaltung" });
    expect(h).toMatch(/data-modul="unterkunft-bedarf"/);
    expect(h).toMatch(/class="wm-kw">KW 44</);
    expect(h).toMatch(/data-anker="unterkunft\.bedarf\.kw">KW 44 · 26\.10\.–01\.11\.2026</);
    expect(h).toMatch(/data-gruppe="Hbf Speyer"/);
    expect(h).toMatch(/data-gruppe-art="baustelle"/);
    expect(h).toMatch(/📍 Bahnhofplatz 1, 67346 Speyer/);
    expect(h).toMatch(/data-person="Bilal" data-status="offen"/);
    expect(h).toMatch(/07:00-15:00/);
    expect(h).toMatch(/data-anker="unterkunft\.bedarf\.naehe"/);
    expect(h).toMatch(/href="https:\/\/www\.openstreetmap\.org\/search\?query=/);
    expect(h).toMatch(/rel="noopener noreferrer"/);
    expect(h).toMatch(/data-anker="unterkunft\.bedarf\.legende"/);
    expect(h).toMatch(/data-anker="unterkunft\.bedarf\.adressbuch"/);
    expect(h).toMatch(/Vermieter A/);
    expect(h).toMatch(/data-anker="unterkunft\.bedarf\.geo-schalter"/);
    // Status nie nur Farbe : Zeichen + Wort.
    expect(h).toMatch(/class="wchip red" data-status="offen">⚠ Offen/);
  });

  it("⑦ Filter « noch offen » und Ordnung « Status » ; ohne Schreibrecht keine Zuweisen-Knöpfe", () => {
    const h = html({ speicher: speicher({ kw: "2026-W44", filter: { status: "offen_alle" }, gruppe: "status" }), drole: "mitarbeiter" });
    expect(h).toMatch(/3 von 5 Personen/);
    expect(h).toMatch(/data-gruppe-art="status"/);
    expect(h).not.toMatch(/data-person="Anna"/);
    expect(h).not.toMatch(/data-anker="unterkunft\.bedarf\.zuweisen"/);
    expect(h).not.toMatch(/class="ukb-wahl"/);
  });

  it("⑧ Block « Neue Anfragen von Mitarbeitern (N) » und Verdrahtung im Modul, ohne neue Zeile", () => {
    const n = renderToStaticMarkup(createElement(NeueAnfragen, { weeks: WEEKS, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR, onOeffnen: () => {} }));
    expect(n).toMatch(/Neue Anfragen von Mitarbeitern/);
    expect(n).toMatch(/data-anker="unterkunft\.neue-anfragen"/);
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/unterkunft/components/UnterkunftBereich.jsx"), "utf8");
    expect(src).toMatch(/data-anker="unterkunft\.seg-bedarf"/);
    expect(src).toMatch(/<NeueAnfragen weeks=\{weeks\}/);
    expect(src).toMatch(/seg === "bedarf" && <UnterkunftBedarf /);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // Das Atterrissage bleibt bei « Entscheidung » (Décision 51) : nichts verschoben.
    expect(src).toMatch(/useState\(\(\) => \(zielWunsch\("unterkunft"\) \|\| \{\}\)\.reiter \|\| "entscheidung"\)/);   // 26.12 : ein Ziel aus einer Meldung darf einen anderen Reiter nennen ; ohne Ziel bleibt es « Entscheidung »
    const css = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(css).toMatch(/\$\{UK_BEDARF_CSS\}/);
  });
});
