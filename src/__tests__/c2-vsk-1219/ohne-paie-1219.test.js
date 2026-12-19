// ============================================================
//  C2-VSK (I150k, compte 2) · RÈGLE C1 07:44Z — les bancs du lot ne lisent NI ne chargent la paie.
//  ① les copies locales (_scene.jsx, _schluessel.js) = les originaux, relus comme TEXTE (jamais importés : leurs graphes
//    atteignent la paie) — _buehne.jsx (R-série), anschluss/__tests__/_rechte.js, c2-sans-kopie-1219/schluessel.js,
//    PAIE_NAME de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs ;
//  ② c2Schluessel local = les clés concept:v2_… de src/ trouvées par git grep avec les pathspecs PAIE_AUSSCHLUSS ;
//  ③ _ohnePaie.js remplace TOUT module de paie du graphe d'import des bancs (graphe parcouru ici, le nom testé AVANT lecture) ;
//  ④ l'attrappe lève à l'appel ; seule la pose d'un lecteur (…Quelle / …Setzen avec une fonction) passe.
//  Preuve d'exécution : node --import paie-garde.wache.mjs vitest run <banc> → « [wache] N lectures, 0 paie » (rapport I150k-VSK.md).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { PAIE_NAME, istPaie, c2Schluessel, ausgeschlossen } from "./_schluessel.js";
import { attrappe, POSEN } from "./_paieAttrappe.js";

const W = process.cwd();
// refus léger A3 (R2) : exclu par le NOM avant toute lecture — istPaie || /lohn/i sur le chemin ENTIER (ausgeschlossen), sauf la liste
// FERMÉE des 2 faux positifs de la règle COORD3 13:18Z, par CHEMIN EXACT (relatif, \ → /, casse comprise).
const AUSNAHMEN = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const raus = (rel) => { const r = String(rel).split("\\").join("/"); return ausgeschlossen(r) && !AUSNAHMEN.has(r); };
const lies = (rel) => { if (raus(rel)) throw new Error(`banc : lecture de paie refusée (${rel})`); return fs.readFileSync(path.join(W, rel), "utf8"); };
const HIER = "src/__tests__/c2-vsk-1219";
const PAIE_AUSSCHLUSS_TEXT = (lies("docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs").match(/export const PAIE_AUSSCHLUSS = (\[[^\]]*\]);/) || [])[1];

