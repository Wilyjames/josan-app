// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL (C3, 21.12.2026, ordre n°138, lot L1 P-V2-LAGE) — banc de planspiel:v2_lage_1221.
//  AUS : la porte rend null (Pupitre.jsx : lignes complétées, aucune ajoutée), LageOrt jamais chargé. AN : la section, les neuf
//  parties, chaque onglet monte l'écran d'origine (Leitstand, ProfilZieleVoll, AblaeufeDossierKarte) avec les props de la Lage.
//  Profil hors Leitung : rien. Joué en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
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
    expect(lageOrtDazu({ an: () => false, profil: "chefin" })).toBeNull();
  });
  it("Pupitre.jsx : la porte sur des lignes complétées (aucune ajoutée), aucun import de la V2 par la section", () => {
    const p = lies("src/modules/planspiel1215/host/pupitre/Pupitre.jsx");
    expect((p.match(/lageOrtDazu\(\{ profil \}\)/g) || []).length).toBe(3);
    expect(p.split("\n")).toHaveLength(194);   // = la prod a51a2db41e (193 lignes) : lignes complétées, aucune ajoutée
    for (const f of ["LageOrt.jsx", "lageOrtTor.jsx", "schalter.js", "teile.js"]) expect(lies(`src/modules/planspiel1215/host/lage1221/${f}`)).not.toMatch(/from "[./]*\/v2\/|import\("[./]*\/v2\//);
    for (const f of ["src/modules/planspiel1215/host/PlanspielTor.jsx", "src/modules/v2/ansicht/stadt/stadtHost.jsx"]) expect(lies(f)).not.toMatch(/lage1221|v2_lage_1221/);
  });
});

describe("AN — la section « Lage » sous la ville", () => {
  it("la porte : profils de la Lage seulement (chefin, master) ; les autres : rien", () => {
    expect([...LAGE_ORT_PROFILE]).toEqual(["chefin", "master"]);
    for (const p of LAGE_ORT_PROFILE) { expect(lageOrtDazu({ an: () => true, profil: p })).not.toBeNull(); expect(lageOrtDazu({ an: () => false, profil: p })).toBeNull(); }
    for (const p of ["teamleiter", "einsatzleiter", "lohn", "projektmanager", "", undefined]) expect(lageOrtDazu({ an: () => true, profil: p })).toBeNull();
    schalterLeserSetzen(() => ({ [PLANSPIEL_V2_LAGE_SCHALTER]: "an" })); expect(lageOrtDazu({ profil: "chefin" })).not.toBeNull();
    schalterLeserSetzen(() => ({})); expect(lageOrtDazu({ profil: "chefin" })).toBeNull();
    expect(r(h(LageOrt, { profil: "teamleiter", leitstand: LEITSTAND_AN }))).toBe("");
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
  it("« Lage » : l'écran Leitstand de la Lage (Lage.jsx : faelle, heute, darf, drole, onGehZu), en lecture, sans lien de module", () => {
    const m = merk();
    const html = r(h(LageOrt, { profil: "master", heute: "2026-12-21", Lage: m.C, leitstand: LEITSTAND_AN, offenStart: true, reiterStart: "lage" }));
    expect(html).toContain('data-lage-inhalt="lage"');
    expect(html).toContain('aria-pressed="true" data-lage-reiter="lage"');
    expect(m.L).toEqual([{ faelle: null, heute: "2026-12-21", darf: false, drole: "master", onGehZu: null }]);
    expect(lies("src/modules/planspiel1215/host/lage1221/LageOrt.jsx")).toMatch(/import Leitstand from "\.\.\/\.\.\/\.\.\/zwillingRegler\/leitstand\/Leitstand\.jsx";/);
    // la Lage de Mein Zwilling monte le même écran (smart/components/Lage.jsx) ; le Leitstand porte la Lage V2 en tête
    expect(lies("src/modules/smart/components/Lage.jsx")).toMatch(/<Leitstand faelle=\{k && k\.gelesen \? k\.aufgaben : null\} heute=\{berlinTag\(zeit\)\} darf drole=\{drole\} onGehZu=\{onGehZu\} \/>/);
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
    for (const p of ["src/modules/planspiel1215/host/PlanspielTor.jsx", "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx", "src/modules/zwillingRegler/leitstand/Leitstand.jsx"]) expect(lies(p)).not.toMatch(/v2_lage_1221|lage1221/);
  });
});
