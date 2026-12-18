// ============================================================
//  V2 · ÉCRANS · couche de la ville du Planspiel (plan 1217, fenêtre V2) : clé AUS rien ; AN la couche allumée par défaut,
//  mêmes ids que Lage / Wochenplan / Krise, entrées « Was wäre, wenn? » selon leurs clés ; montage sans ligne de plus ;
//  la ville générée intouchée. Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ECRAN_STADT, V2_ECRAN_DOSSIER, V2_ECRAN_KRISE } from "../schalter.js";
import { V2StadtSchicht } from "../V2StadtSchicht.jsx";
import { referenzVerdikte } from "../tranche172.js";
import { kriseBild } from "../krise.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const basis = (p) => execFileSync("git", ["show", `5c0eafa262:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const WC = (s) => (s.match(/\n/g) || []).length;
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
  it("montage : PlanspielTor.jsx sans ligne de plus ; planspiel.gen.js identique à la base", () => {
    const p = "src/modules/planspiel1215/host/PlanspielTor.jsx";
    expect(WC(lies(p))).toBe(WC(basis(p)));
    expect(lies(p)).toContain("<V2StadtTor />");
    const g = "src/modules/planspiel1215/host/planspiel.gen.js";
    expect(lies(g) === basis(g)).toBe(true);
  });
  it("la fiche dit son Rückweg, l'index la porte", () => {
    expect(lies("docs/schalter/concept-v2-ecran-stadt-1217.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[V2_ECRAN_STADT]).toBe(true);
  });
});
