// ============================================================
//  AUDIT 04.11.2026 · lot g1 — LA LAGE ET LE KOMPASS, RENDUS.
//
//   AUD-D19-G1-014  « Pflicht nicht gedeckt vor dem Einsatz » : le bâtisseur
//                   partagé (`pflichtVorEinsatzFuerSchale`) fait entrer la
//                   règle dans la Lage de la Verwaltung ; sans la source, la
//                   Lage la NOMME « nicht gemessen » au lieu de la taire ;
//   AUD-D19-G1-007  Frist en TT.MM.JJJJ (jour de Berlin), plus l'ISO ni
//                   l'instant UTC brut (« 2026-09-25T00:00:00.000Z ») ;
//   AUD-D19-G1-015  le jour des tuiles de la Lage en TT.MM.JJJJ ;
//   AUD-D19-G1-006  la Lage ne salue pas une adresse e-mail ;
//   AUD-D19-G1-008  la pastille ZEIT de l'assistant (anzeigeTag).
//  Données inventées (« Muster », « Musterstadt »).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import Kompass from "../../components/Kompass.jsx";
import Lage from "../../modules/smart/components/Lage.jsx";
import { lageFuer } from "../../lib/smart/lage.js";
import { kompassFuerProfil } from "../../lib/kompass.js";
import { weltFuerKoordination } from "../../modules/koordination/sichten.js";
import { pflichtVorEinsatzFuerSchale } from "../../modules/datencenter/deckungLage.js";
import { anzeigeTag, isoTageLesbar } from "../../lib/dates.js";
import { vorname } from "../../lib/assistent/lesart.js";

const MONTAG = "2026-10-12T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function kasten(titel, tage, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = leerPers();
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}
const WEEKS = [{ tag: "12.10-18.10.26", monday: MONTAG, blocks: [
  kasten("Musterstadt", [0, 1, 2, 3, 4], [{ name: "G. Muster", funktion: "325 BÜP", tage: [0, 1, 2, 3] }]),
] }];
const STAMM = { mitarbeiter: [{ id: "m-g", name: "G. Muster" }] };
const VERWALTUNG = { dokumentTypen: [{ id: "t-med", name: "Muster-Untersuchung", voraussetzungFuerFunktionen: ["325 BÜP"] }],
  maDokumente: [{ id: "d-g", mitarbeiterId: "m-g", typId: "t-med", dateiId: "f-g", fname: "g.pdf", ablaufAm: "2026-10-11",
    pruefung: { status: "geprueft", von: "Verwaltung Muster", am: "2026-09-02" }, createdAt: "2026-09-01" }] };
const JETZT = new Date("2026-10-10T08:00:00");
const JETZT_ISO = JETZT.toISOString();

describe("AUD-D19-G1-014 · die Pflicht vor dem Einsatz erreicht die Lage der Verwaltung", () => {
  it("der gemeinsame Baumeister liefert die Quelle aus dem, was die Schale hält", () => {
    const q = pflichtVorEinsatzFuerSchale({ verwaltung: VERWALTUNG, stammdaten: STAMM, weeks: WEEKS, jetzt: JETZT });
    expect(Array.isArray(q)).toBe(true);
    expect(q.length).toBeGreaterThan(0);
    // eine Quelle fehlt → undefined (« nicht gemessen »), nie []
    expect(pflichtVorEinsatzFuerSchale({ verwaltung: null, stammdaten: STAMM, weeks: WEEKS, jetzt: JETZT })).toBe(undefined);
  });
  it("mit der Quelle : die Verwaltung hat die Aufgabe in ihrer Lage", () => {
    const welt = weltFuerKoordination({ jetzt: JETZT_ISO,
      pflichtVorEinsatz: pflichtVorEinsatzFuerSchale({ verwaltung: VERWALTUNG, stammdaten: STAMM, weeks: WEEKS, jetzt: JETZT }) });
    const l = lageFuer("verwaltung", welt, { jetzt: JETZT_ISO });
    expect(l.kompass.aufgaben.map((a) => a.regel)).toContain("pflicht_vor_einsatz");
    const html = renderToStaticMarkup(createElement(Lage, { lage: l, drole: "verwaltung", jetzt: JETZT }));
    expect(html).toContain("Pflicht nicht gedeckt vor dem Einsatz");
  });
  it("ohne die Quelle (die Schale von heute) : die Lage NENNT die Regel « nicht gemessen », statt zu schweigen", () => {
    const l = lageFuer("verwaltung", weltFuerKoordination({ jetzt: JETZT_ISO }), { jetzt: JETZT_ISO });
    expect(l.kompass.stumm.map((a) => a.regel)).toContain("pflicht_vor_einsatz");
    const html = renderToStaticMarkup(createElement(Lage, { lage: l, drole: "verwaltung", jetzt: JETZT }));
    const i = html.indexOf('data-anker="start.aufgaben.stumm"');
    expect(i, "die Zeile steht außerhalb des zugeklappten Kompass").toBeGreaterThan(-1);
    expect(i).toBeLessThan(html.indexOf('data-anker="start.alle"'));
    expect(html.slice(i, html.indexOf("</p>", i))).toContain("Pflicht nicht gedeckt vor dem Einsatz");
  });
});