describe("① copies locales = originaux (texte)", () => {
  it("PAIE_NAME = d2-alt-spuren.mjs", () => {
    expect(lies("docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs")).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
    for (const p of ["src/lib/woche.js", "src/modules/lohn/x.js", "src/lib/lohnsaetze.js", "src/x/AbwesenheitenView.jsx", "src/modules/zeitbefund/maLohnSicht.js", "src/a/LohnAusgleichHinweis.jsx"]) expect(istPaie(p), p).toBe(true);
    for (const p of ["src/modules/v2/ansicht/V2Vergleich.jsx", "src/lib/rechte.js", "src/modules/v2/anschluss/sicht.js"]) expect(istPaie(p), p).toBe(false);
  });
  it("_scene.jsx : zeigen, karte, text, kopieMarken, KOPIE_SPUR, A61, aufraeumen = _buehne.jsx ; standardZeilen, alsProfil, rechteLeeren = _rechte.js", () => {
    const norm = (t) => t.replace(/\s+/g, " ");
    const scene = norm(lies(`${HIER}/_scene.jsx`)), buehne = norm(lies("src/__tests__/c2-echt-r-serie-1219/_buehne.jsx")), rechte = norm(lies("src/modules/v2/anschluss/__tests__/_rechte.js"));
    const stueck = (t, von, bis) => { const a = t.indexOf(von); const b = t.indexOf(bis, a + von.length); expect(a, von).toBeGreaterThanOrEqual(0); return t.slice(a, b); };
    for (const [von, bis] of [["export const KOPIE_SPUR", ";"], ["export function karte(", "return k; }"], ["export const text =", "; export"], ["export const kopieMarken", ";"],
      ["export const A61 =", ";"], ["export function zeigen(", "return { html, text: text(html) }; }"], ["export function aufraeumen()", "}"], ["const TEIL =", ";"]]) {
      expect(buehne, von).toContain(stueck(scene, von, bis));
    }
    for (const [von, bis] of [["const STANDARD_TABELLE =", "));"], ["export function standardZeilen()", "return z; }"], ["export function alsProfil(", "setRechteZeilen(zeilen); }"], ["export function rechteLeeren()", "}"]]) {
      expect(rechte, von).toContain(stueck(scene, von, bis));
    }
    expect(scene).not.toMatch(/from "[^"]*(_buehne\.jsx|__tests__\/_rechte\.js|c2-sans-kopie-1219\/schluessel\.js)"/);
  });
  it("_schluessel.js : ZUGANG_ALLE = schluessel.js ; ② c2Schluessel = git grep hors paie", () => {
    const orig = lies("src/__tests__/c2-sans-kopie-1219/schluessel.js").replace(/\s+/g, " "), kopie = lies(`${HIER}/_schluessel.js`).replace(/\s+/g, " ");
    const zug = (t) => t.slice(t.indexOf("const ZUGANG_ALLE"), t.indexOf("];", t.indexOf("const ZUGANG_ALLE")));
    expect(zug(kopie)).toBe(zug(orig));
    const aus = JSON.parse(PAIE_AUSSCHLUSS_TEXT);
    const out = execFileSync("git", ["grep", "-hoE", "concept:v2_[a-z0-9_]*[a-z0-9]", "--", "src", ":(exclude,glob)**/__tests__/**", ":(exclude,glob)**/*.test.*", ...aus, ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**"], { cwd: W, encoding: "utf8" });   // refus A9 (R2) : « lohn » n'importe où, comme c2Schluessel
    const grep = new Set(out.trim().split("\n").filter(Boolean));
    const lokal = c2Schluessel();
    expect(lokal.filter((k) => !grep.has(k) && !zug(kopie).includes(k.slice("concept:v2_".length)))).toEqual([]);
    expect([...grep].filter((k) => !lokal.includes(k))).toEqual([]);
  });
  it("refus A9 (R2) : c2Schluessel exclut par le NOM, /lohn/i sur le chemin ENTIER — contre-épreuve sur des noms fabriqués, aucun fichier lu", () => {
    expect(["src/a/bLohnC.js", "src/lohn/x.js", "src/modules/x/LOHNtabelle.jsx", "src/a/b/c-lohnsaetze.js", "src/lib/woche.js"].map(ausgeschlossen)).toEqual([true, true, true, true, true]);
    expect(["src/a/b.js", "src/modules/v2/lage.js", "src/lib/l0hn.js"].map(ausgeschlossen)).toEqual([false, false, false]);
    expect(lies(`${HIER}/_schluessel.js`)).toMatch(/if \(ausgeschlossen\(rel\)\) continue;   \/\/ AVANT tout stat ou lecture/);
  });
});

describe("③ _ohnePaie.js couvre tout module de paie du graphe des bancs", () => {
  it("graphe d'import (statique et import()) des bancs : chaque fichier de paie atteint est remplacé ; aucun n'est ouvert", () => {
    const seen = new Set(), paie = new Set();
    const RE = /(?:import|export)\s*(?:\{[^}]*\}|\*\s+as\s+\w+|\w+(?:\s*,\s*\{[^}]*\})?)?\s*(?:from\s*)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
    const ziel = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")]) {
        const rel = path.relative(W, k).split(path.sep).join("/");
        if (raus(rel)) return { rel, paie: true };   // nommé, jamais touché (refus A3 : /lohn/i chemin entier, AVANT existsSync/statSync)
        if (fs.existsSync(k) && fs.statSync(k).isFile()) return { rel, paie: false };
      }
      return null;
    };
    // refus A3 — contre-épreuve sur des chemins FABRIQUÉS (aucun fichier n'existe ni n'est lu) : exclus avant tout accès disque
    expect(ziel(path.join(W, "src/x/a.js"), "./aLohnb.js")).toEqual({ rel: "src/x/aLohnb.js", paie: true });
    expect(() => lies("src/x/aLohnb.js")).toThrow(/lecture de paie refusée/);
    expect(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"].map(raus)).toEqual([false, false]);
    expect(["src/modules/ln/xdigitalOhneDokument.js", "src/modules/ln/DigitalOhneDokument.js", "src/x/aLohnb.js"].map(raus)).toEqual([true, true, true]);
    const gehen = (rel) => {
      if (seen.has(rel)) return; seen.add(rel);
      if (!/\.(m?js|jsx)$/.test(rel)) return;
      for (const m of lies(rel).matchAll(RE)) {
        const spec = m[1] || m[2]; if (!spec || !spec.startsWith(".")) continue;
        const z = ziel(path.join(W, rel), spec); if (!z) continue;
        if (z.paie) paie.add(z.rel); else gehen(z.rel);
      }
    };
    for (const f of ["vsk-a-1219.test.jsx", "vsk-b-1219.test.jsx", "vsk-c-1219.test.jsx", "inverse-sicht-1219.test.jsx"]) gehen(`${HIER}/${f}`);
    expect(seen.size).toBeGreaterThan(500);
    const gemockt = new Set([...lies(`${HIER}/_ohnePaie.js`).matchAll(/vi\.mock\("\.\.\/\.\.\/([^"]+)"/g)].map((m) => `src/${m[1]}`));
    expect([...paie].filter((p) => !gemockt.has(p)).sort()).toEqual([]);
    expect([...gemockt].filter((p) => !istPaie(p))).toEqual([]);   // on ne remplace QUE la paie
  });
  it("chaque banc du lot importe ./_ohnePaie.js EN PREMIER", () => {
    for (const f of ["vsk-a-1219.test.jsx", "vsk-b-1219.test.jsx", "vsk-c-1219.test.jsx", "inverse-sicht-1219.test.jsx"]) {
      const erste = lies(`${HIER}/${f}`).split("\n").find((z) => /^import /.test(z));
      expect(erste, f).toMatch(/^import "\.\/_ohnePaie\.js";/);
    }
  });
});

describe("④ l'attrappe", () => {
  it("lève à l'appel ; la pose d'un lecteur passe et est relevée ; aucun calcul", () => {
    const m = attrappe("src/lib/x-paie.js");
    expect(() => m.lohnVoll(1)).toThrow(/appel de paie refusé \(src\/lib\/x-paie\.js · lohnVoll\)/);
    expect(() => m.lohnEntscheideQuelle(1)).toThrow();   // un nom de pose sans fonction : refusé
    expect(m.lohnEntscheideQuelle(() => true)).toBe(undefined);
    expect(POSEN).toContain("src/lib/x-paie.js · lohnEntscheideQuelle");
    expect(m.then).toBe(undefined);
  });
});
