// ============================================================
//  W3f · 27.10.2026 — DEUX DÉCISIONS DU COORDINATEUR.
//
//  (A) Material-QR : un premier jet (n°60 « Raccourcis ») l'ouvrait comme
//      onglet de Material. Décision du propriétaire : deux choses différentes,
//      Material-QR reste SON écran. Le banc le fixe.
//  (B) « Un seul éditeur » :
//      · Stundensätze : seul « Stundenlöhne » (vue `loehne`, avec gültig ab)
//        les écrit. Konditionen et Stammdaten les MONTRENT, en lecture, avec
//        un lien vers l'éditeur. Le Schreibpfad sans date de Konditionen part.
//      · Pausenregel : seule Konditionen l'écrit ; les Stammdaten la montrent
//        en lecture, avec un lien vers Konditionen.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tabZielFuer, tabFuer } from "../lib/navigation/kurzwege.js";
import { ansichtenVon } from "../lib/roles.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lies("../legacy/App.jsx");
const LB = lies("../modules/lohn/components/LohnBereich.jsx");
const KOND = LB.slice(LB.indexOf("function KonditionenTab("), LB.indexOf("export default function LohnBereich"));

globalThis.window = globalThis.window || {
  addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" },
};
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage
  || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const { dispoSitzung } = await import("../legacy/App.jsx");

