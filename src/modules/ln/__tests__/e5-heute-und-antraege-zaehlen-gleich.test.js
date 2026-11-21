// ============================================================
//  05.11.2026 · Lot E5 (décision 4b) — « Heute » et « Anträge » de l'app du
//  salarié disent le MÊME nombre de Leistungsnachweise manquants.
//  Avant : Heute = lnFehltFuerMa (haken du plan, passé strict), Anträge =
//  lnBilanz(lnEintraege).offen (rec state:ln, jour même, Anträge absents de
//  `data` du portail) → 1 contre 2 sur les mêmes données.
//  DONNÉES INVENTÉES (« Berta Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs"; import { mitN148Delta, N148_QUELLE } from "../../../__tests__/_n148-quelle-delta.js";
import { lnEintraege, lnBilanz, lnFehltFuerMa, lnOffenFuerMa } from "../logic.js";

const MONTAG = new Date(2026, 10, 2);
const tag = (x = {}) => ({ uhrzeit: "07:00-15:30", kunde: "Muster Bahn", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", ...x });
const week = {
  tag: "02.11-08.11.26", monday: MONTAG.toISOString(),
  blocks: [{ titles: ["Musterstrecke", "Musterstrecke", "Musterstrecke", "Musterstrecke", "Musterstrecke", "", ""],
    days: [tag(), tag(), tag(), tag(), tag(), {}, {}],
    pers: [{ perDay: [0, 1, 2, 3, 4].map(() => ({ gemeldet: "Berta Muster", funktion: "150 SA" })) }] }],
};
const HEUTE = new Date(2026, 10, 4, 12, 0);
const KRANK = [{ id: "a1", name: "Berta Muster", typ: "krank", von: "2026-11-03", bis: "2026-11-03", status: "genehmigt" }];
const NAME = "Berta Muster";

// Ce que chaque écran calcule désormais, sur les mêmes entrées.
const heute = (data, lnState, antraege) => lnOffenFuerMa({ data, name: NAME, lnState, antraege, heute: HEUTE }).length;
const antraegeSchirm = (data, lnState, antraege) => lnBilanz(lnEintraege(data, NAME, lnState, { heute: HEUTE, antraege })).offen;

describe("E5 · 4b — un seul compte des LN manquants", () => {
  const FAELLE = [
    ["rien de déposé", {}, null],
    ["Krank genehmigt passé à côté du monde", {}, KRANK],
    ["un LN déposé (eingereicht) ne manque plus", { "02.11-08.11.26|0|0": { st: "hochgeladen", fileId: "f" } }, KRANK],
    ["un LN refusé manque encore", { "02.11-08.11.26|0|0": { st: "abgelehnt", motiv: "unleserlich" } }, null],
    ["un LN accepté ne manque plus", { "02.11-08.11.26|0|2": { st: "geprueft" } }, null],
  ];
  for (const [titel, lnState, antraege] of FAELLE) {
    it(titel + " : Heute = Anträge", () => {
      expect(heute({ weeks: [week] }, lnState, antraege)).toBe(antraegeSchirm({ weeks: [week] }, lnState, antraege));
    });
  }

  it("le cas mesuré : l'ancienne règle de Heute disait 1, Anträge 2 — désormais 2 et 2", () => {
    // 07.11 ln-nur-bestaetigt (recalage nommé, décision Proprietaire B w1zj) : à 12:00 le 04 n'est pas fini (07:00-15:30) :
    // les deux écrans disent 1, ensemble — la règle E5 (un seul compte) tient.
    expect(lnFehltFuerMa({ weeks: [week], name: NAME, heute: HEUTE, antraege: KRANK }).length).toBe(1);
    expect(heute({ weeks: [week] }, {}, KRANK)).toBe(1);
    expect(antraegeSchirm({ weeks: [week] }, {}, KRANK)).toBe(1);
  });

  it("la forme garde ce que la bannière et lnZiel lisent", () => {
    const [f] = lnOffenFuerMa({ data: { weeks: [week] }, name: NAME, lnState: {}, heute: HEUTE });
    expect(f).toMatchObject({ weekTag: "02.11-08.11.26", tag: 0, block: 0, datum: "2026-11-02", baustelle: "Musterstrecke" });
  });

  it("les deux écrans branchent la même source (App.jsx, SakraLnBereich)", () => {
    const app = mitN148Delta(readFileSync("src/legacy/App.jsx", "utf8"), N148_QUELLE.filter((d) => d.neu.includes("useMaLnOffen(")));   // alignement n°148 (M3 q9r8) : delta NOMMÉ, strict
    expect(app).not.toMatch(/lnFehltFuerMa\(/);
    expect(app).toContain("const lnFehlt=useMaLnOffen({data,name,antraege})||[];");
    expect(app).toContain("lnFehlt={maLnOffen}");
    expect(app).toContain("onSync={lnSync} nurLesen={nurLesen} antraege={antraege}");
    const hooks = readFileSync("src/modules/ln/hooks.js", "utf8");
    expect(hooks).toMatch(/useMaLnOffen[\s\S]*lnOffenFuerMa\(/);
    // Recalage nommé (lot ln-grund-angleich, m-L2 C.rel-dt u468) : la même source, désormais avec l'instant vivant `heute: jetzt`.
    expect(hooks).toContain("lnEintraege(data, name, lnState, { antraege, heute: jetzt })");
    expect(readFileSync("src/modules/ln/components/SakraLnBereich.jsx", "utf8")).toContain("useSakraLn(data, name, { onSync, antraege })");
  });
});
