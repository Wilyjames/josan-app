// ============================================================
//  Z1 · HF4 (13.12.2026) — BANC-GARDE : AUCUN CYCLE D'IMPORT DANS src/modules/zwillingRegler/**.
//  Pourquoi : un cycle de 13 modules (BandReste → ReglerReste → reglerPremium/index → *Premium → ZielePremium → StundenKette
//  → KettePremium → PremiumReste → BandReste) faisait appeler `init_BandReste` avant sa définition dans un paquet rolldown
//  d'un seul tenant (« init_BandReste is not a function » : anciens-39/a1-stamm-konten-404, kontoview-team-rollen-laedt-1207
//  rouges) ; vite 8 construit la prod avec le même rolldown. Rompu par 0d1795be13 (StoerungMelden), puis ici
//  (TitulareZiele.jsx, zwillingZustand/kurzHash.js).
//  CE QUE LE BANC LIT : le graphe des imports STATIQUES (import … from, export … from, import "…") relatifs, à partir de
//  chaque fichier source de src/modules/zwillingRegler/** (hors __tests__), suivi dans tout src/ ; les import() dynamiques
//  coupent un cycle à l'exécution et ne comptent pas. ÉCHOUE sur toute composante fortement connexe (≥ 2 modules, ou un
//  module qui s'importe lui-même) qui contient un fichier de zwillingRegler.
//  TÉMOINS : ① le lecteur voit des arêtes connues (sinon un graphe vide serait un faux vert) ; ② remettre l'arête
//  BandReste → ReglerReste (ou ReglerReste → reglerPremium/index) dans le graphe ROUGIT le banc ; ③ un petit graphe à cycle
//  connu est trouvé.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const SRC = path.resolve(process.cwd(), "src");
const REGLER = path.join(SRC, "modules", "zwillingRegler");
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"];
const IMPORT_RE = /(?:^|[\n;])\s*(?:import|export)\s[^;'"]*?\sfrom\s+["'](\.{1,2}\/[^"'?]+)(?:\?[^"']*)?["']|(?:^|[\n;])\s*import\s+["'](\.{1,2}\/[^"'?]+)(?:\?[^"']*)?["']/g;

function aufloesen(von, spez) {
  const basis = path.resolve(path.dirname(von), spez);
  for (const e of ENDUNGEN) { const f = basis + e; if (fs.existsSync(f) && fs.statSync(f).isFile() && /\.(m?js|jsx)$/.test(f)) return f; }
  return null;
}
export function kantenVon(datei) {
  const text = fs.readFileSync(datei, "utf8");
  const aus = new Set();
  for (const m of text.matchAll(IMPORT_RE)) { const z = aufloesen(datei, m[1] || m[2]); if (z) aus.add(z); }
  return [...aus];
}
const quellen = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? (e.name === "__tests__" ? [] : quellen(path.join(d, e.name)))
  : /\.(m?js|jsx)$/.test(e.name) ? [path.join(d, e.name)] : []));

export function graphBauen(start) {
  const G = new Map(); const stapel = [...start];
  while (stapel.length) { const f = stapel.pop(); if (G.has(f)) continue; const k = kantenVon(f); G.set(f, k); for (const n of k) if (!G.has(n)) stapel.push(n); }
  return G;
}
/** Tarjan itératif : les composantes fortement connexes à cycle (≥ 2 nœuds, ou boucle sur soi). */
export function zyklen(G) {
  let n = 0; const idx = new Map(), low = new Map(), auf = new Set(), S = [], out = [];
  for (const v of G.keys()) {
    if (idx.has(v)) continue;
    const arbeit = [[v, 0]]; idx.set(v, n); low.set(v, n); n += 1; S.push(v); auf.add(v);
    while (arbeit.length) {
      const top = arbeit[arbeit.length - 1]; const [u, i] = top; const nb = G.get(u) || [];
      if (i < nb.length) {
        top[1] += 1; const w = nb[i];
        if (!idx.has(w)) { idx.set(w, n); low.set(w, n); n += 1; S.push(w); auf.add(w); arbeit.push([w, 0]); }
        else if (auf.has(w)) low.set(u, Math.min(low.get(u), idx.get(w)));
      } else {
        arbeit.pop();
        if (arbeit.length) { const p = arbeit[arbeit.length - 1][0]; low.set(p, Math.min(low.get(p), low.get(u))); }
        if (low.get(u) === idx.get(u)) {
          const c = []; let w; do { w = S.pop(); auf.delete(w); c.push(w); } while (w !== u);
          if (c.length > 1 || (G.get(u) || []).includes(u)) out.push(c);
        }
      }
    }
  }
  return out;
}
const rel = (f) => path.relative(SRC, f).split(path.sep).join("/");
const imRegler = (f) => f.startsWith(REGLER + path.sep);
const reglerZyklen = (G) => zyklen(G).filter((c) => c.some(imRegler)).map((c) => c.map(rel).sort());

