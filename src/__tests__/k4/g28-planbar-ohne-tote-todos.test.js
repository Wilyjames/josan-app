// ============================================================
//  K4 · Lücke G28 (Audit 26 F2) — mitarbeiter_planbar_setzen schrieb tote
//  Aufgaben in public.todos (kein Schirm liest sie, nie geschlossen, eine je
//  Wechsel). Die Ausführung prüft die PGlite-Bank
//  src/__tests__/w2/kv-spiegel-verwaltung-dokumente-pglite.test.js ③ ; hier der
//  schnelle Riegel : die GÜLTIGE Definition (letzte Migration) schreibt nicht
//  mehr in public.todos, behält ihre Glocken, und keine Migration löscht oder
//  ändert bestehende todos-Zeilen. Und der Fall bleibt sichtbar, wo Aufgaben
//  angezeigt werden : der Client-Vorschlag dokAblauf geht an die Verwaltung.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { VORSCHLAG_ROLLE, autoTodos } from "../../modules/todo/logic.js";

const DIR = new URL("../../../supabase/migrations/", import.meta.url);
const dateien = fs.readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort();
const text = (f) => fs.readFileSync(new URL(f, DIR), "utf8");

/** Der Körper der LETZTEN Definition einer Funktion über alle Migrationen. */
function letzteDefinition(name) {
  let treffer = null;
  for (const f of dateien) {
    const s = text(f);
    const re = new RegExp(`create or replace function public\\.${name}\\([^)]*\\)[\\s\\S]*?\\$\\$;`, "gi");
    for (const m of s.matchAll(re)) treffer = { datei: f, koerper: m[0] };
  }
  return treffer;
}

describe("G28 · planbar → false legt keine tote Aufgabe an", () => {
  it("die gültige mitarbeiter_planbar_setzen schreibt nicht in public.todos", () => {
    const d = letzteDefinition("mitarbeiter_planbar_setzen");
    expect(d, "Definition gefunden").toBeTruthy();
    expect(d.koerper, d.datei).not.toMatch(/insert\s+into\s+public\.todos/i);
    // Die Glocken und das Journal bleiben.
    expect(d.koerper).toMatch(/benachrichtige_rolle\('einsatzleiter', 'dokument_planbar'/);
    expect(d.koerper).toMatch(/benachrichtige_rolle\('verwaltung', 'dokument_planbar'/);
    expect(d.koerper).toMatch(/mitarbeiter\.planbar_gesperrt/);
  });

  it("keine Daten werden umgeschrieben : die neue Migration löscht und ändert keine todos-Zeile", () => {
    const neu = text("20261109070100_audit_g28_planbar_ohne_tote_todos.sql");
    const sql = neu.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/(delete\s+from|update|truncate|drop\s+table)\s+(public\.)?todos/i);
  });

  it("der Fall bleibt sichtbar, wo Aufgaben angezeigt werden : Vorschlag für die Verwaltung", () => {
    expect(VORSCHLAG_ROLLE.dok).toBe("verwaltung");
    const v = autoTodos({ dokAblauf: [{ maName: "Max Muster", typ: "G 25", refId: "d1", tage: 0,
      ablauf: "2026-10-01", abgelaufen: true }] }, new Date("2026-10-30T09:00:00Z"));
    const d = v.find((x) => x.refTabelle === "ma_dokumente");
    expect(d).toMatchObject({ besitzerRolle: "verwaltung", prioritaet: "kritisch" });
    expect(d.titel).toMatch(/Dokument abgelaufen/);
  });
});
