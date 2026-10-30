// ============================================================
//  COCKPIT-TEST K4 · KAPITEL 17 « Unterkünfte, Belegung und Verträge »
//  (Koordinator #43 6524718187, Phase A — lokal, reine Funktionen).
//  Jeder Punkt K17.n der Beschreibung hat hier seine Bank (grün = Wache).
//  Katalog : docs/COCKPIT-TEST/K4-K17-KATALOG.md
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import {
  UNTERKUNFT_TYPEN, VERTRAG_ZYKLEN, unterkunftFehler, belegungAm, kapazitaetsBilanz, kapazitaetGesamt,
  maBedarfStufe, bedarfJeBaustelle, vertragFehler, kuendigungsDeadline, zahlungStatus, zahlungsStand,
  vertragsHinweis, verschwendung, kuendigungsEmpfehlung, sollIstLeerstand, auslastungsScore,
  unterkunftZusammenlegung, monatsKostenAm, maUnterkunftAm, aufteilungJeBaustelle, unterkunftImpakt,
} from "../../modules/unterkunft/logic.js";
import { bedarfDossierVomPlan } from "../../modules/unterkunft/planBedarf.js";
import { zuordnungAusEntscheidung } from "../../modules/unterkunft/entscheidung.js";
import { startpunktVon } from "../../modules/fahrgemeinschaft/logic.js";
import { planFahrten } from "../../modules/kraftstoff/verbrauchSchaetzung.js";
import { unterkunftBelegungenAufloesen, kostenAusUnterkunft } from "../../modules/statistik/sammler.js";
import { SCHREIB_BEREICHE } from "../../lib/roles.js";

const HEUTE = "2026-10-15";
const haus = (extra = {}) => ({ id: "u1", name: "Haus A", typ: "Wohnung", adresse: "Hauptstr 1, 80331 München",
  plaetze: 4, baustelle: "Bf M", belegungen: [
    { maId: "m1", name: "Mitarbeiter Eins", von: "2026-10-01", bis: "2026-10-20" },
    { maId: "m2", name: "Mitarbeiter Zwei", von: "2026-10-16", bis: "2026-10-31" }], ...extra });
const VERTRAG = { id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2026-12-31", betrag: 1000, nebenkosten: 200,
  zyklus: "monatlich", kuendigungsfristTage: 30, status: "Aktiv" };