describe("AUD-D19-G1-007 · Frist und Tag im Kompass", () => {
  const welt = weltFuerKoordination({ jetzt: JETZT_ISO,
    pflichtVorEinsatz: pflichtVorEinsatzFuerSchale({ verwaltung: VERWALTUNG, stammdaten: STAMM, weeks: WEEKS, jetzt: JETZT }) });
  it("keine ISO-Tage mehr auf der Karte", () => {
    const html = renderToStaticMarkup(createElement(Kompass, { kompass: kompassFuerProfil("verwaltung", welt, { jetzt: JETZT_ISO }) }));
    expect(html).toContain('data-anker="kompass-aufgabe-frist"');
    expect(html).not.toMatch(/\b2026-\d{2}-\d{2}\b/);
    expect(html).toMatch(/\d{2}\.\d{2}\.2026/);
  });
  it("ein UTC-Instant wird zum Berliner Tag", () => {
    const k = { gelesen: true, aufgaben: [{ id: "x", regel: "todo", text: "Aufgabe", schwere: "orange",
      frist: "2026-09-24T22:00:00.000Z", fristFehlt: false, verantwortlichLabel: "Verwaltung", abschluss: "erledigt", aktion: {} }],
    vertagt: [], stumm: [], ohneVerantwortlichen: 0, ohneFrist: 0 };
    const html = renderToStaticMarkup(createElement(Kompass, { kompass: k }));
    expect(html).toContain("25.09.2026");
    expect(html).not.toContain("T22:00");
  });
});

describe("AUD-D19-G1-015 · AUD-D19-G1-006 · die Startseite", () => {
  const k = { gelesen: true, aufgaben: [{ id: "u1", regel: "unterkunft_fehlt", text: "Unterkunft nicht gebucht", schwere: "orange",
    baustelle: "Muster Bestätigung", tag: "2026-11-03", person: "E. Muster", aktion: { view: "unterkunft" }, verantwortlichLabel: "Verwaltung", frist: "2026-11-03" }],
  vertagt: [], stumm: [], ohneVerantwortlichen: 0, ohneFrist: 0 };
  const lage = { gelesen: true, kompass: k, horizonte: { heute: [], woche: [], monat: [], spaeter: [] },
    horizontZahlen: { heute: 0, woche: 0, monat: 0, spaeter: 0 }, dimensionen: [], auftraege: { gelesen: false, liste: [], offen: null } };
  it("die Kachel schreibt den Tag deutsch", () => {
    const html = renderToStaticMarkup(createElement(Lage, { lage, drole: "verwaltung", jetzt: JETZT }));
    expect(html).toContain("Muster Bestätigung · 03.11.2026 · E. Muster");
    expect(html).not.toContain("· 2026-11-03 ·");
  });
  it("eine E-Mail-Adresse ist kein Vorname", () => {
    expect(vorname("p-rolle-verwaltung@josan-test.invalid")).toBe("");
    expect(vorname("Erika Muster")).toBe("Erika");
    const html = renderToStaticMarkup(createElement(Lage, { lage, drole: "verwaltung", name: "p-rolle-verwaltung@josan-test.invalid", jetzt: JETZT }));
    expect(html).not.toContain("@josan-test.invalid");
  });
});

describe("AUD-D19-G1-008 · anzeigeTag / isoTageLesbar", () => {
  it("Tag, Instant, Nicht-Datum", () => {
    expect(anzeigeTag("2026-11-04")).toBe("04.11.2026");
    expect(anzeigeTag("2026-09-24T22:00:00.000Z")).toBe("25.09.2026");
    expect(anzeigeTag("Musterstadt")).toBe("Musterstadt");
    expect(anzeigeTag("")).toBe("");
    expect(isoTageLesbar("gültig ab 2026-11-04")).toBe("gültig ab 04.11.2026");
  });
  it("die Pastille ZEIT geht durch anzeigeTag", () => {
    const src = readFileSync(new URL("../../modules/assistent/components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(src).toContain('x.feld === "zeit" ? anzeigeTag(String(x.text || ""))');
  });
});
