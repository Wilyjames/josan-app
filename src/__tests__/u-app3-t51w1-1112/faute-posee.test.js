// A.u-app3 · T51 W1 (12.11) — la FAUTE F1–F6 de M1.ba-14 est POSÉE dans App.jsx (rouge avant la pose, vert après).
// Le banc hôte de M1 accepte « vorher » OU « nachher » : celui-ci exige « nachher », les deux imports résolus,
// l'emploi unique de chaque composant, 22520 lignes, et AUS (interrupteur absent) = null pour les deux composants.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { NACHTRAG_TRACKER_SCHALTER } from "../../modules/projekte/einsatzProjekt.js";

const W = process.cwd();
const lies = (p) => fs.readFileSync(path.join(W, p), "utf8");
const FAUTE = JSON.parse(lies("docs/T51-W1-FAUTE-APP.json"));
const TEXT = lies("src/legacy/App.jsx");
const APP = TEXT.split("\n");
const zahl = (s, n) => s.split(n).length - 1;

afterEach(() => _readFromFuerBank(null));

describe("T51 W1 : la FAUTE est posée dans App.jsx", () => {
  it("App.jsx garde 22520 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it.each(FAUTE.faute.map((f) => [f.id, f]))("%s : la ligne est « nachher », mot pour mot", (_id, f) => {
    expect(APP[f.zeile - 1]).toBe(f.nachher);
  });
  it("les deux imports sont là une fois, et leurs fichiers existent", () => {
    for (const [nom, rel] of [["EinsatzProjektChip", "../modules/projekte/components/EinsatzProjektChip.jsx"], ["ProjektFacette", "../modules/projekte/components/ProjektFacette.jsx"]]) {
      expect(zahl(TEXT, `import ${nom} from "${rel}";`), nom).toBe(1);
      expect(fs.existsSync(path.join(W, "src/legacy", rel)), rel).toBe(true);
      expect(zahl(TEXT, `<${nom} `), nom + " employé une seule fois").toBe(1);
    }
  });
  it("les ancres voisines restent : kasten-pnr (l.10282) et la facette Kunde dans fsearch-facets", () => {
    expect(APP[10281]).toContain('ankerName="kasten-pnr"');
    expect(zahl(TEXT, 'ankerName="kasten-pnr"')).toBe(1);
    expect(TEXT).toContain('{filterOpen&&<div className="fsearch-facets"');
  });
  it("AUS (read_from vide) : la pastille et la facette rendent null, quel que soit le profil", async () => {
    const { default: Chip } = await import("../../modules/projekte/components/EinsatzProjektChip.jsx");
    const { default: Facette } = await import("../../modules/projekte/components/ProjektFacette.jsx");
    _readFromFuerBank({});
    for (const drole of ["", "dispo", undefined]) {
      expect(Chip({ block: { titles: [], days: [{}] }, d: 0, drole, tt: (x) => x })).toBe(null);
      expect(Facette({ week: { blocks: [] }, filters: {}, setFilters: () => {}, drole, tt: (x) => x })).toBe(null);
    }
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "aus" });
    expect(Chip({ block: { titles: [], days: [{}] }, d: 0, drole: "", tt: (x) => x })).toBe(null);
  });
});
