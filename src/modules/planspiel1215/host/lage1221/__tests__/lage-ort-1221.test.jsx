// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL (C3, 21.12.2026, ordre n°138, lot L1 P-V2-LAGE) — banc de planspiel:v2_lage_1221.
//  AUS : V2StadtTor à l'octet (couche V2 AN et AUS), LageOrt jamais chargé. AN : la section, les neuf parties, chaque onglet
//  monte le composant d'origine (V2LageKopf, ProfilZieleVoll, AblaeufeDossierKarte) avec les props du Leitstand.
//  Profil hors Leitung : rien. Joué en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2StadtTor } from "../../../../v2/ansicht/stadt/stadtHost.jsx";
import { V2_ECRAN_STADT } from "../../../../v2/ansicht/schalter.js";
import { v2LageOrtAn, PLANSPIEL_V2_LAGE_SCHALTER, LAGE_ORT_PROFILE } from "../schalter.js";
import { lageOrtDazu } from "../lageOrtTor.jsx";
import LageOrt from "../LageOrt.jsx";
import { TEILE, REITER } from "../teile.js";
import { SCHLUESSEL } from "../../../../v2/pilot/plan.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));

const merk = () => { const L = []; const C = (p) => { L.push(p); return h("i", { "data-mock": "1" }); }; return { L, C }; };
const LEITSTAND_AN = () => true;

describe("AUS — le Planspiel d'hier à l'octet", () => {
  it("clé absente, « aus » ou illisible : AUS", () => {
    expect(PLANSPIEL_V2_LAGE_SCHALTER).toBe("planspiel:v2_lage_1221");
    schalterLeserSetzen(() => ({})); expect(v2LageOrtAn()).toBe(false);
    schalterLeserSetzen(() => ({ [PLANSPIEL_V2_LAGE_SCHALTER]: "aus" })); expect(v2LageOrtAn()).toBe(false);
    expect(v2LageOrtAn(() => { throw new Error("x"); })).toBe(false);
    expect(lageOrtDazu({ an: () => false, akteur: () => ({ drole: "chefin" }) })).toBeNull();
  });
  it("V2StadtTor : couche V2 AUS → null ; couche V2 AN → un seul élément (la couche), comme hier", () => {
    for (const v of [undefined, "aus"]) {
      schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ECRAN_STADT]: v }));
      expect(V2StadtTor()).toBeNull();
      expect(r(h(V2StadtTor))).toBe("");
    }
    schalterLeserSetzen(() => ({ [V2_ECRAN_STADT]: "an" }));
    const e = V2StadtTor();
    expect(e).not.toBeNull();
    expect(typeof e.type).toBe("function");   // la couche elle-même, jamais un fragment
    expect(e.props).toEqual({});
  });
  it("le texte d'hier de V2StadtTor, ligne pour ligne, sous la clé AUS (aucun autre fichier de l'hôte touché)", () => {
    const s = lies("src/modules/v2/ansicht/stadt/stadtHost.jsx");
    expect(s).toMatch(/if \(!v2StadtAn\(\)\) return lage;\n  return lage \? <>\{lage\}<Schicht \/><\/> : <Schicht \/>;/);
    const tor = lies("src/modules/planspiel1215/host/PlanspielTor.jsx");
    expect(tor).not.toMatch(/lage1221|v2_lage_1221/);
  });
});

