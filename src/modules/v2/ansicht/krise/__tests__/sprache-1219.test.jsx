// ============================================================
//  Fenêtre C · lot LANGUE (19.12.2026 ; AUDIT-FINAL-V2 2.2g, l. 696, l. 707) — trois textes de la pose n en allemand :
//  ① Lage complète : « Stornos stehen in „Schichten prüfen“ » (guillemets allemands, plus de « ») ; trouvé par ce banc,
//     la règle du mode Experte (lage/modell.js) : „bereit“ nur, wenn alle Pflichtquellen gelesen sind.
//  ② Krise 16:40 : le titre dit « ein Bett », plus « Bett-C » (le moteur garde ses ids : zuTun, bereitsErhalten).
//  ③ Krise chronologie (uebung.js, le texte de l'exercice) : « Mietwagen V-L erhalten. », plus « V-L erhalten. » ;
//     même texte que la finition P-B.
//  Clé : celle de l'écran (concept:v2_ecran_lage_voll_1218, concept:v2_krise_voll_1218) ; AUS : rien n'est monté.
//  Gardes : aucune ligne ajoutée aux quatre hôtes ; pas de lookbehind.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { inWorten, titelInWorten } from "../sprache.js";
import { bild1640, chronikBild } from "../uebung.js";
import { Krise1640 } from "../Krise1640.jsx";
import { KriseChronik } from "../KriseChronik.jsx";
import { chronikFinition, bild1640Finition, V2_KRISE_FINITION } from "../../zwilling/kriseFinition.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "2e526b7e7b";   // pose n essai, avant ce lot
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const TITEL = "A und B bleiben geschützt. Für C fehlt noch: ein Bett und eine neue Freigabe.";
const ohneAttribute = (html) => html.replace(/\s[a-z-]+="[^"]*"/g, "");

describe("② / ③ les fonctions (pures)", () => {
  it("inWorten : les ids seuls deviennent des mots ; un id collé à un autre mot reste", () => {
    expect(inWorten("Für C fehlt noch: Bett-C, V-L und E-B.")).toBe("Für C fehlt noch: ein Bett, der Mietwagen V-L und die Verstärkung E-B.");
    for (const t of ["Bett-CC", "xE-A", "E-Ax", "-E-A", "1V-L"]) expect(inWorten(t)).toBe(t);
    expect(inWorten(null)).toBe(null);
  });
  it("titelInWorten : le titre en mots, le reste de l'image identique", () => {
    const d = bild1640();
    const w = titelInWorten(d);
    expect(d.bild.titel).toBe("A und B bleiben geschützt. Für C fehlt noch: Bett-C und eine neue Freigabe.");   // le moteur ne change pas
    expect(w.bild.titel).toBe(TITEL);
    expect({ ...w.bild, titel: null }).toEqual({ ...d.bild, titel: null });
    expect(w.bild.zuTun).toEqual(["Bett-C"]);
  });
  it("uebung.js : l'étape V-L dit « Mietwagen V-L erhalten. » ; seule elle change ; même texte que la finition P-B", () => {
    const c = chronikBild();
    const v = c.schritte.filter((s) => s.art === "bestaetigt").map((s) => `${s.option}:${s.text}`);
    expect(v[1]).toBe("V-L:Mietwagen V-L erhalten.");
    expect(c.schritte.map((s) => s.text).join("\n")).not.toMatch(/(^|\n)V-L erhalten\./);
    karte({ [V2_KRISE_FINITION]: "an" });
    expect(chronikFinition(c, { geld: true }).schritte.find((s) => s.option === "V-L" && s.art === "bestaetigt").text).toBe("Mietwagen V-L erhalten.");
    expect(bild1640Finition(titelInWorten(bild1640())).bild.titel).toBe(bild1640Finition(bild1640()).bild.titel);   // finition AN : même titre avec ou sans ce lot
  });
});