describe("W3f (A) · Material-QR reste SON écran (décision du propriétaire, 27.10.2026)", () => {
  // « Material et Material-QR sont deux choses différentes » : le premier jet
  // (n°60 « Raccourcis ») qui ouvrait Material-QR comme onglet de Material est
  // retiré. Ce banc garde la porte fermée à son retour.
  it("chaque profil qui a Material-QR l'ouvre tel quel — aucune redirection", () => {
    for (const r of ["master", "chefin", "teamleiter", "einsatzleiter", "material"]) {
      if (!ansichtenVon(r).includes("matverfolgung")) continue;
      const s = dispoSitzung({ drole: r, ansicht: "matverfolgung" });
      expect(s.ansicht, r).toBe("matverfolgung");
      expect(s.menu, r).toContain("matverfolgung");
    }
  });
  it("l'hôte monte MatVerfolgungStandalone sur `matverfolgung`, et MaterialView sans cible d'onglet", () => {
    expect(APP).toMatch(/\{view==="matverfolgung"&&<MatVerfolgungStandalone /);
    expect(APP).toContain('{view==="material"&&<MaterialView {...props} week={week} drole={drole}\n');
    expect(APP).toContain('const[seg,setSeg]=useState(matDeepId?"verfolgung":"woche");');
    expect(APP).toContain("ansicht:ansicht&&menu.includes(ansicht)?ansicht:start,");
    expect(APP).not.toMatch(/kurzwegAnsicht|KURZWEGE/);
  });
  it("le QR scanné (?mat=) ouvre toujours Material-QR d'abord", () => {
    expect(APP).toContain('if(allow.includes("matverfolgung"))setView("matverfolgung");');
  });
  it("la cible d'onglet ne sert qu'à un lien qui NOMME son onglet", () => {
    const allow = ["material", "matverfolgung", "lohnauto"];
    expect(tabZielFuer("matverfolgung", null, allow, 7)).toBeNull();
    expect(tabZielFuer("material", null, allow, 7)).toBeNull();
    expect(tabZielFuer("lohnauto", { tab: "konditionen" }, allow, 8)).toEqual({ view: "lohnauto", tab: "konditionen", t: 8 });
    expect(tabZielFuer("lohnauto", { tab: "konditionen" }, ["material"], 8), "pas d'onglet sur une vue refusée").toBeNull();
    expect(tabFuer({ view: "lohnauto", tab: "konditionen", t: 1 }, "material")).toBeNull();
    expect(APP).toContain("setView(v);setTabZiel(tabZielFuer(v,ziel,allow));");
    expect(APP).toContain('befund={props.befund} tabZiel={tabFuer(tabZiel,"lohnauto")}');
    expect(LB).toMatch(/if \(tabZiel && tabZiel\.tab && !nurSuivi\) setSeg\(tabZiel\.tab\)/);
  });
});

describe("W3f (B) · un seul éditeur des Stundensätze", () => {
  it("Konditionen n'écrit plus `sd.loehne` : ni setter, ni champ", () => {
    expect(KOND).not.toContain("setLohnSatz");
    expect(KOND).not.toMatch(/loehne: L/);
    const tabelle = KOND.slice(KOND.indexOf("{/* Stundensätze je Funktion */}"), KOND.indexOf("{/* Zuschlag-Sätze */}"));
    expect(tabelle.length).toBeGreaterThan(200);
    expect(tabelle).not.toMatch(/<input/);
    expect(tabelle).toContain('data-testid="kond-saetze-nur-lesen"');
    expect(tabelle).toContain('onClick={() => goto("loehne")}');
  });
  it("sur téléphone, une fonction sans taux propre ne prend pas de ligne", () => {
    const tabelle = KOND.slice(KOND.indexOf("{/* Stundensätze je Funktion */}"), KOND.indexOf("{/* Zuschlag-Sätze */}"));
    // INHABER 30.10.2026 (K1-LOHN-STUNDENLOHN) : die Zelle kommt aus `matrixZelle` ; nur eine Funktion OHNE
    // jeden Satz ist `satz-leer` — ein geerbter Satz („15 (Std.)“) und eine echte 0 bleiben sichtbar.
    expect(tabelle).toContain("<StundensatzMatrix sd={sd}");
    expect(lies("../modules/lohn/components/StundensatzMatrix.jsx")).toContain("className={`r mono ${z.klasse}`.trim()}");
    expect(lies("../modules/lohn/stundensatz.js")).toContain('if (s.satz == null) return { ...s, text: "·", klasse: "satz-leer"');
    expect(lies("../styles.js")).toMatch(/@media\(max-width:620px\)\{[^\n]*\.tbl\.tbl-karten\.lohn-tbl tbody td\.satz-leer\[data-lbl\]\{display:none\}/);   // plus fort que `.tbl.tbl-karten.lohn-tbl tbody td[data-lbl]{display:flex}`
  });
  it("les Stammdaten montrent les taux sous un fieldset désactivé, avec le lien", () => {
    const i = APP.indexOf('data-testid="stamm-saetze-nur-lesen"');
    expect(i).toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("</fieldset>", i));
    expect(bloc).toContain('onZiel({view:"loehne"})');
    expect(bloc).toContain("<fieldset disabled");
    expect(bloc).toContain("<LohnSaetze data={data} setStammdaten={setStammdaten}/>");
  });
  it("l'éditeur unique reste entier sous « Stundenlöhne », avec gültig ab", () => {
    expect(APP).toContain("<LohnSaetze data={props.data} setStammdaten={props.setStammdaten} satzZiel={props.satzZiel}/>");
    expect(APP).toContain("<KonditionenGueltigAb sd={props.data.stammdaten}");
  });
});

describe("W3f (B) · la Pausenregel ne s'écrit que dans Konditionen", () => {
  it("Konditionen garde son éditeur", () => {
    expect(KOND).toContain("const pauseSchreiben = (arr) =>");
  });
  it("les Stammdaten la montrent en lecture, avec le lien vers Konditionen", () => {
    const i = APP.indexOf('data-testid="stamm-pause-nur-lesen"');
    expect(i).toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("</fieldset></Sec>", i));
    expect(bloc).toContain('onZiel({view:"lohnauto",tab:"konditionen"})');
    expect(bloc).toContain("!NUR_SUIVI_ROLLEN.includes(drole)");
    expect(bloc).toContain("<fieldset disabled");
    expect(bloc).toContain('"pausenregel_geaendert"');   // tout l'éditeur est DANS le fieldset
  });
  it("le lien vers un onglet traverse `oeffneZiel` après la garde de droits", () => {
    const i = APP.indexOf("const oeffneZiel=(z)=>{");
    const garde = APP.indexOf("if(z.view&&!go(z.view))return false;", i)   /* LOT C 11.11 (P083-F1) : le refus se REND (false) — même garde, même place */;
    const tab = APP.indexOf("if(z.view&&z.tab)setTabZiel(tabZielFuer(z.view,z,allow));", i);
    expect(garde).toBeGreaterThan(i);
    expect(tab).toBeGreaterThan(garde);
  });
});