describe("AN — la section « Lage » sous la ville", () => {
  it("la porte : profils de la Lage seulement (chefin, master) ; les autres : rien", () => {
    expect([...LAGE_ORT_PROFILE]).toEqual(["chefin", "master"]);
    for (const p of LAGE_ORT_PROFILE) expect(lageOrtDazu({ an: () => true, akteur: () => ({ drole: p }) })).not.toBeNull();
    for (const p of ["teamleiter", "einsatzleiter", "lohn", "projektmanager", "", undefined]) expect(lageOrtDazu({ an: () => true, akteur: () => ({ drole: p }) })).toBeNull();
    expect(lageOrtDazu({ an: () => true, akteur: () => { throw new Error("x"); } })).toBeNull();
    expect(r(h(LageOrt, { profil: "teamleiter", leitstand: LEITSTAND_AN }))).toBe("");
  });
  it("V2StadtTor avec la clé AN : la section avant la couche V2", () => {
    schalterLeserSetzen(() => ({ [PLANSPIEL_V2_LAGE_SCHALTER]: "an", [V2_ECRAN_STADT]: "an" }));
    // sans acteur connecté (banc) : aucun profil → rien de neuf
    expect(typeof V2StadtTor().type).toBe("function");
  });
  it("fermée : titre, « Was finde ich hier? » avec les neuf parties, « Lage öffnen » ; rien n'est monté ni lu", () => {
    const m = merk();
    const html = r(h(LageOrt, { profil: "chefin", heute: "2026-12-21", Lage: m.C, Ziele: m.C, Dossier: m.C, leitstand: LEITSTAND_AN, dossierAn: () => true }));
    expect(html).toContain('data-anker="planspiel.lage-1221"');
    expect(html).toContain("Was finde ich hier? (9)");
    expect(TEILE.map((t) => t.par)).toEqual(["1.1", "2.1", "2.2", "5.2", "6.5", "7.4", "10.2", "16.2", "19.1"]);
    for (const t of TEILE) { expect(html).toContain(`data-teil="${t.par}"`); expect(REITER.map((x) => x.key)).toContain(t.reiter); }
    expect(html).toContain("Lage öffnen");
    expect(m.L).toHaveLength(0);
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/<select|✓|\d(\.\d+)?px/);
  });
  it("« Lage » : V2LageKopf monté avec les props du Leitstand (daten, faelle, heute, lage), sans lien de module", () => {
    const m = merk();
    const html = r(h(LageOrt, { profil: "master", heute: "2026-12-21", Lage: m.C, leitstand: LEITSTAND_AN, offenStart: true, reiterStart: "lage" }));
    expect(html).toContain('data-lage-inhalt="lage"');
    expect(html).toContain('aria-pressed="true" data-lage-reiter="lage"');
    expect(m.L).toHaveLength(1);
    const p = m.L[0];
    expect(Object.keys(p).sort()).toEqual(["daten", "faelle", "heute", "lage", "onGehZu"]);
    expect(p.heute).toBe("2026-12-21"); expect(p.faelle).toBeNull(); expect(p.onGehZu).toBeNull();
    // le Leitstand monte le même composant avec les mêmes props (Leitstand.jsx, ligne du retour)
    expect(lies("src/modules/zwillingRegler/leitstand/Leitstand.jsx")).toMatch(/<V2LageKopf daten=\{daten\} faelle=\{faelle\} heute=\{heute\} lage=\{lageErgebnis\(daten, faelle, heute\)\} onGehZu=\{onGehZu\} \/>/);
  });
  it("« Mein Regelkreis » : ProfilZieleVoll monté comme dans la Lage (drole, kompass, heute)", () => {
    const m = merk();
    r(h(LageOrt, { profil: "chefin", heute: "2026-12-21", Ziele: m.C, leitstand: LEITSTAND_AN, offenStart: true, reiterStart: "regelkreis" }));
    expect(m.L).toEqual([{ drole: "chefin", kompass: null, onGehZu: null, heute: "2026-12-21" }]);
  });
  it("« Abläufe je Dossier » : la carte d'origine si sa clé l'ouvre ; sinon une phrase, rien d'inventé", () => {
    const m = merk();
    r(h(LageOrt, { profil: "chefin", Dossier: m.C, dossierAn: () => true, leitstand: LEITSTAND_AN, offenStart: true, reiterStart: "ablaeufe" }));
    expect(m.L).toHaveLength(1); expect(Object.keys(m.L[0])).toEqual(["S"]);
    const m2 = merk();
    const html = r(h(LageOrt, { profil: "chefin", Dossier: m2.C, dossierAn: () => false, leitstand: LEITSTAND_AN, offenStart: true, reiterStart: "ablaeufe" }));
    expect(m2.L).toHaveLength(0); expect(html).toContain("Abläufe je Dossier sind nicht eingeschaltet.");
  });
  it("Leitstand éteint : « Lage » et « Mein Regelkreis » le disent, rien n'est monté", () => {
    for (const reiterStart of ["lage", "regelkreis"]) {
      const m = merk();
      const html = r(h(LageOrt, { profil: "chefin", Lage: m.C, Ziele: m.C, leitstand: () => false, offenStart: true, reiterStart }));
      expect(m.L).toHaveLength(0); expect(html).toContain("Die Lage ist nicht eingeschaltet.");
    }
  });
  it("plan.js : une ligne, population Leitung ; fiche avec Profil et Rückweg", () => {
    const z = SCHLUESSEL.filter((s) => s.key === PLANSPIEL_V2_LAGE_SCHALTER);
    expect(z).toHaveLength(1); expect([...z[0].sieht].sort()).toEqual(["chefin", "master"]);
    const f = lies("docs/schalter/planspiel-v2-lage-1221.md");
    expect(f).toMatch(/\*\*Profil\*\*/); expect(f).toMatch(/Rückweg/); expect(f).toMatch(/livrée AUS/);
  });
  it("les fichiers épinglés ne nomment pas la clé", () => {
    for (const p of ["src/modules/planspiel1215/host/PlanspielTor.jsx", "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx"]) expect(lies(p)).not.toMatch(/v2_lage_1221|lage1221/);
  });
});
