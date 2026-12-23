// A6 · 23.12.2026 — INFO-STANDARD, « Was jetzt zählt » : une cause = une ligne, le nombre = la liste, sept réponses. Données inventées.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schichtenJeBaustelle, wirtschaftLage } from "../wirtschaftLage.js";
import InfoLage from "../components/InfoLage.jsx";
const E = (id, baustelle, date, x = {}) => ({ id, baustelle, date: new Date(date + "T12:00:00"), name: "Person " + id, net: 480, wirk: { zaehlt: true }, ...x });
const einsaetze = [E(1, "Nord", "2026-12-01"), E(2, "Nord", "2026-12-02", { unbestaetigt: true }), E(3, "Nord", "2026-12-28", { unbestaetigt: true }), E(4, "Süd", "2026-12-03"), E(5, "Süd", "2026-12-04", { wirk: { zaehlt: false } }), E(6, "Süd", "2025-12-04"), E(7, "West", "2026-12-05", { net: 0 }), E(8, "Nord", "2026-12-06", { wirk: { zaehlt: false }, unbestaetigt: true })];
const schichten = schichtenJeBaustelle({ einsaetze, periode: "jahr", anker: new Date("2026-12-23T12:00:00") });
const rows = [
  { baustelle: "Nord", anzahl: 3, erloes: 0, kosten: 900, gewinn: -900, marge: null, erloesOffen: 0, kraftstoff: 20, status: { stufe: "unvollstaendig" } },
  { baustelle: "Süd", anzahl: 1, erloes: 100, kosten: 400, gewinn: -300, marge: -300, erloesOffen: 60, kraftstoff: 0, status: { stufe: "rot" }, prognose: { ergebnis: -500, marge: -400 } }];
const kosten = [{ id: "k1", kategorie: "unterkunft", bezeichnung: "Haus", betrag: 50, datum: "2026-11-01", baustelle: "Süd" }, { id: "k2", kategorie: "unterkunft", bezeichnung: "Haus", betrag: 50, datum: "2026-11-01", baustelle: "Süd" }];
const basis = { rows, schichten, heute: "2026-12-23", zeitraum: "2026", kosten, doppel: [{ typ: "gleiche_identitaet", positionen: ["k1", "k2"] }], forderungen: [{ offen: 60, datum: "2026-11-11", anteile: { "Süd": 1 } }] };
const F = (l, t) => l.faelle.find((f) => f.typ === t);

describe("Was jetzt zählt", () => {
  const l = wirtschaftLage(basis);
  it("zählt die Schichten wie das Cockpit : nur gezählte, nur im Zeitraum, nur mit Stunden", () => {
    expect([...schichten].map(([k, v]) => [k, v.filter((x) => x.zaehlt).length])).toEqual([["nord", 3], ["süd", 1]]);
  });
  it("die Lage in einem Satz, geplante Schichten getrennt von den geleisteten", () => {
    expect(l.satz).toMatch(/^2026: 0 von 2 Baustellen im Plus, 1 im Minus, 1 ohne Rechnung\. Ergebnis zusammen -1\.200,00/); expect(l.stand).toContain("bis heute geleistet: 3 von 4");
  });
  it("jeder Fall beantwortet die sieben Fragen, kein leeres Feld", () => {
    expect(l.faelle.map((f) => f.typ)).toEqual(["rechnung", "entscheidung", "zahlung", "doppelt", "bestaetigung", "kraftstoff"]);
    for (const f of l.faelle) for (const k of ["was", "seit", "warum", "folge", "dran", "woher"]) expect(f[k], `${f.typ}.${k}`).toMatch(/\S{3}/);
    for (const f of l.faelle) expect(f.tun.wort).toBeTruthy(); expect(JSON.stringify(l)).not.toMatch(/undefined|NaN|null,"text"/);
  });
  it("Betrag der Zeile = Summe ihrer Liste ; Anzahl = Liste", () => {
    for (const f of l.faelle.filter((x) => x.betrag)) expect(Math.abs(f.liste.reduce((s, x) => s + x.betrag, 0))).toBeCloseTo(f.betrag, 2);
    expect(F(l, "bestaetigung").anzahl).toBe(2); expect(F(l, "bestaetigung").was).toContain("2 von 4 Schichten nicht bestätigt"); expect(F(l, "doppelt").folge).toContain("50,00");
  });
  it("nicht gelesene Entscheidungen : kein « nichts entschieden », sondern der Satz", () => {
    const n = wirtschaftLage({ ...basis, entscheidungenGelesen: false }); expect(F(n, "entscheidung")).toBeUndefined(); expect(n.luecke).toContain("nicht gelesen");
  });
  it("leer : ein Satz, keine 0 €", () => { const n = wirtschaftLage({ zeitraum: "2027" }); expect(n.satz).toBe("2027: keine Baustelle mit Schichten oder Kosten."); expect(n.faelle).toEqual([]); });
  it("ein Knopf nur zu einer Seite, die das Profil öffnen darf ; sonst wer dran ist", () => {
    const h = (drole) => renderToStaticMarkup(<InfoLage lage={l} drole={drole} goto={() => {}} oeffnen={() => {}} />);
    expect(h("chefin")).toContain("Rechnung zuordnen"); expect(h("material")).not.toContain("Rechnung zuordnen"); expect(h("material")).toContain("dran: Statistik, Geschäftsführung"); expect(h("chefin")).toContain("1 weiterer Fall");
  });
});
