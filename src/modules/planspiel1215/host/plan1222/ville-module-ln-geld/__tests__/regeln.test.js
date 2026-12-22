import { describe, it, expect } from "vitest";
import { ablaufBefund, kettenBefund, anschlagBefund, abschlussBefund, lohnBefund } from "../regeln.js";

const heute = "2026-12-22";
const kette = (id, lage, o = {}) => ({ kette: { id, kontext: { folge: { modell: { name: "Neue Baustelle (erfunden)" }, schritte: lage.map((l) => ({ nr: l.nr, titel: `Schritt ${l.nr}`, funktion_id: l.fn || "einsatzleitung", frist_werktage: l.frist === undefined ? 2 : l.frist })) } }, ...o }, lage: lage.map(({ fn, frist, ...l }) => ({ titel: `Schritt ${l.nr}`, funktion_id: fn || "einsatzleitung", ...l })) });   // eslint-disable-line no-unused-vars
const fp = { einsatzleitung: "einsatzleiter", qm: "qm" };

describe("Abläufe gegen ihr Modell", () => {
  it("nicht gelesen ist nie null laufende Abläufe", () => { const b = ablaufBefund({ heute }); expect(b.titel).toBe("Abläufe nicht gelesen"); expect(b.zahlen).toBeUndefined(); });
  it("Verzug, Sprung, Engpass, voraussichtliches Ende", () => {
    const d = { ketten: [
      kette("a", [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen", aufgabe: { deadline: "2026-12-18" } }, { nr: 3, stand: "wartet" }]),
      kette("b", [{ nr: 1, stand: "storniert" }, { nr: 2, stand: "offen", fn: "qm", aufgabe: { deadline: "2026-12-23" } }]),
      kette("c", [{ nr: 1, stand: "erledigt" }]),
    ] };
    const b = ablaufBefund({ dossiers: d, funktionProfil: fp, heute });
    expect(b.zahlen.map((z) => z.n)).toEqual([2, 1, 1, "–"]);   // Besetzung non lue : un tiret, jamais 0
    expect(b.zeilen[0]).toMatchObject({ key: "a", tag: "2/3", klein: "in Verzug", ton: "rot" });
    expect(b.zeilen[0].grund).toBe("Schritt 2 seit 4 Tagen in Verzug (Frist 18.12.)");
    expect(b.zeilen[1].grund).toBe("1 Schritt übersprungen: 1");
    expect(b.titel).toMatch(/^1 Ablauf in Verzug — am meisten hängt bei /);
    expect(b.zeilen[0].warum.join(" ")).toMatch(/Voraussichtlich fertig am \d\d\.\d\d\.\d{4}/);
  });
  it("ein Schritt ohne Frist im Modell: kein erfundenes Datum", () => {
    const b = ablaufBefund({ dossiers: { ketten: [kette("a", [{ nr: 1, stand: "offen", frist: null, aufgabe: {} }])] }, funktionProfil: fp, heute });
    expect(b.zeilen[0].warum.join(" ")).toMatch(/nicht berechenbar/);
  });
  it("niemand da: Vertretung wird vorgeschlagen, nur am Stichtag", () => {
    const d = { ketten: [kette("a", [{ nr: 1, stand: "offen", aufgabe: { deadline: "2026-12-24" } }])] };
    const v = (stichtag) => ({ stichtag, funktionen: [{ id: "einsatzleitung", ohne_traeger: [heute] }] });
    expect(ablaufBefund({ dossiers: d, verlauf: v(heute), funktionProfil: fp, heute }).zeilen[0].grund).toMatch(/heute niemand da/);
    expect(ablaufBefund({ dossiers: d, verlauf: v("2026-12-21"), funktionProfil: fp, heute }).zahlen[3].n).toBe("–");
  });
});

describe("Ketten, Anschläge", () => {
  const definitionen = { x: { label: "Ersatz (erfunden)", schritte: [{ code: "a" }, { code: "b" }] } };
  it("wo eine Kette steht und warum", () => {
    expect(kettenBefund({}).titel).toBe("Ketten nicht gelesen");
    const b = kettenBefund({ definitionen, wort: (s) => s.code.toUpperCase(), ketten: [{ id: 1, kette: "x", schritte: [{ code: "a", stand: "erledigt" }, { code: "b", stand: "blockiert" }] }, { id: 2, kette: "x", schritte: [{ code: "a", stand: "zu_genehmigen" }] }, { id: 3, kette: "funktion_folge", schritte: [] }] });
    expect(b.zahlen.map((z) => z.n)).toEqual([2, 1, 1, 0]);
    expect(b.zeilen[0].grund).toBe("„B“ ist blockiert: eine Vorbedingung fehlt");
  });
  it("nicht gelesene Anschläge an der nächsten Schicht", () => {
    const b = anschlagBefund({ offen: [{ id: "1", name: "Alba", anzahl: 1 }, { id: "2", name: "Bruno", anzahl: 2 }], schichten: [{ name: "Alba", tag: "Mi 23.12.", baustelle: "Musterstadt", rot: true }], aktiv: 2 });
    expect(b.titel).toBe("1 Schicht in Gefahr: Anschlag nicht gelesen");
    expect(b.zeilen.map((z) => z.ton)).toEqual(["rot", "info"]);
    expect(anschlagBefund({ offen: [], schichten: null, aktiv: 1 }).zahlen[2].n).toBe("–");
  });
});

describe("Abschluss und Lohn: nur der Fortschritt", () => {
  const p = (o) => Object.entries(o).map(([id, offen]) => ({ id, offen }));
  it("Datum: der späteste erwartete Rücklauf", () => {
    const b = abschlussBefund({ monat: "2026-11", punkte: p({ bestaetigt: 0, ist: 2, ln: 1 }), stand: "offen", frei: "2026-12-01", heute, lnBis: "2026-12-29" });
    expect(b.vorhersage).toBe("2026-12-29"); expect(b.zahlen[0].n).toBe(3); expect(b.sub).toMatch(/29\.12\.2026/);
  });
  it("nicht gelesen oder ohne Rücklauf: kein Datum", () => {
    expect(abschlussBefund({ monat: "2026-11", punkte: p({ ist: null }), heute }).vorhersage).toBe(null);
    expect(abschlussBefund({ monat: "2026-11", punkte: p({ ln: 1 }), heute }).vorhersage).toBe(null);
    expect(abschlussBefund({ monat: "2026-11", punkte: null, heute }).titel).toBe("Abschluss nicht gelesen");
  });
  it("Lohn: Zahlen, kein Betrag, keine Person; nicht gelesen bleibt sichtbar", () => {
    const b = lohnBefund({ monat: "2026-11", istOffen: 3, auFehlt: null, unbestaetigt: 0 });
    expect(b.titel).toBe("Lohn 11.2026: 3 Punkte halten die Freigabe auf");
    expect(b.zahlen[2]).toMatchObject({ n: "–" }); expect(JSON.stringify(b)).not.toMatch(/€|brutto|netto/i);
  });
});
