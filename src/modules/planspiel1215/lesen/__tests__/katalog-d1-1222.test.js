// C2-ROUGES-SUITE p14 (22.12.2026) — fix:planspiel_katalog_d1_1222 : D1 réassemblé (488 gestes) → catalogue 1217 (705) et pupitre
// d'aujourd'hui sous AN ; AUS = les fichiers d'hier (prod h87 88d03b4bd2), À L'OCTET. Fiche docs/schalter/fix-planspiel-katalog-d1-1222.md.
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { wily } from "../../../../../scripts/wily-1224/regel.mjs";
import { fileURLToPath } from "node:url";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { KATALOG_D1_SCHALTER, katalogD1An, katalog1217Roh, pupitreGen, KATALOG_D1_QUELLEN as Q } from "../katalogD1Schalter1222.js";
import { KATALOG_1217, lesenKatalog1217, katalog1217Angereichert } from "../katalog1217.js";
import { katalogFluesse } from "../../host/fluss1221.js";
import { DOMAENEN } from "../pupitre.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const an = () => schalterLeserSetzen(() => ({ [KATALOG_D1_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("fix:planspiel_katalog_d1_1222", () => {
  it("la clé : absente, « aus », carte illisible → AUS ; « an » (casse, espaces) → AN", () => {
    expect(KATALOG_D1_SCHALTER).toBe("fix:planspiel_katalog_d1_1222");
    expect(katalogD1An()).toBe(false);
    expect(katalogD1An(() => ({}))).toBe(false);
    expect(katalogD1An(() => ({ [KATALOG_D1_SCHALTER]: "aus" }))).toBe(false);
    expect(katalogD1An(() => ({ [KATALOG_D1_SCHALTER]: "ein" }))).toBe(false);
    expect(katalogD1An(() => { throw new Error("x"); })).toBe(false);
    expect(katalogD1An(() => ({ [KATALOG_D1_SCHALTER]: " AN " }))).toBe(true);
  });
  it("les fichiers d'hier sont gelés À L'OCTET (empreintes de prod h87)", () => {
    // WILY-1224 (ordre du Chef, 24.12.) : la copie gelée se lit au commit d'avant (même empreinte) ; le fichier vivant est elle, au nom de l'assistant près
    for (const [datei, h] of [["ablaeufeKatalog1217.gestern-1222.json", "ebaaa352d4b5cdc3564216fc29df748f472ca642e1b6b0c72d2afd46e5af2474"], ["pupitre.gestern-1222.json", "4b2692b557f45767749553a4a152465f1a747956da1cb168765aecd1e26b1c80"]]) {
      const alt = execFileSync("git", ["show", `17b8c7e6cc5:src/modules/planspiel1215/lesen/${datei}`], { encoding: "utf8", maxBuffer: 1 << 26 });
      expect(createHash("sha256").update(alt).digest("hex"), datei).toBe(h);
      expect(lies(`../${datei}`) === alt.replace(/"(?:[^"\\]|\\.)*"/g, (m) => (m.includes("Josan") ? wily(m, "x.json") : m)), datei).toBe(true);
    }
    expect(Q.K1217_GESTERN.zahl).toBe(700);
  });
  it("AUS (défaut) : catalogue et pupitre d'hier, mêmes références à chaque appel ; le Planspiel est celui d'hier", () => {
    expect(katalog1217Roh()).toBe(Q.K1217_GESTERN);
    expect(pupitreGen()).toBe(Q.PUPITRE_GESTERN);
    expect(katalog1217Roh()).toBe(katalog1217Roh());
    const l = lesenKatalog1217({ an: true });
    expect(l.quelle).toBe("docs/ablaeufe-1217/KATALOG.json (700, Steuerpult)");
    expect(l.ablaeufe).toBe(700);
    expect(KATALOG_1217.zahl).toBe(700);
    expect(katalog1217Angereichert().ablaeufe).toHaveLength(Q.K1217_GESTERN.ablaeufe.length);
    expect(katalog1217Angereichert()).toBe(katalog1217Angereichert());
    expect(katalogFluesse().ablaeufe).toBe(Object.keys(Q.PUPITRE_GESTERN.ablaeufe).length);
    expect(katalogFluesse()).toBe(katalogFluesse(Q.PUPITRE_GESTERN));
  });
  it("AN : catalogue (705) et pupitre d'aujourd'hui ; KATALOG_1217 reste l'objet d'hier (même référence)", () => {
    const vorher = KATALOG_1217;
    an();
    expect(katalog1217Roh()).toBe(Q.K1217_NEU);
    expect(pupitreGen()).toBe(Q.PUPITRE_NEU);
    expect(Q.K1217_NEU.zahl).toBe(705);
    const l = lesenKatalog1217({ an: true });
    expect(l.quelle).toBe("docs/ablaeufe-1217/KATALOG.json (705, Steuerpult)");
    expect(l.ablaeufe).toBe(705);
    expect(katalog1217Angereichert().ablaeufe).toHaveLength(Q.K1217_NEU.ablaeufe.length);
    expect(katalogFluesse().ablaeufe).toBe(Object.keys(Q.PUPITRE_NEU.ablaeufe).length);
    expect(KATALOG_1217).toBe(vorher);
  });
  it("AN ≠ AUS seulement par D1 : chaque Ablauf d'hier existe aujourd'hui, les 5 nouveaux sont en plus", () => {
    const alt = new Set(Q.K1217_GESTERN.ablaeufe.map((a) => a.id));
    const neu = new Set(Q.K1217_NEU.ablaeufe.map((a) => a.id));
    for (const id of alt) expect(neu.has(id), id).toBe(true);
    expect([...neu].filter((id) => !alt.has(id))).toHaveLength(Q.K1217_NEU.zahl - Q.K1217_GESTERN.zahl);
  });
  it("AN : le relevé d'aujourd'hui garde les invariants du pupitre (domaine connu, plafonds 0–4, zahl = Abläufe) ; 5 Abläufe de plus, rien de retiré", () => {
    const N = Q.PUPITRE_NEU, G = Q.PUPITRE_GESTERN;
    expect(N.zahl).toBe(Object.keys(N.ablaeufe).length);
    expect(N.zahl).toBe(705);
    for (const [id, a] of Object.entries(N.ablaeufe)) {
      expect([...DOMAENEN, "lohn"], id).toContain(a.d);
      for (const st of a.s) { expect(st[2], id).toBeGreaterThanOrEqual(0); expect(st[2], id).toBeLessThanOrEqual(4); }
    }
    const neu = Object.keys(N.ablaeufe).filter((id) => !G.ablaeufe[id]);
    expect(neu.sort()).toEqual(["D1.app.demoLadenModule", "D1.bestaetigung.erinnerungMitteilungenAblegen", "D1.bestaetigung.wochenprojektionSetzen", "D1.projekte.planLvGlockeSenden", "D1.stammdaten.wochenkontingentSetzen"]);
    for (const id of neu) expect(N.ablaeufe[id].s.every((st) => st[2] === 1), id).toBe(true);
    expect(Object.keys(G.ablaeufe).filter((id) => !N.ablaeufe[id])).toEqual([]);
  });
  it("Rückweg : la clé retirée → retour immédiat aux fichiers d'hier", () => {
    an(); expect(katalog1217Roh()).toBe(Q.K1217_NEU);
    schalterLeserSetzen(null); expect(katalog1217Roh()).toBe(Q.K1217_GESTERN);
    expect(lesenKatalog1217({ an: true }).ablaeufe).toBe(700);
  });
});