describe("K17 · Häuser und Plätze", () => {
  it("K17.1 Bezeichnung, Art, Adresse, Kapazität, Kosten und Baustellenbezug werden geführt", () => {
    expect(UNTERKUNFT_TYPEN).toEqual(["Wohnung", "Haus", "Pension", "Hotel"]);
    expect(unterkunftFehler({ name: "" })).toBe("Name ist Pflicht");
    expect(unterkunftFehler({ name: "X", plaetze: "0" })).toBe("Plätze: positive Zahl");
    expect(unterkunftFehler({ name: "X", kostenMonat: "-1" })).toBe("Kosten dürfen nicht negativ sein");
    expect(unterkunftFehler(haus())).toBeNull();
    const form = fs.readFileSync(new URL("../../modules/unterkunft/components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    for (const f of ["name", "typ", "adresse", "plaetze", "baustelle"]) expect(form).toMatch(new RegExp(`\\b${f}\\b`));
  });

  it("K17.2 Personen erhalten eine Belegung für einen Zeitraum", () => {
    expect(belegungAm(haus(), "2026-10-15").map((b) => b.maId)).toEqual(["m1"]);
    expect(belegungAm(haus(), "2026-10-18").map((b) => b.maId)).toEqual(["m1", "m2"]);
    expect(belegungAm(haus(), "2026-11-01")).toEqual([]);
  });

  it("K17.3 tagesbezogene Sicht auf freie und belegte Plätze", () => {
    expect(kapazitaetsBilanz(haus(), [], "2026-10-15")).toMatchObject({ kapazitaet: 4, tatsaechlich: 1, frei: 3 });
    expect(kapazitaetsBilanz(haus(), [], "2026-10-18")).toMatchObject({ tatsaechlich: 2, frei: 2 });
    expect(kapazitaetGesamt([haus()], [], "2026-10-18")).toMatchObject({ kapazitaet: 4, frei: 2 });
  });
});

describe("K17 · Bedarf aus dem Einsatz", () => {
  it("K17.4 Plan und Startangaben liefern Hinweise auf Bedarf (fern → Bedarf, ohne Adresse → prüfen)", () => {
    expect(maBedarfStufe("Weg 2, 10115 Berlin", "Gleis 1, 80331 München")).toBe("bedarf");
    expect(maBedarfStufe("Weg 2, 80331 München", "Gleis 1, 80331 München")).toBe("kein");
    expect(maBedarfStufe("", "Gleis 1, 80331 München")).toBe("pruefen");
    const b = bedarfJeBaustelle({ baustelle: "Bf M", von: "2026-10-19", bis: "2026-10-23", baustellenAdr: "Gleis 1, 80331 München",
      eintraege: [{ name: "Mitarbeiter Eins", start: "Weg 2, 10115 Berlin" }, { name: "Mitarbeiter Drei", start: "Weg 9, 80331 München" }] });
    expect(b).toMatchObject({ geplant: 2, fehlt: 1 });
    expect(b.mitBedarf.map((p) => p.name)).toEqual(["Mitarbeiter Eins"]);
  });

  it("K17.5 eine ferne Schicht erzeugt einen zu prüfenden Bedarf und bucht kein Zimmer", () => {
    const d = bedarfDossierVomPlan({ maId: "m1", name: "Mitarbeiter Eins", baustelle: "Bf M", tag: "2026-10-19", tage: ["2026-10-20"] });
    expect(d).toMatchObject({ wahl: "unterkunft", schritt: "bedarf_bestaetigt", von: "2026-10-19", bis: "2026-10-20" });
    expect(d.unterkunftId).toBeUndefined();
    expect(zuordnungAusEntscheidung(d)).toBeNull();   // ohne gewählte Unterkunft keine Belegung
  });

  it("K17.6 berechtigte Bearbeiter entscheiden (Schreibbereich „unterkunft“, Tor am Speicher)", () => {
    expect(SCHREIB_BEREICHE.unterkunft).toBeTruthy();
    const repo = fs.readFileSync(new URL("../../modules/unterkunft/repository.js", import.meta.url), "utf8");
    expect((repo.match(/wache: torWache\("unterkunft"\)/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(zuordnungAusEntscheidung({ wahl: "unterkunft", unterkunftId: "u1", von: "2026-10-19", bis: "2026-10-20", baustelle: "Bf M" }))
      .toMatchObject({ unterkunftId: "u1", geplant: 1, quelle: "einsatzplanung" });
  });
});

describe("K17 · Verträge und Zahlungen", () => {
  it("K17.7 Vertragsdauer und Kündigungskontext", () => {
    expect(vertragFehler({ von: "", betrag: 1 })).toBe("Vertragsbeginn ist Pflicht");
    expect(vertragFehler({ von: "2026-05-01", bis: "2026-04-01", betrag: 1 })).toBe("Vertragsende liegt vor dem Beginn");
    expect(kuendigungsDeadline(VERTRAG)).toBe("2026-12-01");
  });

  // FRAGE: Der Zyklus wird geführt und angezeigt (UnterkunftVertraege.jsx:293), aber keine Rechnung liest
  // ihn — der Betrag gilt immer als « Miete €/Monat » (Formular :396). Diese Bank hält den heutigen Stand fest.
  it("K17.8 Abrechnungszyklus: geführt, aber für die Kosten immer als Monatsbetrag gelesen (FRAGE)", () => {
    expect(VERTRAG_ZYKLEN).toEqual(["monatlich", "woechentlich", "pauschal", "pro_person", "pro_nacht"]);
    const proNacht = { ...VERTRAG, betrag: 40, nebenkosten: 0, zyklus: "pro_nacht" };
    expect(monatsKostenAm(haus(), [proNacht], HEUTE)).toBe(40);
  });

  it("K17.9 Fälligkeit und offene Mieten werden mit den Zahlungen verfolgt", () => {
    expect(zahlungStatus({ betragSoll: 1200, betragIst: 0, faelligAm: "2026-10-03" }, HEUTE)).toBe("Überfällig");
    expect(zahlungStatus({ betragSoll: 1200, betragIst: 600, faelligAm: "2026-10-03" }, HEUTE)).toBe("Teilbezahlt");
    expect(zahlungStatus({ betragSoll: 1200, betragIst: 1200, faelligAm: "2026-10-03" }, HEUTE)).toBe("Bezahlt");
    const st = zahlungsStand(haus(), "2026-10", [{ unterkunftId: "u1", monat: "2026-10", betragIst: 600 }], [VERTRAG]);
    expect(st.summeOffen).toBeGreaterThan(0);
    expect(st.zeilen.find((z) => z.monat === "2026-10")).toMatchObject({ soll: 1200, ist: 600, status: "teilweise" });
  });

  it("K17.10 anstehende Vertragsenden werden angezeigt", () => {
    const h = haus({ vertragsEnde: "2026-11-30" });
    expect(vertragsHinweis(h, null, HEUTE)).toMatchObject({ ende: "2026-11-30", art: "endet_bald" });
    expect(vertragsHinweis(haus({ vertragsEnde: "2026-10-01" }), null, HEUTE)).toMatchObject({ art: "abgelaufen" });
  });

  it("K17.11 erkennen, ob eine Unterkunft über das Ende des Bedarfs hinaus weiterläuft", () => {
    const z = [{ unterkunftId: "u1", baustelle: "Bf M", von: "2026-10-01", bis: "2026-10-31", geplant: 2 }];
    const e = kuendigungsEmpfehlung(haus(), z, [VERTRAG], { datum: HEUTE });
    expect(e).toMatchObject({ bedarfsEnde: "2026-10-31", vertragsEnde: "2026-12-31", deadline: "2026-12-01" });
    expect(e.unnoetigKosten).toBeGreaterThan(0);
  });
});

describe("K17 · Leerstand und Optimierung", () => {
  it("K17.12 Kapazität, Auslastung, Mietbelastung und bezahlter Leerstand", () => {
    expect(auslastungsScore(haus(), [], HEUTE)).toMatchObject({ stufe: "unterbelegt", quote: 0.25 });
    expect(sollIstLeerstand({ soll: 1200, kapazitaet: 4, tatsaechlich: 1 })).toMatchObject({ leerstand: 75, leerstandKosten: 900 });
    const leer = { ...haus(), id: "u2", name: "Haus Leer", belegungen: [] };
    expect(unterkunftImpakt([leer], HEUTE, null, [{ ...VERTRAG, unterkunftId: "u2" }])).toMatchObject({ leerKosten: 1200 });
  });

  it("K17.13 Vorschläge: Unterbelegung und nicht mehr benötigte Unterkunft", () => {
    const f = verschwendung([haus({ baustelle: "Bf Alt" })], { datum: HEUTE, vertraege: [VERTRAG], baustellenAktiv: ["Bf M"] });
    expect(f.map((x) => x.typ).sort()).toEqual(["unnoetig", "unterbelegt"]);
  });

  it("K17.14 Vorschlag Zusammenlegung (zwei halbleere Häuser in der Nähe)", () => {
    const a = { ...haus(), id: "a", name: "Haus A", adresse: "Str 1, 80331 München", belegungen: [{ maId: "m1", name: "M1", von: "2026-10-01", bis: "2026-10-31" }] };
    const b = { ...haus(), id: "b", name: "Haus B", adresse: "Str 2, 80331 München", belegungen: [{ maId: "m2", name: "M2", von: "2026-10-01", bis: "2026-10-31" }] };
    const v = [{ ...VERTRAG, unterkunftId: "a" }, { ...VERTRAG, unterkunftId: "b" }];
    const z = unterkunftZusammenlegung([a, b], [], { datum: HEUTE, vertraege: v, monat: "2026-10" });
    expect(z.length).toBeGreaterThan(0);
    expect(z[0]).toMatchObject({ koepfe: 2, ersparnisMonat: 1200 });
  });

  it("K17.15 Auswahl, Änderung, Kündigung bleiben eine Entscheidung (Vorschläge schreiben nichts)", () => {
    const u = haus(); const vor = JSON.stringify(u);
    verschwendung([u], { datum: HEUTE, vertraege: [VERTRAG] });
    kuendigungsEmpfehlung(u, [{ unterkunftId: "u1", von: "2026-10-01", bis: "2026-10-31", geplant: 1 }], [VERTRAG], { datum: HEUTE });
    expect(JSON.stringify(u)).toBe(vor);
    const logic = fs.readFileSync(new URL("../../modules/unterkunft/logic.js", import.meta.url), "utf8");
    expect(logic).not.toMatch(/from "\.\/repository\.js"/);
  });
});

describe("K17 · Wirkung auf Fahrten und Kosten", () => {
  it("K17.16 die aktive Unterkunft wird Startpunkt der Fahrgemeinschaft", () => {
    const ma = { id: "m1", name: "Mitarbeiter Eins", start: "Weg 2, 10115 Berlin" };
    expect(startpunktVon({ ma, datum: "2026-10-15", unterkuenfte: [haus()] })).toMatchObject({ quelle: "unterkunft", unterkunftId: "u1" });
    expect(startpunktVon({ ma, datum: "2026-11-05", unterkuenfte: [haus()] })).toMatchObject({ quelle: "wohnort" });
    expect(maUnterkunftAm([haus()], "m1", "2026-10-15").unterkunft.id).toBe("u1");
  });

  it("K17.17 … und der Kraftstoffbetrachtung (Fahrt vom Bett statt vom Wohnort)", () => {
    const week = { tag: "12.10-18.10.26", monday: "2026-10-12", blocks: [{ titles: ["Bf M", "", "", "", "", "", ""], addr: "Gleis 1, 80331 München",
      days: Array.from({ length: 7 }, (_, d) => (d === 3 ? { uhrzeit: "07:00-15:00", status: "" } : {})),
      pers: [{ name: "Mitarbeiter Eins", maId: "m1", auto: true, perDay: Array.from({ length: 7 }, (_, d) => (d === 3 ? { gemeldet: "Mitarbeiter Eins", maId: "m1", auto: "x" } : null)) }], mat: [] }] };
    const f = planFahrten({ week, mitarbeiter: [{ id: "m1", name: "Mitarbeiter Eins", start: "Weg 2, 10115 Berlin" }], unterkuenfte: [haus()] });
    expect(f.length).toBe(1);
    expect(f[0]).toMatchObject({ vonQuelle: "unterkunft", von: "Hauptstr 1, 80331 München" });
    const src = fs.readFileSync(new URL("../../modules/kraftstoff/verbrauchSchaetzung.js", import.meta.url), "utf8");
    expect(src).toMatch(/von: lit \|\| clean\(m && m\.start\), vonQuelle: lit \? "unterkunft" : "wohnort"/);
  });

  it("K17.18 Unterkunftskosten wirken auf die Wirtschaftlichkeit des Auftrags (je Baustelle)", () => {
    const z = [{ id: "z1", unterkunftId: "u1", baustelle: "Bf M", von: "2026-10-01", bis: "2026-10-31", geplant: 2 }];
    const t = aufteilungJeBaustelle({ unterkunft: haus(), zuordnungen: z, monat: "2026-10", vertraege: [VERTRAG] });
    expect(t.teile.map((x) => x.baustelle)).toEqual(["Bf M"]);
    const pos = kostenAusUnterkunft({ unterkuenfte: [haus()] }, { bisMonat: "2026-10", unterkunftZuordnungen: z, unterkunftVertraege: [VERTRAG] });
    expect(pos.some((p) => p.kategorie === "unterkunft" && p.baustelle === "Bf M" && p.betrag > 0)).toBe(true);
  });

  it("K17.19 ein geänderter Plan ändert Unterkunftsbedarf und Kostenverteilung", () => {
    const vor = bedarfJeBaustelle({ baustelle: "Bf M", von: "2026-10-19", bis: "2026-10-23", baustellenAdr: "80331 München", eintraege: [{ name: "A", start: "10115 Berlin" }] });
    const nach = bedarfJeBaustelle({ baustelle: "Bf M", von: "2026-10-19", bis: "2026-10-23", baustellenAdr: "80331 München", eintraege: [{ name: "A", start: "10115 Berlin" }, { name: "B", start: "20095 Hamburg" }] });
    expect([vor.fehlt, nach.fehlt]).toEqual([1, 2]);
    const pos = [{ id: "p", betrag: 300, bezeichnung: "Belegung", belegung: { maId: "m1", name: "M1", von: "2026-10-01", bis: "2026-10-31" } }];
    const ein = (bs) => ({ maId: "m1", name: "M1", baustelle: bs, date: "2026-10-05" });
    expect(unterkunftBelegungenAufloesen(pos, [ein("Bf M")]).map((p) => p.baustelle)).toEqual(["Bf M"]);
    const geteilt = unterkunftBelegungenAufloesen(pos, [ein("Bf M"), { ...ein("Bf N"), date: "2026-10-06" }]);
    expect(geteilt.map((p) => [p.baustelle, p.betrag])).toEqual([["Bf M", 150], ["Bf N", 150]]);
  });
});