const START = quellen(REGLER);
const G = graphBauen(START);
const F = (r) => path.join(SRC, r);

describe("zwillingRegler · aucun cycle d'import statique", () => {
  it("① témoin du lecteur : les fichiers sont lus et des arêtes connues sont vues", () => {
    expect(START.length).toBeGreaterThan(50);
    expect(G.get(F("modules/zwillingRegler/conceptReste/PremiumReste.jsx"))).toContain(F("modules/zwillingRegler/conceptReste/BandReste.jsx"));
    expect(G.get(F("modules/zwillingRegler/kettePremium/KettePremium.jsx"))).toContain(F("modules/zwillingRegler/conceptReste/PremiumReste.jsx"));
    expect(G.get(F("modules/zwillingRegler/conceptReste/ReglerReste.jsx"))).toContain(F("modules/zwillingRegler/reglerPremium/index.jsx"));
    expect(G.get(F("modules/zwillingRegler/conceptReste/BandReste.jsx"))).toContain(F("modules/zwillingRegler/conceptReste/StoerungMelden.jsx"));
  });

  it("② aucune composante fortement connexe qui touche zwillingRegler", () => {
    expect(reglerZyklen(G)).toEqual([]);
  });

  it("③ contre-épreuve : remettre BandReste → ReglerReste, ou ReglerReste ← UebersichtVerlaufPremium, rougit", () => {
    const mit = (von, nach) => { const H = new Map([...G].map(([k, v]) => [k, [...v]])); H.get(F(von)).push(F(nach)); return H; };
    const a = reglerZyklen(mit("modules/zwillingRegler/conceptReste/BandReste.jsx", "modules/zwillingRegler/conceptReste/ReglerReste.jsx"));
    expect(a.length).toBe(1);
    expect(a[0]).toEqual(expect.arrayContaining(["modules/zwillingRegler/conceptReste/BandReste.jsx", "modules/zwillingRegler/components/StundenKette.jsx",
      "modules/zwillingRegler/kettePremium/KettePremium.jsx", "modules/zwillingRegler/reglerPremium/index.jsx"]));
    const b = reglerZyklen(mit("modules/zwillingRegler/reglerPremium/UebersichtVerlaufPremium.jsx", "modules/zwillingRegler/conceptReste/ReglerReste.jsx"));
    expect(b.length).toBe(1);
    expect(b[0]).toEqual(expect.arrayContaining(["modules/zwillingRegler/conceptReste/ReglerReste.jsx", "modules/zwillingRegler/reglerPremium/index.jsx"]));
  });

  it("③ témoin de l'algorithme : un petit graphe à cycle connu, une boucle sur soi, un graphe sans cycle", () => {
    expect(zyklen(new Map([["a", ["b"]], ["b", ["c"]], ["c", ["a"]], ["d", ["a"]]])).map((c) => c.sort())).toEqual([["a", "b", "c"]]);
    expect(zyklen(new Map([["a", ["a"]]]))).toEqual([["a"]]);
    expect(zyklen(new Map([["a", ["b"]], ["b", ["c"]], ["c", []]]))).toEqual([]);
  });
});
