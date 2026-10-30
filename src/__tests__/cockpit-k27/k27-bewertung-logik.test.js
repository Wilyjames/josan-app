// ============================================================
//  COCKPIT-TEST K4 · Kapitel 27 „Interne Bewertung und Stellungnahmen“ — Client-Seite.
//  Reine Logik (notation/logic.js) und die Schreibtüren des Repositorys im
//  Demo-Speicher (MEM). Katalog: docs/COCKPIT-TEST/K4-K27-KATALOG.md.
//  Grün = Wache ; `it.fails` = gefundener Befund (ROT).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import {
  NOTE_START, noteSumme, zuverlaessigkeitWert, notationFuerMa, noteStufe100,
  AUTO_QUELLEN, VORSCHLAG_QUELLEN, deltaFuer, regelnFehler, objektivAktionen,
  vorschlagEntscheidungFehler, schuldEntscheidungFehler, schuldStand,
  darfNoteKorrigieren, bewertungKorrekturFehler,
} from "../../modules/notation/logic.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { noteStufe } from "../../lib/woche.js";
import fs from "node:fs";

const MA = "K27-MA-1";
const MA2 = "K27-MA-2";
const ereignisse = async () => (await notationRepository.uebersicht()).bewertungEreignisse;
const vonMa = async (id = MA) => (await ereignisse()).filter((e) => e.mitarbeiterId === id);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K27 · Ereignisse und Bewertungsregeln", () => {
  it("K27.1 · die Zuverlässigkeitsnote liegt auf 0–100 und wird aus einzelnen Ereignissen berechnet", () => {
    expect(NOTE_START).toBe(100);
    expect(zuverlaessigkeitWert([{ delta: -5 }, { delta: -3 }])).toBe(92);
    expect(noteSumme([{ delta: -80 }, { delta: -80 }])).toBe(0);     // nie unter 0
    expect(noteSumme([{ delta: +7 }])).toBe(100);                   // nie über 100
    const n = notationFuerMa([{ mitarbeiterId: MA, quelle: "ln_verspaetung", delta: -3 },
      { mitarbeiterId: MA, quelle: "puenktlichkeit", delta: 1 }, { mitarbeiterId: MA2, quelle: "manuell", delta: -9 }], MA);
    expect(n.gesamt).toBe(98);
    expect(n.posten).toEqual({ ln_verspaetung: -3, puenktlichkeit: 1 });   // jede Ursache einzeln
  });

  it("K27.2 · daneben besteht eine manuelle Sternebewertung (0–5), getrennt von der 0–100-Note", () => {
    expect(noteStufe(4.5)).toBe("gut");     // Sterne 0–5 (Stammdaten)
    expect(noteStufe(2)).toBe("schwach");
    expect(noteStufe100(4.5)).toBe("schwach");  // dieselbe Zahl auf der 0–100-Skala ist etwas anderes
    expect(noteStufe100(85)).toBe("gut");
  });

  it("K27.3 · Bestätigungsquote, LN verspätet, Tankbeleg fehlt, Dokument verspätet sind Regelquellen und abschaltbar", () => {
    expect(AUTO_QUELLEN).toEqual(["bestaetigungs_quote", "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung"]);
    expect(objektivAktionen(null).map((a) => a.quelle)).toEqual(["ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung"]);
    const aus = { aktiv: { ln_verspaetung: false } };
    expect(objektivAktionen(aus).map((a) => a.quelle)).not.toContain("ln_verspaetung");
    expect(deltaFuer("ln_verspaetung", aus)).toBe(0);
  });

  it("K27.3b · Ist-Stand (FRAGE F1) : diese drei Quellen werden nur per Knopf gebucht, nicht automatisch erkannt", () => {
    // Die einzige automatische Buchung im Code ist der Schichtausfall (K27.4) ; LN/Tankbeleg/Dokument
    // laufen über `objektivAktionen` (Knopf in der Noten-Übersicht). Es gibt keinen Erkenner, der sie bucht.
    const lies = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return ""; } };
    const quellen = lies("src/modules/notation/repository.js");
    const aufrufer = ["src/modules/durchfuehrung/repository.js", "src/modules/kraftstoff/repository.js",
      "src/modules/ln/repository.js", "src/modules/verwaltung/repository.js"].map(lies).join("\n");
    expect(quellen).toContain("async bewertungEinmalig(");
    expect(aufrufer).not.toMatch(/quelle:\s*"(ln_verspaetung|tankbeleg_fehlt|dokument_verspaetung)"/);
  });

  it("K27.4 · Quellen und Gewichtung sind einstellbar ; ein unstimmiger Maßstab wird abgewiesen", async () => {
    const r = await notationRepository.regelnSpeichern({ deltas: { ln_verspaetung: -7 } });
    expect(deltaFuer("ln_verspaetung", r)).toBe(-7);
    expect(regelnFehler({ deltas: { tankbeleg_fehlt: 4 } })).toMatch(/0 oder negativ/);
    await expect(notationRepository.regelnSpeichern({ stufen: { gut: 50, mittel: 70 } })).rejects.toThrow(/über „mittel“/);
  });

  it.fails("K27.4 · ROT : der Schichtausfall bucht −5 fest — nicht einstellbar, nicht abschaltbar, als „manuell“", async () => {
    // Alle Quellen aus : nach der Beschreibung darf dann nichts mehr automatisch zählen.
    await notationRepository.regelnSpeichern({ aktiv: Object.fromEntries(
      ["stellungnahme", "ln_ablehnung", "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
        "puenktlichkeit", "bestaetigungs_quote"].map((q) => [q, false])) });
    await durchfuehrungRepository.setzen({ tag: "26.10-01.11.26", name: "Probe Person", maId: MA,
      schichtKey: "b0:t1:p0", status: "nicht_durchgefuehrt", grundId: "storniert", akteur: "EL",
      baustelle: "Probe Gleis", datumLabel: "Mo 26.10.26", schichtDatum: "2026-10-26" });
    expect(await vonMa()).toEqual([]);
  });

  it("K27.4b · Ist-Stand (FRAGE F2) : „Krank gemeldet“, „storniert“, „ersetzt“ kosten je −5 — auch mit allen Quellen aus", async () => {
    await notationRepository.regelnSpeichern({ aktiv: Object.fromEntries(
      ["stellungnahme", "ln_ablehnung", "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
        "puenktlichkeit", "bestaetigungs_quote"].map((q) => [q, false])) });
    for (const [i, grundId] of ["krank", "storniert", "ersetzt"].entries())
      await durchfuehrungRepository.setzen({ tag: "26.10-01.11.26", name: "Probe Person", maId: MA,
        schichtKey: `b0:t${i}:p0`, status: "nicht_durchgefuehrt", grundId, akteur: "EL",
        baustelle: "Probe Gleis", datumLabel: "Mo 26.10.26", schichtDatum: "2026-10-26" });
    const e = await vonMa();
    expect(e.map((x) => [x.quelle, x.delta])).toEqual([["manuell", -5], ["manuell", -5], ["manuell", -5]]);
  });
});

