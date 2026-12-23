// ============================================================
//  PLANSPIEL-2 · D1 — lesen/katalog1217.js : la ville sous la clé = les 700 Abläufe du Steuerpult ; AUS = octet.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { lesenKatalog1217, verteilungFuer, passage1216, id1217, KATALOG_1217, KATALOG_1217_SCHALTER } from "../katalog1217.js";
import { lesenAblaeufe } from "../ablaeufe.js";
import { pupitreGen as d1Pupitre } from "../katalogD1Schalter1222.js";
const PULT = d1Pupitre();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le Steuerpult que la ville lit — clé absente = celui de la prod, à l'octet
import V2_1216 from "../ablaeufeV2_1216.gen.json";
import { regelLeserDirekt, regelPaie, regelUi } from "../../__tests__/planspiel-1215-garde/_regeln.js";

const AN = { "netz:profil_verteilung_1207": true, "netz:profil_empfang_1206": true, "netz:profil_teile_1206": true };

describe("D1 · catalogue 1217 pour la ville", () => {
  it("clé AUS littérale ; fichier généré à jour (--check)", () => {
    expect(KATALOG_1217_SCHALTER).toBe("planspiel:katalog_1217_1218");
    expect(() => execFileSync("node", ["scripts/planspiel-1218/katalog1217-bauen.mjs", "--check"], { stdio: "pipe" })).not.toThrow();
  });
  it("AN : la ville lit exactement les 700 Abläufe du Steuerpult (mêmes ids, mêmes pas)", () => {
    const r = lesenAblaeufe({ verteilung: verteilungFuer(true, V2_1216), schalter: AN }, {});
    expect(r.stand.ablaeufe).toBe(700);
    const stadt = r.eintraege.filter((e) => e.art === "ablauf");
    expect(new Set(stadt.map((e) => e.id))).toEqual(new Set(Object.keys(PULT.ablaeufe)));
    const paie = new Set(KATALOG_1217.ablaeufe.filter((a) => a.paie).map((a) => a.id));
    for (const e of stadt) expect(e.von, e.id).toBe(paie.has(e.id) ? 0 : PULT.ablaeufe[e.id].s.length);
    for (const id of paie) expect(PULT.ablaeufe[id].p === 1 || PULT.ablaeufe[id].d === "lohn", id).toBe(true);
    expect(stadt.every((e) => e.schritte.every((s) => typeof s.titel === "string" && s.titel.length > 0))).toBe(true);
  });
  it("AUS : le catalogue d'aujourd'hui, même référence ; sortie identique à l'octet", () => {
    expect(verteilungFuer(false, V2_1216)).toBe(V2_1216);
    expect(verteilungFuer(undefined, V2_1216)).toBe(V2_1216);
    const heute = JSON.stringify(lesenAblaeufe({ verteilung: V2_1216, schalter: AN }, {}));
    expect(JSON.stringify(lesenAblaeufe({ verteilung: verteilungFuer(false, V2_1216), schalter: AN }, {}))).toBe(heute);
  });
  it("table 1216 → 1217 : chaque id 1216 a sa ligne ; « ohne Gegenstück » sans cible inventée", () => {
    const ids = V2_1216.ablaeufe.map((a) => a.id);
    // 23.12.2026 : KATALOG_1217 est la copie figée du 22.12. (clé D1 absente). Les gestes nés depuis n'y sont pas ; chacun est nommé ici
    // et doit avoir sa ligne dans le catalogue du jour, celui que lit la production.
    const SEITHER = [];   // « Vertragsdaten speichern » (20261223181000) est rangé au pas 7 de « Projekt aufsetzen » (20261223652000) : plus d'Ablauf à part
    const HEUTE = JSON.parse(fs.readFileSync("src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json", "utf8"));
    expect(Object.keys(HEUTE.passage).sort()).toEqual([...ids].sort());
    expect([...Object.keys(KATALOG_1217.passage), ...SEITHER].sort()).toEqual([...ids].sort());
    const ziel = new Set(KATALOG_1217.ablaeufe.map((a) => a.id));
    for (const [id, p] of Object.entries(KATALOG_1217.passage)) {
      if (p.nach === null) { expect(KATALOG_1217.ohneGegenstueck, id).toContain(id); expect(p.grund).toBeTruthy(); }
      else { expect(ziel.has(p.nach), id).toBe(true); expect(p.gemeinsam).toBeGreaterThan(0); }
    }
    expect(KATALOG_1217.zaehlung.zugeordnet + KATALOG_1217.zaehlung.ohneGegenstueck).toBe(ids.length - SEITHER.length);
    expect(id1217("d1_app_woche_anlegen")).toBe(passage1216("d1_app_woche_anlegen").nach);
    expect(id1217("D1.abwesenheit.auMahnung")).toBe("D1.abwesenheit.auMahnung");
    expect(id1217("gibt_es_nicht")).toBeNull();
  });
  it("lesenKatalog1217 : état AN / AUS ; paie : titre seul, aucun pas", () => {
    expect(lesenKatalog1217({ an: true }).ablaeufe).toBe(700);
    expect(lesenKatalog1217({}).ablaeufe).toBeNull();
    const paie = KATALOG_1217.ablaeufe.filter((a) => a.paie);
    expect(paie.length).toBeGreaterThan(0);
    expect(paie.every((a) => a.schritte.length === 0 && a.profil === "lohn")).toBe(true);
  });
  it("garde H4 : pur, sans paie ni écran", () => {
    const d = "src/modules/planspiel1215/lesen/katalog1217.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(regelUi(d, src)).toEqual([]);
  });
});
