// A3-PERSONAL (23.12.2026) — System-Health : die Lage aus den Prüfungen, jede Zeile vollständig. Erfundene Werte.
import { it, expect } from "vitest";
import fs from "node:fs";
import { systemLage } from "../systemLage.js";

const QUELLE = fs.readFileSync("src/lib/diagnose.js", "utf8");
const ALLE = [...new Set([...QUELLE.matchAll(/befund\("([a-z_]+)", "(?:fehler|warnung)"/g)].map((m) => m[1]))];
const b = (pruefung, schwere, betroffen) => ({ pruefung, schwere, text: "roh", betroffen, anzahl: betroffen.length });

it("jede Prüfung, die alarmieren kann, hat ihre Worte", () => {
  expect(ALLE.length).toBeGreaterThan(8);
  const probleme = ALLE.map((p) => b(p, "warnung", ["a", "b"])), l = systemLage({ befunde: probleme, probleme, nichtGeprueft: [] });
  for (const f of l.faelle) { expect(f.was, f.id).not.toBe("roh"); expect(f.liste.length).toBe(f.anzahl); for (const k of ["wen", "seit", "warum", "folge", "woher"]) expect(f[k], f.id).toBeTruthy(); }
});
it("Fehler vor Warnung, dann die größere Zahl ; nicht gelaufene Prüfungen gelten nicht als in Ordnung", () => {
  const probleme = [b("legacy", "warnung", ["a"]), b("schluessel", "warnung", ["a", "b"]), b("rollen", "fehler", ["a"])];
  const l = systemLage({ befunde: [...probleme, b("sync", "hinweis", [])], probleme, nichtGeprueft: ["Meldungen", "Kosten"] });
  expect(l.faelle.map((f) => f.id)).toEqual(["rollen", "schluessel", "legacy"]); expect(l.satz).toBe("1 von 4 Prüfungen ist in Ordnung, 2 weitere konnten nicht laufen.");
});
it("ohne Ergebnis : nichts", () => { expect(systemLage(null)).toBe(null); });
