// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DIE TELEFONLEISTE UND DAS ANDERE PROFIL.
//  TRANCHÉ (Delegation des Inhabers vom 10.11) : die Glocke eines Profils
//  schließt auf dem Telefon nichts, was das Konto in einem ANDEREN Profil noch
//  ungelesen hat. Vorher : Konto mit zwei Profilen (oder Disposition UND
//  Mitarbeiter) — die Glocke des einen Profils kannte die Zeile des anderen
//  nicht, hielt sie für « zurückgezogen » und nahm sie aus der Leiste.
//  Was wirklich zurückgezogen ist (das Konto kennt die Zeile nicht mehr) und
//  was im eigenen Profil gelesen ist, geht wie bisher (A10).
// ============================================================
import { describe, it, expect } from "vitest";
import { veralteteTelefonTags } from "../telefonAufraeumen.js";
import { glockeZeilenSpeicher } from "../glockeZeilen.js";

const m = (id, o = {}) => ({ id, an: "dispo:lohn", typ: "nachricht", prioritaet: "wichtig", titel: id,
  created_at: "2026-11-10T10:00:00Z", gelesen_am: null, bestaetigt_am: null, ...o });
const zeile = (quelle, o = {}) => ({ id: "uuid-" + quelle, quelle_id: quelle, an: "dispo:verwaltung", typ: "nachricht",
  prioritaet: "wichtig", titel: quelle, created_at: "2026-11-10T10:00:00Z", gelesen_am: null, ...o });

describe("was das Konto kennt (glockeZeilen)", () => {
  it("fremdOffen : Zeile des Kontos, ungelesen, nicht zurückgezogen", async () => {
    const sp = glockeZeilenSpeicher();
    await sp.lesen("u1", { voll: async () => [zeile("v1"), zeile("v2", { gelesen_am: "2026-11-10T11:00:00Z" })], seit: async () => ({ zeilen: [] }) });
    expect(sp.fremdOffen("v1")).toBe(true);
    expect(sp.fremdOffen("v2"), "irgendwo gelesen : darf gehen").toBe(false);
    expect(sp.fremdOffen("gibt-es-nicht")).toBe(false);
    expect(glockeZeilenSpeicher().fremdOffen("v1"), "leerer Speicher (Magazin-Modus) : wie bisher").toBe(false);
  });
});

describe("die Regel der Leiste", () => {
  const kennt = (id) => ["v1"].includes(id);
  it("Profil Lohn offen : die ungelesene Glocke des Profils Verwaltung BLEIBT in der Leiste", () => {
    expect(veralteteTelefonTags(["josan-a", "josan-v1", "josan-weg"], [m("a")], kennt)).toEqual(["josan-weg"]);
  });
  it("im eigenen Profil gelesen : geht, auch wenn das Konto die Zeile kennt", () => {
    expect(veralteteTelefonTags(["josan-v1"], [m("v1", { gelesen_am: "x" })], kennt)).toEqual(["josan-v1"]);
  });
  it("die Sammelmeldung bleibt, solange im anderen Profil etwas offen ist", () => {
    expect(veralteteTelefonTags(["josan-sammel"], [m("a", { gelesen_am: "x" })], kennt, true)).toEqual([]);
    expect(veralteteTelefonTags(["josan-sammel"], [m("a", { gelesen_am: "x" })], kennt, false)).toEqual(["josan-sammel"]);
  });
  it("ohne Kontowissen (alte Form, zwei Argumente) : genau wie A10", () => {
    expect(veralteteTelefonTags(["josan-a", "josan-b", "josan-c"], [m("a"), m("b", { gelesen_am: "x" })])).toEqual(["josan-b", "josan-c"]);
  });
});
