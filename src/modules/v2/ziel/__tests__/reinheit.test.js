// V2 · ZIEL (T-B) — pureté : aucun import supabase, même transitif ; aucun réseau ni stockage ; rien hors kern, ziel et le
// moteur pur de R-B (personal/motor.js) ; aucune chaîne vers la paie (même règle que le banc keine-lohn de REPRISE).
import { describe, it, expect } from "vitest";
import { resolve, join } from "node:path";
import { readdirSync, statSync } from "node:fs";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const DIR = resolve(__dirname, "..");
const V2 = resolve(__dirname, "../..");
const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === "__tests__" ? [] : alle(p)) : /\.m?js$/.test(n) ? [p] : []; });
const dateien = alle(DIR);
// C2-SOLVEUR-REPRISE : + modell/ressourcen.js (préférences, F1 c2-solveur ; n'importe que kern) et personal/suchenSchnell.js
// (parcours rapide du moteur R-B, F13 c2-perf ; aucun import) — tous deux purs, la règle « verboten » ci-dessous les vérifie.
const erlaubt = (d) => d.includes("/v2/kern/") || d.includes("/v2/ziel/") || d.endsWith("/v2/personal/motor.js")
  || d.endsWith("/v2/personal/suchenSchnell.js") || d.endsWith("/v2/modell/ressourcen.js")
  || d.endsWith("/v2/personal/ruhe1225.js") || d.endsWith("/src/lib/pauseRegel.js");   // 25.12.2026 : le repos et la Pause de la maison (purs ; pauseRegel n'importe rien)

describe("ziel · reinheit", () => {
  for (const f of dateien) it(f.slice(V2.length), () => {
    const lesen = f.includes("/ziel/lesen/");
    const r = reinheit(f, lesen ? {} : { erlaubtUnter: V2 });
    expect(r.verboten).toEqual([]);
    // moteurs : kern, ziel et le moteur pur de R-B seulement ; lecteurs (lesen/) : en plus les lecteurs de R-B et leurs
    // modules sans paie ni réseau (wocheLesen → lib/tagMarken, format, funktionen, sollBesetzung)
    if (!lesen) expect(r.dateien.filter((d) => !erlaubt(d))).toEqual([]);
    expect(r.dateien.filter((d) => PAIE.test(d))).toEqual([]);
  });
  it("aucun fichier .jsx (pas d'écran)", () => {
    expect(dateien.some((f) => f.endsWith(".jsx"))).toBe(false);
  });
});
