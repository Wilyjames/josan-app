// ============================================================
//  C2-ROUGES-POSES-PURES (lot I68, 19.12.2026) · contre-épreuve de _appErgaenzungen.js (compléments permis de App.jsx).
//   ① App.jsx de l'arbre, compléments retirés = App.jsx de la pose m @ e1543740a3 (avant R7-FIX), à l'octet ;
//   ② même nombre de lignes : aucune ligne ajoutée ;
//   ③ un complément INCONNU reste (la comparaison tombe) ; un complément connu déplacé sur une autre ligne reste aussi ;
//   ② bis : les lignes qui diffèrent = exactement la liste ; ③ bis : un complément de plus fait tomber ① ;
//   ④ sans R7-FIX (texte de la pose m), rien n'est retiré.
//  Clone sans l'historique : ①② sautés (git show impossible).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { APP, APP_ERGAENZUNGEN, appOhneErgaenzungen } from "./_appErgaenzungen.js";

const WURZEL = path.resolve(__dirname, "../../../..");
const BASIS = "e1543740a3";   // reprise/pose-1218-m : App.jsx avant R7-FIX
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
let alt = null;
try { alt = execFileSync("git", ["show", `${BASIS}:${APP}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 }); } catch { alt = null; }

describe("compléments permis de App.jsx", () => {
  it("① sans ses compléments, App.jsx = la base à l'octet ; ② même nombre de lignes", (ctx) => {
    if (alt === null) return ctx.skip("clone sans l'historique");
    const neu = lies(APP);
    expect(neu.split("\n").length).toBe(alt.split("\n").length);
    expect(appOhneErgaenzungen(neu) === alt ? "" : "App.jsx diffère au-delà des compléments nommés").toBe("");
  });
  it("② bis : les lignes d'App.jsx qui diffèrent de la base sont EXACTEMENT celles de la liste (pose avec R7-FIX : 96, 9892, 22457)", (ctx) => {
    if (alt === null) return ctx.skip("clone sans l'historique");
    const n = lies(APP).split("\n"), a = alt.split("\n");
    const anders = n.map((z, i) => (z === a[i] ? 0 : i + 1)).filter(Boolean);
    const genannt = [...new Set(APP_ERGAENZUNGEN.map((e) => e.zeile))];
    if (anders.length) expect(anders).toEqual(genannt);   // pose sans R7-FIX (m) : aucune ligne ne diffère
  });
  it("③ bis : un complément de PLUS sur une ligne nommée fait tomber ①", () => {
    const z = Array.from({ length: 22460 }, (_, i) => `zeile ${i + 1}`);
    const base = z.join("\n");
    z[95] = APP_ERGAENZUNGEN[0].neu + "zeile 96";
    expect(appOhneErgaenzungen(z.join("\n"))).toBe(base);
    z[95] = APP_ERGAENZUNGEN[0].neu + "zeile 96 /* encore un */";
    expect(appOhneErgaenzungen(z.join("\n")) === base).toBe(false);
  });
  it("③ un complément inconnu, ou un complément connu sur une autre ligne, reste", () => {
    const z = Array.from({ length: 22460 }, (_, i) => `zeile ${i + 1}`);
    z[95] = APP_ERGAENZUNGEN[0].neu + "zeile 96 /* inconnu */";
    expect(appOhneErgaenzungen(z.join("\n")).split("\n")[95]).toBe("zeile 96 /* inconnu */");
    z[95] = "zeile 96"; z[99] = "x" + APP_ERGAENZUNGEN[1].neu;
    expect(appOhneErgaenzungen(z.join("\n")).split("\n")[99]).toBe("x" + APP_ERGAENZUNGEN[1].neu);
  });
  it("④ sans R7-FIX, rien n'est retiré", (ctx) => {
    if (alt === null) return ctx.skip("clone sans l'historique");
    expect(appOhneErgaenzungen(alt) === alt).toBe(true);
  });
});
