// ============================================================
//  COCKPIT-TEST K4 · Kapitel 26 „Datenschutz und verlässliche Interpretation“ — Client-Seite.
//  „Automatik hat verschiedene Bedeutungen“ und die Tabelle „Anzeige → was daraus NICHT folgt“.
//  Reine Logik der Module, die das Kapitel nennt ; Aufgaben im Demo-Speicher (MEM).
//  Katalog: docs/COCKPIT-TEST/K4-K26-KATALOG.md. Grün = Wache.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { autoTodos, neueVorschlaege } from "../../modules/todo/logic.js";
import { todoRepository } from "../../modules/todo/repository.js";
import { KOORD_KEY } from "../../modules/koordination/repository.js";
import { antwortQuote, notationFuerMa, noteStufe100 } from "../../modules/notation/logic.js";
import { statusVon, statusMeta } from "../../modules/dateien/logic.js";
import { vollstaendigkeit, defizitUrteil } from "../../modules/statistik/wirtschaft.js";
import { nkStatus, nkAlleMassnahmenGemeldet } from "../../lib/audit/nichtkonformitaeten.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K26 · Automatik hat verschiedene Bedeutungen", () => {
  it("K26.8 · ein Hinweis entsteht automatisch ; verantwortet ist die Aufgabe erst nach Übernahme", async () => {
    const drafts = autoTodos({ lnOffen: [{ id: "ln-1", key: "w44|b0", baustelle: "Probe Gleis", datum: "2026-10-26" }] },
      new Date("2026-10-27T08:00:00Z"));
    expect(drafts).toHaveLength(1);
    expect(drafts[0]).not.toHaveProperty("id");            // ein Vorschlag, keine gespeicherte Aufgabe
    expect(drafts[0]).not.toHaveProperty("besitzerId");    // niemand trägt ihn
    expect(((await sGet(KOORD_KEY, null)) || {}).todos || []).toEqual([]);
    await todoRepository.vorschlagUebernehmen(drafts[0]);
    const todos = (await sGet(KOORD_KEY, null)).todos;
    expect(todos).toHaveLength(1);
    expect(todos[0].quelle).toBe("auto_vorschlag");
    expect(neueVorschlaege(drafts, todos)).toEqual([]);    // übernommen : kein zweites Mal
  });
});

describe("K26 · Was aus einer Anzeige NICHT automatisch folgt", () => {
  it("K26.10 · „nicht gemessen“ heißt weder null noch in Ordnung", () => {
    expect(antwortQuote({ gesamt: 0, ohneAntwort: 0 })).toBeNull();     // keine Schicht ≠ 0 %
    expect(notationFuerMa([], "ma-1").gesamt).toBeNull();              // keine Ereignisse ≠ Note 100
    expect(noteStufe100(null)).toBeNull();                              // keine Ampel, kein Grün
  });

  it("K26.11 · „Datei hochgeladen“ heißt nicht geprüft, akzeptiert oder versandt", () => {
    expect(statusVon({ id: "f1" }, {})).toBe("neu");
    expect(statusMeta(statusVon({ id: "f1" }, {})).label).toBe("Neu");
    expect(statusVon({ id: "f2", startStatus: "bearbeitet" }, {})).toBe("bearbeitet");   // nur ein akzeptierter LN kommt so an
  });

  it("K26.12 · „grüne Wirtschaftlichkeit“ heißt nicht, dass alle Kosten und Erlöse erfasst sind", () => {
    const v = vollstaendigkeit({ luecken: [{ art: "rechnung_fehlt", text: "Rechnung Subunternehmer" }] });
    const u = defizitUrteil({ ergebnis: 1200, vollstaendig: v });
    expect(u.urteil).toBe("kein_defizit");
    expect(u.vollstaendigkeit.stufe).toBe("unzureichend");   // die Lücke reist mit dem Ergebnis
    expect(vollstaendigkeit({ luecken: [{ art: "beleg_fehlt" }] }).stufe).toBe("teilweise");
    expect(vollstaendigkeit({ luecken: [] }).stufe).toBe("vollstaendig");
  });

  it("K26.13 · „Maßnahme gemeldet“ heißt nicht wirksam und nicht abgeschlossen", () => {
    const n = { bewertung: { x: 1 }, massnahmen: [{ id: "m1", gemeldetAm: "2026-10-20" }] };
    expect(nkAlleMassnahmenGemeldet(n)).toBe(true);
    expect(nkStatus(n)).toBe("korrektur_gemeldet");
    expect(nkStatus({ ...n, wirksamkeit: { wirksam: false, am: "2026-10-25" } })).toBe("wirksamkeit_fehlgeschlagen");
    expect(nkStatus({ ...n, abschluss: { am: "2026-10-28" } })).toBe("geschlossen");
  });
});
