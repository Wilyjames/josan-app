// R3.3 · LN-Management — die fünf Tankbeleg-Gesten liefen ohne try/catch : ein
// Refus der Porte (Rolle ohne Recht) endete als unbehandelte Ablehnung, der
// Klick tat nichts, ohne ein Wort. Dieselbe Korrektur wie am 24.09 für die
// fünf LN-Gesten.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");

it.each(["tankbelegDateiLoeschen", "tankbelegZuordnen", "tankbelegAufheben", "tankbelegZuordnungFreigeben", "tankbelegZuordnungVerwerfen"])(
  "%s fängt den Refus und sagt ihn", (name) => {
    const a = src.indexOf(`const ${name} = async`);
    expect(a).toBeGreaterThan(0);
    const body = src.slice(a, src.indexOf("\n    };", a));
    expect(body).toMatch(new RegExp(`try \\{ await lnManagementRepository\\.${name}\\(`));
    expect(body).toMatch(/catch \(err\) \{ toast && toast\(String\(\(err && err\.message\) \|\| err\), "err"\); return null; \}/);
  });