describe("K27 · Historische Wirkung", () => {
  it("K27.5 · ein gespeichertes Ereignis behält seine Wirkung, wenn der Maßstab später geändert wird", async () => {
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: MA, quelle: "ln_verspaetung", delta: deltaFuer("ln_verspaetung", null) });
    await notationRepository.regelnSpeichern({ deltas: { ln_verspaetung: -20 } });
    const e = await vonMa();
    expect(e.map((x) => x.delta)).toEqual([-3]);
    expect(notationFuerMa(e, MA).gesamt).toBe(97);
  });

  it("K27.6 · Korrektur hat ein eigenes Recht (sonder.note_korrigieren) und verlangt eine Begründung", async () => {
    expect(darfNoteKorrigieren("einsatzleiter")).toBe(true);
    expect(darfNoteKorrigieren("material")).toBe(false);
    const b = await notationRepository.bewertungHinzufuegen({ mitarbeiterId: MA, quelle: "manuell", delta: -5 });
    expect(bewertungKorrekturFehler({ bewertung: b, drole: "material", grund: "x" })).toMatch(/Berechtigung/);
    expect(bewertungKorrekturFehler({ bewertung: b, drole: "teamleiter", grund: " " })).toMatch(/Begründung/);
    await expect(notationRepository.bewertungLoeschen({ bewertungId: b.id, grund: "", drole: "teamleiter" })).rejects.toThrow(/Begründung/);
    await notationRepository.bewertungLoeschen({ bewertungId: b.id, grund: "doppelt erfasst", drole: "teamleiter" });
    expect(await vonMa()).toEqual([]);
  });
});

