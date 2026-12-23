// A4 · 23.12.2026 — ressourcen:info_1223 : une personne sur deux semaines est une ligne ; la première nuit d'abord ; le plus grave statut gagne.
import { it, expect } from "vitest";
import { anfragenJePerson, bedarfGrund, gemeinsamerGrund } from "../anfragenJePerson1223.js";
const p = (id, baustelle, kw, von, status = "pruefen") => ({ id, name: id, baustelle, kw, kwLabel: `KW ${kw} · x`, von, bis: von, status, fehlt: ["a"] });
it("fasst zusammen, sortiert und verliert niemanden", () => {
  const ein = [p("A", "Nord", "53", "2026-12-28"), p("A", "Nord", "1", "2027-01-04", "offen"), p("A", "Süd", "2", "2027-01-11"), p("B", "Süd", "52", "2026-12-24")], kopie = JSON.stringify(ein);
  const r = anfragenJePerson(ein);
  expect(r.map((x) => [x.id, x.baustelle, x.wochen.join(","), x.von, x.bis, x.status])).toEqual([["B", "Süd", "52", "2026-12-24", "2026-12-24", "pruefen"], ["A", "Nord", "53,1", "2026-12-28", "2027-01-04", "offen"], ["A", "Süd", "2", "2027-01-11", "2027-01-11", "pruefen"]]);
  expect(JSON.stringify(ein)).toBe(kopie); expect(anfragenJePerson()).toEqual([]);
});
it("sagt in einem Satz, warum: gemeinsam einmal, sonst je Person", () => {
  const a = { status: "pruefen", fehlt: ["Baustellen-Adresse"] }, b = { status: "pruefen", fehlt: ["Baustellen-Adresse", "Startadresse"] };
  expect(bedarfGrund(a)).toBe("Ob ein Bett nötig ist, lässt sich nicht berechnen: Es fehlt die Adresse der Baustelle (Reiter „Baustellen & Adressen“).");
  expect(bedarfGrund(b)).toMatch(/Es fehlen die Adresse der Baustelle .* und die Startadresse der Person \(Personalstamm\)\.$/);
  expect(bedarfGrund({ status: "offen", fehlt: [] })).toMatch(/weit weg .* kein Bett gebucht/); expect(bedarfGrund({ status: "pruefen", fehlt: [] })).toMatch(/keine Postleitzahl/);
  expect(bedarfGrund({ status: "versorgt" })).toBe(""); expect(bedarfGrund(null)).toBe("");
  expect(gemeinsamerGrund([a, { ...a }])).toBe(bedarfGrund(a)); expect(gemeinsamerGrund([a, b])).toBe(""); expect(gemeinsamerGrund([a])).toBe(bedarfGrund(a)); expect(gemeinsamerGrund()).toBe("");
});
