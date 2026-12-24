// ============================================================
//  V2 · ÉCRANS · couche de la ville du Planspiel (plan 1217, fenêtre V2) : clé AUS rien ; AN la couche allumée par défaut,
//  mêmes ids que Lage / Wochenplan / Krise, entrées « Was wäre, wenn? » selon leurs clés ; montage sans ligne de plus ;
//  la ville générée intouchée. Données INVENTÉES.
// ============================================================
import { vorModul1224 } from "../../../../../__tests__/zwilling-modul-1224/_komplemente.js";   // Chef, 24.12.2026, 00:05 : le module à trois onglets, liste fermée
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_ECRAN_STADT, V2_ECRAN_DOSSIER, V2_ECRAN_KRISE } from "../../schalter.js";
import { V2StadtSchicht } from "../V2StadtSchicht.jsx";
import { referenzVerdikte } from "../../tranche172.js";
import { kriseBild } from "../../krise.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const basisP1 = (p) => execFileSync("git", ["show", `020c7d086e:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });   // la tête de reprise/p1-pupitre-1217 fusionnée
afterEach(() => schalterLeserSetzen(null));

describe("la couche de la ville", () => {
  it.each([[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]])("clé %s : rien", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ECRAN_STADT]: v }));
    expect(r(h(V2StadtSchicht))).toBe("");
  });
  it("AN : allumée par défaut, A et B (mêmes ids que la Lage) et le lit de C (même id que la Krise), Kopie", () => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_STADT]: "an" }));
    const html = r(h(V2StadtSchicht));
    expect(html).toContain('aria-pressed="true" data-geste="v2-stadt-schicht"');
    expect(html).toContain("Verdikte auf den Baustellen: an");
    for (const v of [...referenzVerdikte(), kriseBild().bett]) expect(html).toContain(`data-verdikt-id="${v.id}"`);
    expect(html).toContain("Kopie · nichts wird gespeichert");
    expect(html).not.toContain("Was wäre, wenn?");   // sans les clés Dossier / Krise : pas d'entrée
  });
  it("les entrées « Was wäre, wenn? » suivent les clés du Dossier et de la Krise", () => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_STADT]: "an", [V2_ECRAN_DOSSIER]: "an", [V2_ECRAN_KRISE]: "an" }));
    const html = r(h(V2StadtSchicht));
    expect(html).toContain("Zwei Baustellen, ein Mitarbeiter");
    expect(html).toContain("Krise A · B · C");
  });
  it("montage : PlanspielTor.jsx (base P1 020c7d086e) sans ligne de plus, deux lignes existantes complétées pour la ville ; planspiel.gen.js identique", () => {
    const p = "src/modules/planspiel1215/host/PlanspielTor.jsx";
    // 22.12 (réunion de h94, C4-PLAN-SOFORT) : LISTE FERMÉE des deux compléments écrits À L'INTÉRIEUR d'une ligne, mot pour mot, chacun une
    // fois — PLAN 1222 heute (fix:planspiel_stand_heute_1222, AUS : heuteLaden rend null) et « Im Planspiel zeigen » (planZiel, AUS : jamais « planspiel »)
    const PLAN_1222 = [["altLaden(altAn), heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "altLaden(altAn)]).then(([gen, alt]) => {"],
      ['useState(() => (planZielDa() ? "planspiel" : "zwilling"));', 'useState("zwilling");'],
      ['setReiter("planspiel")}>{tt("Leitwerk")}</button>', 'setReiter("planspiel")}>{tt("Planspiel")}</button>']];   // 23.12 : le nom « Leitwerk » (ordre du Chef)
    const ohnePlan = PLAN_1222.reduce((t, [neu, alt]) => { expect(t.split(neu).length - 1, neu).toBe(1); return t.replace(neu, () => alt); }, vorModul1224(p, lies(p)));
    const jetzt = ohnePlan.split("\n"), vorher = basisP1(p).split("\n");
    expect(jetzt.length).toBe(vorher.length);
    const anders = jetzt.map((z, i) => [z, vorher[i]]).filter(([z, v]) => z !== v);
    for (const [z, v] of anders) expect(z.startsWith(v), z).toBe(true);   // complétée : la ligne d'hier, intacte, en tête (toutes, la ville et les autres lots)
    const stadt = anders.filter(([z]) => z.includes("V2StadtTor"));
    expect(stadt).toHaveLength(2);   // la ville : l'import et le montage, rien d'autre
    expect(stadt.map(([z]) => z).join("\n")).toMatch(/stadt\/stadtHost\.jsx[\s\S]*<V2StadtTor \/>/);
    // HOTFIX 19.12. (fix:planspiel_keine_fakezahlen_1219, accord COORD 07:34Z) : exactement deux lignes complétées la nomment —
    // son import (sur la ligne de l'import du pouls) et la marque posée avant planspielStarten (sur la ligne `const app = …`)
    const fake = anders.filter(([z]) => z.includes("ohneFakezahlenAn"));
    expect(fake.map(([z]) => (z.includes("import { ohneFakezahlenAn }") ? "import" : z.includes("const app = ") ? "marque" : z))).toEqual(["import", "marque"]);
    const g = "src/modules/planspiel1215/host/planspiel.gen.js";
    expect(lies(g)).not.toMatch(/V2Stadt|v2\/ansicht|v2_ecran_stadt/);   // 18.12 (COORD) : la couche V2 n'entre jamais dans la ville générée ; le Planspiel, lui, régénère planspiel.gen.js à chaque lot (E2…), l'égalité avec P1 n'est plus le bon témoin
  });
  it("la fiche dit son Rückweg, l'index la porte", () => {
    expect(lies("docs/schalter/concept-v2-ecran-stadt-1217.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[V2_ECRAN_STADT]).toBe(true);
  });
});