describe("K27 · Pünktlichkeit als Vorschlag", () => {
  it("K27.7 · der Check-in erzeugt zunächst einen Vorschlag ; erst die Entscheidung übernimmt ihn", async () => {
    expect(VORSCHLAG_QUELLEN).toEqual(["puenktlichkeit"]);
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: MA, minutenVerspaetung: 20, refId: "ci-1" });
    expect(v.status).toBe("vorgeschlagen");
    expect(v.delta).toBe(-5);
    expect(await vonMa()).toEqual([]);                     // die Note bewegt sich nicht
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen", begruendung: "keine Meldung", wer: "EL" });
    expect((await vonMa()).map((e) => [e.quelle, e.delta])).toEqual([["puenktlichkeit", -5]]);
  });

  it("K27.8 · eine belastende Entscheidung verlangt eine Begründung, die Ablehnung nicht", async () => {
    expect(vorschlagEntscheidungFehler({ entscheidung: "angenommen", begruendung: "" })).toMatch(/Begründung/);
    expect(vorschlagEntscheidungFehler({ entscheidung: "abgelehnt" })).toBeNull();
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: MA, minutenVerspaetung: 30, refId: "ci-2" });
    await expect(notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen", begruendung: "  " })).rejects.toThrow(/Begründung/);
    expect(await vonMa()).toEqual([]);
  });

  it("K27.9 · die Anwesenheitsmeldung allein führt zu keiner Bewertungsentscheidung (auch nicht beim Wiederholen)", async () => {
    await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: MA, minutenVerspaetung: 0, refId: "ci-3" });
    await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: MA, minutenVerspaetung: 0, refId: "ci-3" });
    const u = await notationRepository.uebersicht();
    expect(u.notenVorschlaege.filter((v) => v.refId === "ci-3").map((v) => v.status)).toEqual(["vorgeschlagen"]);
    expect(u.bewertungEreignisse).toEqual([]);
  });
});

describe("K27 · Stellungnahme vor Verschuldensentscheidung", () => {
  const anlegen = () => notationRepository.stellungnahmeSpeichern({ baustelle: "Probe Gleis", betreff: "Absicherung fehlte",
    text: "Bericht der Einsatzleitung", verursacher: [MA, MA2], erstelltVon: "einsatzleiter" });

  it("K27.10 · die Nennung ist kein Verschulden : die Note bewegt sich nicht, die Schuldfrage ist offen", async () => {
    const s = await anlegen();
    expect(await ereignisse()).toEqual([]);
    expect(schuldStand(s, MA, []).status).toBe("offen");
  });

  it("K27.11/12 · die Person gibt ihre Darstellung selbst ab ; die Antwort bleibt in ihrer Sprache", async () => {
    const s = await anlegen();
    await notationRepository.stellungnahmeAntworten({ id: s.id, mitarbeiterId: MA, text: "Am fost acolo la timp.", sprache: "ro", wer: MA });
    const roh = await sGet(NOTATION_KEY, null);
    const a = roh.stellungnahmen.find((x) => x.id === s.id).antworten[MA];
    expect(a.text).toBe("Am fost acolo la timp.");
    expect(a.sprache).toBe("ro");
    await expect(notationRepository.stellungnahmeAntworten({ id: s.id, mitarbeiterId: "fremd", text: "x" }))
      .rejects.toThrow(/nicht genannt/);
    expect(await ereignisse()).toEqual([]);                 // antworten ändert die Note nicht
  });

  it("K27.13 · eine zuständige Person entscheidet begründet ; die Entscheidung ist zurücknehmbar", async () => {
    const s = await anlegen();
    expect(schuldEntscheidungFehler({ entscheidung: "verschuldet", begruendung: "" })).toMatch(/Begründung/);
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: MA, entscheidung: "verschuldet",
      begruendung: "Absicherung nicht aufgebaut", entschiedenVon: "EL" });
    expect((await vonMa()).map((e) => e.delta)).toEqual([-5]);
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: MA, entscheidung: "kein_verschulden",
      begruendung: "Material kam zu spät", entschiedenVon: "TL" });
    expect(await vonMa()).toEqual([]);
  });
});

describe("K27 · Persönlicher Zugang (Client-Tür)", () => {
  it("K27.14/15 · meineStellungnahmen gibt nur Betreff, Baustelle, Datum, Status und die eigene Antwort — keine Note", async () => {
    await sSet(NOTATION_KEY, {
      bewertungEreignisse: [{ id: "e1", mitarbeiterId: MA, delta: -5, quelle: "stellungnahme" }],
      stellungnahmen: [{ id: "s1", betreff: "B", baustelle: "Probe Gleis", text: "intern", createdAt: "2026-10-01",
        status: "offen", verursacher: [MA, MA2], schuldfrage: { [MA]: { status: "verschuldet", begruendung: "intern" } },
        antworten: { [MA2]: { text: "fremd" } } }],
      notenVorschlaege: [], regeln: null,
    });
    const m = await notationRepository.meineStellungnahmen(MA);
    expect(m).toEqual([{ id: "s1", betreff: "B", baustelle: "Probe Gleis", angefragtAm: "2026-10-01",
      status: "offen", beantwortet: false, antwort: null }]);
  });
});
