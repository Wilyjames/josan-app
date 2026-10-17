// ============================================================
//  BANC · Wortlaut 456 ③ (08.10.2026) — « après l'effacement d'une ligne de
//  personne, les rangées suivantes se réindexent avec leur cascade
//  (confirmations, chat), comme dupB et delB ».
//
//  UNITÉ : la règle pure (lib/schichtSpeicher.js). CÂBLAGE : le geste
//  `delPersonenZeile` d'App.jsx et la porte `zeileEntfernt` du repository
//  des Bestätigungen l'appellent, après le splice, avec leur trace.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { bisNaechsteMethode } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { nachZeilenLoeschungReindexieren, DUPLIKATION_SCHICHT_SPEICHER } from "../schichtSpeicher.js";
import { DUPLIKATION_SCHICHT_SPEICHER as AUS_DER_KASKADE } from "../baustelleCascade.js";

const W = "2026-W41";
const conf = () => ({
  [`${W}_Anna`]: { schichten: { "b1:t0:p0": { s: "bestaetigt" }, "b1:t1:p0": { s: "bestaetigt" } } },
  [`${W}_Bert`]: { schichten: { "b1:t0:p1": { s: "bestaetigt" } } },
  [`${W}_Cora`]: { schichten: { "b1:t0:p2": { s: "bestaetigt" }, "b0:t0:p2": { s: "offen" }, "b1:t0": { s: "x" } } },
  [`2026-W40_Cora`]: { schichten: { "b1:t0:p2": { s: "bestaetigt" } } },
});

describe("UNITÉ · la rangée effacée part, les suivantes remontent, rien d'autre ne bouge", () => {
  const r = nachZeilenLoeschungReindexieren({ weekTag: W, speicher: { "state:conf2": conf() } }, 1, 1);
  const c = r.speicher["state:conf2"];
  it("p < pi ne bouge pas", () => {
    expect(c[`${W}_Anna`].schichten).toEqual({ "b1:t0:p0": { s: "bestaetigt" }, "b1:t1:p0": { s: "bestaetigt" } });
  });
  it("p === pi est retirée : sa confirmation ne glisse sur personne", () => {
    expect(c[`${W}_Bert`].schichten).toEqual({});
  });
  it("p > pi remonte d'un cran", () => {
    expect(c[`${W}_Cora`].schichten["b1:t0:p1"]).toEqual({ s: "bestaetigt" });
    expect(c[`${W}_Cora`].schichten["b1:t0:p2"]).toBeUndefined();
  });
  it("un autre Kasten, une clé sans rangée et une autre semaine restent intacts", () => {
    expect(c[`${W}_Cora`].schichten["b0:t0:p2"]).toEqual({ s: "offen" });
    expect(c[`${W}_Cora`].schichten["b1:t0"]).toEqual({ s: "x" });
    expect(c["2026-W40_Cora"].schichten).toEqual({ "b1:t0:p2": { s: "bestaetigt" } });
  });
  it("le compte est rendu, et le magasin changé est nommé", () => {
    expect(r.zahl).toEqual({ verschoben: 1, entfernt: 1 });
    expect(r.geaendert).toEqual(["state:conf2"]);
  });
  it("un enregistrement qui nomme sa Schicht (`schichtKey`) suit la même règle", () => {
    const d = { [`${W}_Cora`]: { schichten: { "b1:t2:p3": { schichtKey: "b1:t2:p3", status: "nicht_durchgefuehrt" } } } };
    const r2 = nachZeilenLoeschungReindexieren({ weekTag: W, speicher: { "state:durchfuehrung": d } }, 1, 0);
    expect(r2.speicher["state:durchfuehrung"][`${W}_Cora`].schichten["b1:t2:p2"]).toEqual({ schichtKey: "b1:t2:p2", status: "nicht_durchgefuehrt" });
  });
  it("un magasin inconnu, un appel sans semaine ou sans rangée ne changent rien", () => {
    const fremd = { "state:ln": { [`${W}|1|0`]: { a: 1 } } };
    expect(nachZeilenLoeschungReindexieren({ weekTag: W, speicher: fremd }, 1, 0)).toEqual({ speicher: fremd, zahl: { verschoben: 0, entfernt: 0 }, geaendert: [] });
    expect(nachZeilenLoeschungReindexieren({ weekTag: "", speicher: { "state:conf2": conf() } }, 1, 0).geaendert).toEqual([]);
    expect(nachZeilenLoeschungReindexieren({ weekTag: W, speicher: { "state:conf2": conf() } }, 1, -1).geaendert).toEqual([]);
  });
  it("une seule liste des magasins : la cascade réexporte celle du module léger", () => {
    expect(AUS_DER_KASKADE).toBe(DUPLIKATION_SCHICHT_SPEICHER);
  });
});

const lis = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
describe("CÂBLAGE · le geste et la porte", () => {
  const APP = lis("src/legacy/App.jsx");
  const i0 = APP.indexOf("const delPersonenZeile=async(bi,pi)=>");
  const corps = APP.slice(i0, APP.indexOf("const addP=(bi,d)=>", i0));
  it("après le splice, delPersonenZeile réindexe Bestätigungen et Durchführung", () => {
    const sp = corps.indexOf("splice(pi,1)");
    // 08.10.2026 · LAUF 3 (Gate Sweep G2) : le motif demandé à l'écran voyage
    // jusqu'à la porte, et un refus de la porte se dit (il lève dans le bloc
    // dont le catch affiche le toast d'erreur).
    expect(corps.indexOf("bestaetigungRepository.zeileEntfernt(tagW,bi,pi,zeileGrund)")).toBeGreaterThan(sp);
    expect(corps).toMatch(/if\(rb&&rb\.refus\)throw new Error/);
    expect(corps.indexOf("nachZeilenLoeschungReindexieren({weekTag:tagW")).toBeGreaterThan(sp);
    expect(corps).toContain('sSeriell("state:durchfuehrung"');
  });
  it("un échec se dit, il ne se tait pas", () => {
    expect(corps).toMatch(/catch\(e\)\{console\.warn\("\[plan\] zeile-reindex",e\);\s*toast\(/);
  });
  it("la porte du repository lit la règle pure et laisse sa trace", () => {
    const R = lis("src/modules/bestaetigung/repository.js");
    const j = R.indexOf("async zeileEntfernt(tag, bi, pi, grund");
    expect(j).toBeGreaterThan(0);
    const k = bisNaechsteMethode(R, j);
    expect(k).toContain("nachZeilenLoeschungReindexieren");
    expect(k).toContain('aktion: "bestaetigungen_verschoben"');
  });
  it("la porte refuse d'effacer une réponse sans motif, et ne refuse pas un simple décalage (08.10, Gate Sweep G2)", () => {
    const R = lis("src/modules/bestaetigung/repository.js");
    const k = R.slice(R.indexOf("async zeileEntfernt(tag, bi, pi, grund"));
    const refus = k.indexOf('if (r.zahl.entfernt && !sauberGrund) return { ...r.zahl, refus: "ohne_grund" }');
    expect(refus).toBeGreaterThan(0);
    // le refus tombe AVANT l'écriture : rien n'est écrit sans motif
    expect(refus).toBeLessThan(k.indexOf("await sSet(CONF2_KEY"));
  });
});
