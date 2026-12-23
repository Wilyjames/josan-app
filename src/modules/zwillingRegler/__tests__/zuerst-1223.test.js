// S5-LAGE 23.12 — la Kette montre d'abord ce qui est lu (leitstand/zuerst1223.js). Noms inventés.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { zuerstFuer, zuerstLesen, zuerstLeeren } from "../leitstand/zuerst1223.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { kettenAnfang } from "../leitstandPremium/KetteZuerst.jsx";
import { dGlieder } from "../leitstandPremium/KetteKopf.jsx";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import * as W from "./hotfix-kette-1213.welt.js";

const warte = () => new Promise((r) => setTimeout(r, 5));
const karte = (k) => schalterLeserSetzen(() => k);
const O = (x = {}) => ({ an: () => true, abwarten: async () => [], gefallen: () => [], jetzt: () => "2026-12-23T10:00:00.000Z", ...x });
beforeEach(() => { zuerstLeeren(); karte({ "fix:lesung_vollstaendig_1222": "an" }); });

describe("zuerst1223", () => {
  it("AUS : null, rien n'est regardé", () => { expect(zuerstFuer("2026-12-23", "chefin", O({ an: () => false }))).toBeNull(); });
  it("la même promesse, rendue telle quelle ; montré dès que semaines, projets et confirmations sont là", async () => {
    let frei; const welt = new Promise((r) => { frei = r; }); const z = zuerstFuer("2026-12-23", "chefin", O({ abwarten: () => welt }));
    const p = Promise.resolve([{ tag: "a" }]); expect(z("weeks", p)).toBe(p); await warte(); expect(zuerstLesen("2026-12-23", "chefin")).toBeNull();
    z("lv", Promise.resolve({ projekte: [] })); await warte(); expect(zuerstLesen("2026-12-23", "chefin")).toBeNull();   // les confirmations manquent encore
    frei([]); await warte(); expect(zuerstLesen("2026-12-23", "chefin")).toEqual({ weeks: [{ tag: "a" }], projekte: [], stand: "2026-12-23T10:00:00.000Z" });
    expect(zuerstLesen("2026-12-23", "master")).toBeNull();   // jamais sous un autre profil
  });
  it.each([
    ["semaines tombées", null, { projekte: [] }, {}],
    ["projets tombés", [{}], null, {}],
    ["une semaine manque", [{}], { projekte: [] }, { gefallen: () => ["2026-12-14"] }],
    ["confirmations absentes", [{}], { projekte: [] }, { abwarten: async () => ["Bestätigungen"] }],
  ])("%s : rien n'est montré d'avance", async (_, weeks, lv, x) => {
    const z = zuerstFuer("2026-12-23", "chefin", O(x)); z("weeks", Promise.resolve(weeks)); z("lv", Promise.resolve(lv)); await warte();
    expect(zuerstLesen("2026-12-23", "chefin")).toBeNull();
  });

  it.each([["clés d'hier", []], ["clés de la production", ["fix:stundenkette_wahrheit_1213", "hotfix:chiffres_1216", "hotfix:chiffres_lage_1215", "fix:kette_ln_schirm_1223"]]])("les étapes 1 à 3 montrées d'avance sont celles de l'écran fini (%s)", (_, an) => {
    karte(Object.fromEntries(["fix:lesung_vollstaendig_1222", ...an].map((k) => [k, "an"])));
    setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({});
    const weeks = W.wochen(), stand = W.JETZT, e = W.erfasst();
    const ganz = leitstandRechnen({ weeks, projekte: [], stand, lnState: W.lnState(), istState: e.ist || null, wahr: { durch: e.durch || null, ist: e.ist || null, anwesen: e.anwesen || null }, soll: null, historie: null, fristen: null, quellen: {} }, [], W.HEUTE, "woche");
    const vor = kettenAnfang({ weeks, projekte: [], stand }, W.HEUTE), fertig = dGlieder(ganz.kette);
    expect(vor.glieder).toHaveLength(7);
    expect(vor.glieder.slice(0, 3).map((g) => [g.name, g.gross])).toEqual(fertig.slice(0, 3).map((g) => [g.name, g.gross]));
    expect(vor.glieder[0].gross).toMatch(/[1-9]/); expect(vor.ganz).toEqual(ganz.ganz);
    for (const g of vor.glieder.slice(3)) { expect(g.gross).toBe("wird geladen"); expect(g.stand).toBe("ungemessen"); }   // jamais un 0
  });
  afterAll(() => { setBestaetigungsTor(null); setDurchfuehrung({}); schalterLeserSetzen(null); });
});