describe("② / ③ les écrans (finition AUS : le cas que la pose n laissait en français technique)", () => {
  it("Krise 16:40 : le titre dit « ein Bett »", () => {
    const html = r(h(Krise1640));
    expect(html).toContain(TITEL);
    expect((html.match(/<h2 data-titel="">([^<]*)</) || [])[1]).toBe(TITEL);
  });
  it("chronologie : « Mietwagen V-L erhalten. », jamais « V-L erhalten. » seul", () => {
    const i = chronikBild().schritte.findIndex((s) => s.art === "bestaetigt" && s.option === "V-L");
    const html = ohneAttribute(r(h(KriseChronik, { start: i })));
    expect(html).toContain("Mietwagen V-L erhalten.");
    expect(html).not.toMatch(/>V-L erhalten\./);
  });
});

describe("① Lage complète : guillemets allemands", () => {
  const echt = { verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: "Fr 18.12.2026", kopf: null, quellen: {} };
  it("offene Schichten non lues : „Schichten prüfen“", () => {
    karte({ "fix:lage_voll_c1_1219": "an" });   // 19.12 : la ligne est sous fix:lage_voll_c1_1219 (AUS : l'écran d'avant, banc lage-voll-c1-1219)
    const html = r(h(LageVollAnsicht, { quelle: echt, kette: null }));
    expect(html).toContain("Stornos stehen in „Schichten prüfen“");
    expect(html).not.toMatch(/[«»]/);
    expect(html).toContain("„bereit“ nur, wenn alle Pflichtquellen gelesen sind");
  });
  it("source : plus aucun « » dans un texte tt( ) de l'écran", () => {
    expect(lies("src/modules/v2/ansicht/lage/V2LageVoll.jsx")).not.toMatch(/tt\(["`][^"`]*[«»]/);
  });
});

describe("gardes", () => {
  // I158b (19.12) : une seule ligne nette venue d'ailleurs, nommée — le hotfix de prod 0cfa530676 (REPRISE,
  // fix:v2_lage_null_1219) ajoute à lage/modell.js l'import de lageNull1219.js (+4 −3 = +1). Rien d'autre n'est admis.
  const GENEHMIGT = { "src/modules/v2/ansicht/lage/modell.js": { commit: "0cfa530676", netto: 1 }, "src/modules/v2/ansicht/lage/V2LageVoll.jsx": { commit: "4a7d93629a", netto: 1 } };   // V2LageVoll : C3 n°70 (COORD3 02:41Z) : +1 par 4a7d93629a (K-SELBST-LESEN, fix:v2_selbst_lesen_1219)
  const netto = (c, p) => { const [plus, minus] = execFileSync("git", ["diff", "--numstat", `${c}^`, c, "--", p], { cwd: WURZEL, encoding: "utf8" }).trim().split(/\s+/).map(Number); return plus - minus; };
  const erwartet = (p) => amBasis(p).split("\n").length + (GENEHMIGT[p] ? GENEHMIGT[p].netto : 0);
  it("aucune ligne ajoutée aux quatre hôtes (sauf la ligne nommée du hotfix 0cfa530676)", () => {
    for (const [p, g] of Object.entries(GENEHMIGT)) expect(netto(g.commit, p), `${g.commit} : ${p}`).toBe(g.netto);
    for (const p of ["src/modules/v2/ansicht/lage/V2LageVoll.jsx", "src/modules/v2/ansicht/lage/modell.js", "src/modules/v2/ansicht/krise/Krise1640.jsx", "src/modules/v2/ansicht/krise/uebung.js"])
      expect(lies(p).split("\n").length, p).toBe(erwartet(p));
  });
  it("contre-épreuve : une ligne de plus dans un hôte (modell.js compris) est vue", () => {
    for (const p of ["src/modules/v2/ansicht/lage/modell.js", "src/modules/v2/ansicht/krise/uebung.js"])
      expect(`${lies(p)}\n// x`.split("\n").length, p).not.toBe(erwartet(p));
  });
  it("sprache.js : pur, sans lookbehind, sans px, sans paie", () => {
    const s = lies("src/modules/v2/ansicht/krise/sprache.js");
    expect(s).not.toMatch(/\(\?<[=!]/);
    expect(s).not.toMatch(/supabase|storage|fetch\(|lohn|<select|\d+px\b/);
    expect(s.match(/^import /gm)).toBe(null);
    expect(lies("src/modules/v2/ansicht/krise/KriseChronik.jsx")).toBe(amBasis("src/modules/v2/ansicht/krise/KriseChronik.jsx"));   // non touché
  });
});
