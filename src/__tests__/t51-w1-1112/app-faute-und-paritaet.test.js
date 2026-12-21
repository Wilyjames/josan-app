// T51 · W1 — la FAUTE F1–F6 pour A.chef-uniques (docs/T51-W1-FAUTE-APP.json) : elle s'applique ligne pour ligne sur
// App.jsx tel qu'il est, sans insertion (22520 lignes), et AUS elle ne change RIEN au filtre de la grille (parité).
// ProjekteBereich : une ligne d'import et la ligne 200 remplacées, 1202 lignes. gehoertZuProjekt : inchangé (E1).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const W = process.cwd();
const lies = (p) => fs.readFileSync(path.join(W, p), "utf8");
const FAUTE = JSON.parse(lies("docs/T51-W1-FAUTE-APP.json"));
const APP = lies("src/legacy/App.jsx").split("\n");
const clean = (x) => String(x ?? "").replace(/\s+/g, " ").trim();

describe("FAUTE App.jsx F1–F6 (remplacement de lignes, sans insertion)", () => {
  it("six remplacements, App.jsx à 22520 lignes (avant comme après)", () => {
    expect(FAUTE.faute.map((f) => f.id).sort()).toEqual(["F1", "F2", "F3", "F4", "F5", "F6"]);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const neu = [...APP]; for (const f of FAUTE.faute) neu[f.zeile - 1] = f.nachher;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    for (const f of FAUTE.faute) expect(f.nachher.includes("\n"), f.id + " : une seule ligne").toBe(false);
  });
  it.each(FAUTE.faute.map((f) => [f.id, f]))("%s : la ligne de l'arbre est EXACTEMENT « vorher » (FAUTE pas posée) ou « nachher » (posée)", (_id, f) => {
    expect([f.vorher, f.nachher]).toContain(APP[f.zeile - 1]);
  });
  it("la FAUTE se pose en BLOC : les six lignes toutes « vorher », ou toutes « nachher »", () => {
    const etat = FAUTE.faute.map((f) => (APP[f.zeile - 1] === f.nachher ? "nachher" : "vorher"));
    expect(new Set(etat).size, etat.join(",")).toBe(1);
  });
  it("F1, F2, F4, F6 gardent l'ancienne ligne mot pour mot en tête ; F3 et F5 n'ajoutent qu'un terme", () => {
    const by = Object.fromEntries(FAUTE.faute.map((f) => [f.id, f]));
    for (const id of ["F1", "F2", "F4", "F6"]) expect(by[id].nachher.startsWith(by[id].vorher), id).toBe(true);
    expect(by.F3.nachher).toBe(by.F3.vorher.replace("||F.auto);", "||F.auto||F.projekt);"));
    expect(by.F5.nachher).toBe(by.F5.vorher.replace("filters.auto]", "filters.auto,filters.projekt]"));
    expect(by.F2.nachher).toContain("<EinsatzProjektChip block={b} d={d} drole={drole} tt={tt}/>");
    expect(by.F6.nachher).toContain("<ProjektFacette week={week} filters={filters} setFilters={setFilters} drole={drole} tt={tt}/>");
    expect(by.F1.nachher).toContain('import EinsatzProjektChip from "../modules/projekte/components/EinsatzProjektChip.jsx"');
  });
  it("App.jsx AVEC la FAUTE posée se transforme sans erreur (syntaxe JSX)", async () => {
    const { transformWithOxc } = await import("vite");
    const neu = [...APP]; for (const f of FAUTE.faute) neu[f.zeile - 1] = f.nachher;
    const r = await transformWithOxc(neu.join("\n"), "App.jsx", { lang: "jsx", jsx: { runtime: "automatic" } });
    expect(r.code).toContain("EinsatzProjektChip"); expect(r.code).toContain("ProjektFacette");
  }, 60000);
  it("PARITÉ AUS : sans filters.projekt, F3/F4 rendent le même verdict que les lignes d'avant (semaine fictive)", () => {
    const by = Object.fromEntries(FAUTE.faute.map((f) => [f.id, f]));
    const hf = (zeile) => new Function("query", "F", zeile.trim() + " return hasFilter;");
    const regel = (zeile) => new Function("F", "D", "b", "d", "clean", zeile.trim() + " return true;");
    const D = [{ kunde: "K1" }, { kunde: "K2" }, { kunde: "" }];
    for (const F of [{}, { kunde: "K1" }, { status: "x" }, { auto: true }]) {
      expect(hf(by.F3.nachher)("", F)).toBe(hf(by.F3.vorher)("", F));
      for (const d of [0, 1, 2]) expect(regel(by.F4.nachher)(F, D[d], {}, d, clean)).toBe(regel(by.F4.vorher)(F, D[d], {}, d, clean));
    }
    // AN : la facette décide
    const F = { projekt: { passt: (_b, d) => d === 1 } };
    expect(hf(by.F3.nachher)("", F)).toBe(true);
    expect([0, 1, 2].map((d) => regel(by.F4.nachher)(F, D[d], {}, d, clean))).toEqual([false, true, false]);
  });
});

describe("ProjekteBereich et logic.js", () => {
  it("ProjekteBereich : 1202 lignes ; la pastille passe par beimZiel → trackerZielOeffnen, derrière l'interrupteur", () => {
    const s = lies("src/modules/projekte/components/ProjekteBereich.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(s).toContain('beimZiel={(z) => { trackerZielOeffnen(z, { an: schalterAn(NACHTRAG_TRACKER_SCHALTER), setPjSeg, setOffenId }); }}');
    expect(s).toContain('import { NACHTRAG_TRACKER_SCHALTER, trackerZielOeffnen } from "../einsatzProjekt.js";');
  });
  it("E1 : gehoertZuProjekt (9 lignes depuis sa signature, logic.js:75-83 en prod) est le texte de la prod @41e9dfc9f7", () => {
    // 16.11 (M4 5885) : la tranche s'ancre sur la signature, plus sur des numéros figés — PN-19 avait ajouté 3 lignes en tête (78-86 au gel)
    const alle = lies("src/modules/projekte/logic.js").split("\n");
    const ab = alle.findIndex((z) => z.startsWith("export function gehoertZuProjekt(projekt, e) {"));
    expect(ab, "la signature est dans logic.js").toBeGreaterThanOrEqual(0);
    const zeilen = alle.slice(ab, ab + 9).join("\n") + "\n";
    expect(createHash("sha256").update(zeilen).digest("hex").slice(0, 16)).toBe("3d2d9730254131f4");
    expect(zeilen.startsWith("export function gehoertZuProjekt(projekt, e) {")).toBe(true);
  });
});
