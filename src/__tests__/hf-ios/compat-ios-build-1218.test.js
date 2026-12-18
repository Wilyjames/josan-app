// QUELLEN · garde de compatibilité vieux Safari (iOS 15.x) sur le BUILD RÉEL (dist/assets/*.js), 18.12.2026.
// Suite de l'incident « écran blanc » : un lookbehind dans le morceau partagé ne se voyait qu'une fois servi. Ce banc
// construit l'app (build factice, sans réseau) et lit chaque morceau émis avec scripts/quellen-1218/compat-ios.mjs :
//   ① aucune syntaxe qui jette au parse (regex littérale à lookbehind / drapeau v / groupes nommés dupliqués, bloc
//      static {}, `#x in`) hors de la liste CONNUE ci-dessous (chaque entrée nomme son propriétaire et sa voie de sortie) ;
//   ② aucun morceau du DÉMARRAGE n'appelle une API absente d'iOS 15.0 que src/lib/kompat.js ne pose pas ;
//   ③ les chaînes à lookbehind (compilées à l'exécution) sont seulement les 2 motifs connus de fiche.gen.json.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { bauen, pruefen } from "../../../scripts/quellen-1218/compat-ios.mjs";

// Connu, documenté dans docs/plan-1217/audit/COMPAT-IOS.md (à retirer d'ici quand corrigé : le banc le dira).
const BEKANNT_SYNTAX = [
  { datei: /^pdf\.worker\.min-.*\.mjs$/, form: /^bloc static \{\}/, warum: "pdf.js legacy worker (pdfjs-dist 6.2.108) copié tel quel par ?url : lib/pdfjsLaden.js → voie ?worker&url (COMPAT-IOS.md n° 1)" },
];
const BEKANNT_KETTEN = [/^\(\?<!« \)ohne Hebel/, /^\(\?<!dem \)\(\?<!laut \)/];

let r, dist;
beforeAll(() => { dist = bauen({ karten: false }); r = pruefen(dist); }, 600000);
afterAll(() => { if (dist) fs.rmSync(dist, { recursive: true, force: true }); });

describe("compat iOS 15 · build réel", () => {
  it("le build a des morceaux et un démarrage", () => {
    expect(r.start.length).toBeGreaterThan(0);
    expect(r.start.some((f) => /^assets\/index-/.test(f))).toBe(true);
  });
  it("① aucune syntaxe qui jette au parse, hors liste connue (et chaque entrée connue existe encore)", () => {
    const syntax = r.befunde.filter((b) => b.art === "syntaxe" || b.art === "parse");
    const neu = syntax.filter((b) => !BEKANNT_SYNTAX.some((k) => k.datei.test(b.datei) && k.form.test(b.form)));
    expect(neu.map((b) => `${b.datei} · ${b.form} · ${b.kontext}`)).toEqual([]);
    for (const k of BEKANNT_SYNTAX) expect(syntax.some((b) => k.datei.test(b.datei) && k.form.test(b.form)), `corrigé ? retirer de BEKANNT_SYNTAX : ${k.warum}`).toBe(true);
  });
  it("② démarrage (entrée + ses imports dynamiques immédiats) : aucune API iOS > 15.0 non posée par kompat.js", () => {
    const api = r.befunde.filter((b) => (b.start || b.frueh) && b.art === "api");
    expect(api.map((b) => `${b.datei} · ${b.form} · ${b.kontext}`)).toEqual([]);
  });
  it("② kompat.js est bien dans l'entrée (avant tout morceau chargé à la demande)", () => {
    const index = r.start.find((f) => /^assets\/index-/.test(f));
    expect(fs.readFileSync(`${dist}/${index}`, "utf8")).toMatch(/\.kompat=!0/);
  });
  it("③ chaînes à lookbehind : seulement les 2 motifs connus de fiche.gen.json (repli : lib/lookbehindErsatz.js)", () => {
    const k = r.befunde.filter((b) => b.art === "chaine");
    for (const b of k) expect(BEKANNT_KETTEN.some((rx) => rx.test(b.kontext.slice(b.kontext.indexOf("(?<")))), b.kontext).toBe(true);
  });
});
