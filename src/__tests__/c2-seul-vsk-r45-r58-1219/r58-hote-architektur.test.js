// ============================================================
//  I167e (COMPTE 2, 19.12.2026) — l'hôte de FgEcht (patch besoins/I167c/r58-fg/03) respecte-t-il l'architecture ?
//  Le patch fait importer à modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx deux fichiers de
//  v2/ansicht/fahrgemeinschaft/ (FgEcht.jsx, fgEcht.js). Ce banc prouve, sans ouvrir aucun fichier de paie (l'hôte n'est lu que par git grep de ses lignes d'import) :
//   ① aucun cycle : depuis FgEcht.jsx et fgEcht.js (parcours statique + dynamique, imports relatifs et « src/… »), on
//     n'atteint ni l'hôte ni rien sous src/modules/fahrgemeinschaft/ — la nouvelle arête ne peut pas fermer une boucle ;
//   ② le côté v2 n'atteint aucun écran hors v2/ (ni .jsx ni modules/*/components) ;
//   ③ précédent : d'autres modules de l'app importent déjà directement v2/ansicht/ (material, unterkunft, tagesbericht…),
//     donc l'arête app → v2/ansicht n'est pas une direction nouvelle (§1b ne règle que l'intérieur de V2) ;
//   ④ aucune paie atteinte par le côté v2. Parcours : le NOM est testé (PAIE_NAME + /lohn/i) AVANT toute lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { statischeImporte, dynamischeImporte } from "../c2-cycles/_graphe.js";
import { PAIE_NAME, PAIE_AUSSCHLUSS } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";

const W = resolve(__dirname, "../../..");
const SUITES = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"];
const paie = (rel) => PAIE_NAME.test(rel) || /lohn/i.test(rel.split("/").pop());
const datei = (p) => existsSync(p) && statSync(p).isFile();
function aufloesen(von, spec) {
  const nu = spec.split("?")[0];
  if (!nu.startsWith(".") && !nu.startsWith("src/") && !nu.startsWith("/src/")) return null;
  const basis = nu.startsWith(".") ? resolve(dirname(von), nu) : resolve(W, nu.replace(/^\//, ""));
  for (const s of SUITES) if (datei(basis + s)) return basis + s;
  return null;
}
/** Tous les modules atteints depuis `eintraege` ; la paie est notée par son nom, jamais ouverte, ses imports non suivis. */
function erreichbar(eintraege) {
  const vu = new Set(), paieVue = new Set(), q = eintraege.map((e) => resolve(W, e));
  while (q.length) {
    const p = q.shift(), r = relative(W, p).split("\\").join("/");
    if (vu.has(r)) continue; vu.add(r);
    if (paie(r)) { paieVue.add(r); continue; }
    if (!/\.(m?jsx?)$/.test(p)) continue;
    const t = readFileSync(p, "utf8");
    for (const s of [...statischeImporte(t), ...dynamischeImporte(t)]) { const z = aufloesen(p, s); if (z) q.push(z); }
  }
  return { vu: [...vu], paie: [...paieVue] };
}
const V2SEITE = ["src/modules/v2/ansicht/fahrgemeinschaft/FgEcht.jsx", "src/modules/v2/ansicht/fahrgemeinschaft/fgEcht.js"];
const HOTE = "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx";

describe("I167e · hôte FgEcht (patch 03) : architecture", () => {
  const { vu, paie: paieVue } = erreichbar(V2SEITE);
  it("① aucun cycle : le côté v2 n'atteint ni l'hôte ni src/modules/fahrgemeinschaft/", () => {
    expect(vu.length).toBeGreaterThan(5);
    expect(vu.filter((r) => r === HOTE || r.startsWith("src/modules/fahrgemeinschaft/"))).toEqual([]);
  });
  it("② le côté v2 n'atteint aucun ÉCRAN hors v2 (ni .jsx ni components/) ; les règles métier atteintes sont des .js de logique", () => {
    const hors = vu.filter((r) => r.startsWith("src/modules/") && !r.startsWith("src/modules/v2/"));
    expect(hors.filter((r) => /\.jsx$|\/components\//.test(r)), JSON.stringify(hors)).toEqual([]);
    // relevé 19.12 (tête f6a860c6f8) : verwaltung/{sipo425,pflichtAusnahme,bestandsschutzErneuerung,pruefungNachAenderung}.js,
    // abwesenheit/regeln.js, unterkunft/logic.js — déjà atteints par V2 sur la tête, aucun ne mène à fahrgemeinschaft (①)
  });
  it("③ précédent : des modules de l'app importent déjà v2/ansicht/ directement", () => {
    const out = execFileSync("git", ["grep", "-lE", "from ['\"][./]*v2/ansicht/", "--", "src/modules", ...PAIE_AUSSCHLUSS,
      ":(exclude,glob)**/*Lohn*", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js",   // K-PREEX-5 (20.12) : les exclusions littérales de la règle de paie (comme 345cbadc5d)
      ":(exclude)src/modules/v2", ":(exclude,glob)**/__tests__/**"], { cwd: W }).toString().trim().split("\n");
    expect(out).toEqual(expect.arrayContaining(["src/modules/material/components/FallEinheiten.jsx", "src/modules/unterkunft/components/FallNacht.jsx"]));
  });
  it("④ aucune paie atteinte par le côté v2", () => {
    expect(paieVue).toEqual([]);
  });
  it("⑤ l'hôte patché (s'il l'est) n'importe de v2 que FgEcht.jsx et fgEcht.js (git grep des lignes d'import de l'hôte, qui n'est pas un fichier de paie)", () => {
    let out = "";
    try { out = execFileSync("git", ["grep", "--no-index", "-ohE", "from ['\"][./]*v2/[^'\"]+['\"]", "--", HOTE], { cwd: W }).toString(); } catch (e) { if (e.status !== 1) throw e; }
    const ziele = [...new Set(out.trim().split("\n").filter(Boolean).map((l) => l.replace(/^from ['"]|['"]$/g, "")))].sort();
    expect(ziele.every((z) => /v2\/ansicht\/fahrgemeinschaft\/(FgEcht\.jsx|fgEcht\.js)$/.test(z))).toBe(true);
    if (process.env.I167D_PATCH === "1") expect(ziele.length).toBe(2);
    if (process.env.I167D_PATCH === "0") expect(ziele.length).toBe(0);
  });
});
