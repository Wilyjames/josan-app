// ============================================================
//  M8 · 22.11.2026 · lot demo-akte-semis — CONTRE-BANC : HORS DU MODE DÉMO, RIEN NE CHANGE.
//
//  La correction ne vit que dans src/lib/demo/dokumente.demodata.js. Deux preuves :
//   ① le fichier n'est atteint que par le semis de démo : importé par demoWeltOktober.js seul, lui-même chargé
//     par App.jsx aux deux seuls endroits qui sèment la démo (l'effet « Charge la DÉMO en local » et le bouton
//     « Demo laden ») ;
//   ② même atteint avec DEMO = faux (storage.js : le bouton « Demo laden » sur un magasin réel), il garde le
//     garde d'avant à l'octet : une ablage qui porte un document, de quelque origine, ne reçoit RIEN — aucune
//     Akte consolidée, aucun brouillon, aucune libération — et la phrase est celle de 6fbf1afa6a.
//  Vert sur 6fbf1afa6a ET après la correction.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, relative } from "node:path";
import process from "node:process";

const H = vi.hoisted(() => ({ liste: [], aufrufe: [] }));
vi.mock("../../lib/dokument/ablage.js", () => ({
  dokumentAblage: {
    liste: async () => H.liste,
    entwurfAnlegen: async (...a) => { H.aufrufe.push(["entwurfAnlegen", a]); return { dokument: { id: "x" } }; },
    freigeben: async (...a) => { H.aufrufe.push(["freigeben", a]); return {}; },
    nachfuehren: async (...a) => { H.aufrufe.push(["nachfuehren", a]); return {}; },
  },
}));
vi.mock("../../modules/projekte/repository.js", () => ({
  aktenRepository: { konsolidieren: async (...a) => { H.aufrufe.push(["konsolidieren", a]); return { eintrag: { nummer: "AKTE-X" } }; } },
}));

import { setDemo } from "../../lib/storage.js";
import { demoData } from "../../lib/demoData.js";
import { lageVon } from "../../lib/demoWeltOktober.js";
import { seede } from "../../lib/demo/dokumente.demodata.js";

const PLAN_DOK = { id: "dok-1abc", vorlage: "baustellen-checkliste", baustelle: "16.11-22.11.26|0", anr: "A-2291", akte: null, erstelltVon: "Wochenplan" };
const SAAT_DOK = { id: "dok-demo-checkliste-AKTE-2026-0002-A-2291", vorlage: "baustellen-checkliste", erstelltVon: "Demo" };

beforeEach(() => { H.aufrufe.length = 0; setDemo(false); });
afterAll(() => setDemo(false));

describe("hors démo (DEMO = faux) : le garde d'avant, à l'octet, aucune écriture", () => {
  it("une pièce du plan dans l'ablage : rien n'est semé, rien n'est écrit", async () => {
    H.liste = [PLAN_DOK];
    expect(await seede(lageVon(demoData()))).toBe("1 Dokument(e) schon vorhanden: nichts gesät");
    expect(H.aufrufe).toEqual([]);
  });
  it("une pièce de semis et une pièce du plan : même phrase qu'avant, aucune écriture", async () => {
    H.liste = [PLAN_DOK, SAAT_DOK];
    expect(await seede(lageVon(demoData()))).toBe("2 Dokument(e) schon vorhanden: nichts gesät");
    expect(H.aufrufe).toEqual([]);
  });
  it("ablage illisible : la phrase d'avant", async () => {
    H.liste = null;
    expect(await seede(lageVon(demoData()))).toBe("Dokumentenablage nicht gelesen: nichts gesät");
    expect(H.aufrufe).toEqual([]);
  });
});

describe("le fichier n'est atteint que par le semis de démo", () => {
  const SRC = join(process.cwd(), "src");
  const alle = [];
  const lauf = (dir) => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") lauf(p); } else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) alle.push(p); } };
  lauf(SRC);
  const importeure = (name) => alle.filter((p) => new RegExp(`import\\([^)]*${name.replace(".", "\\.")}|from\\s+["'][^"']*${name.replace(".", "\\.")}["']`).test(readFileSync(p, "utf8")))
    .map((p) => relative(SRC, p)).sort();
  it("dokumente.demodata.js : importé par demoWeltOktober.js seul", () => {
    expect(importeure("demo/dokumente.demodata.js")).toEqual(["lib/demoWeltOktober.js"]);
  });
  it("demoWeltOktober.js : chargé par App.jsx seul, dans les deux semis de démo", () => {
    expect(importeure("demoWeltOktober.js")).toEqual(["legacy/App.jsx"]);
    const app = readFileSync(join(SRC, "legacy/App.jsx"), "utf8").split("\n");
    const orte = app.map((z, i) => (z.includes("demoWeltOktober.js") ? i : -1)).filter((i) => i >= 0);
    expect(orte.length).toBe(2);
    for (const i of orte) {
      const davor = app.slice(Math.max(0, i - 80), i).join("\n");
      expect(/if\(!\(demoOn\|\|\(account&&account\.__devDemo\)\)\|\|data\)return;|const useDemo=async\(\)=>/.test(davor), `App.jsx l. ${i + 1}`).toBe(true);
    }
  });
});
