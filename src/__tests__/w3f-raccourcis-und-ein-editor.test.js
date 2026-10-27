// ============================================================
//  W3f · 27.10.2026 — DEUX DÉCISIONS DU COORDINATEUR.
//
//  (A) n°60 « Raccourcis » : l'entrée de menu « Material-QR » reste au menu,
//      mais ouvre l'écran Material sur l'onglet « QR-Verfolgung » au lieu
//      d'un second écran (MatVerfolgungStandalone rendait la MÊME composante
//      avec les MÊMES props). Les vieilles adresses (`/matverfolgung`, QR
//      `?mat=`) arrivent au même endroit.
//  (B) « Un seul éditeur » :
//      · Stundensätze : seul « Stundenlöhne » (vue `loehne`, avec gültig ab)
//        les écrit. Konditionen et Stammdaten les MONTRENT, en lecture, avec
//        un lien vers l'éditeur. Le Schreibpfad sans date de Konditionen part.
//      · Pausenregel : seule Konditionen l'écrit ; les Stammdaten la montrent
//        en lecture, avec un lien vers Konditionen.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KURZWEGE, kurzwegAnsicht, tabZielFuer, tabFuer } from "../lib/navigation/kurzwege.js";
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

describe("W3f (A) · Material-QR ouvre Material › QR-Verfolgung", () => {
  it("la table des raccourcis", () => {
    expect(KURZWEGE.matverfolgung).toEqual({ view: "material", tab: "verfolgung" });
  });
  it("la vue rendue est l'écran parent — seulement si le profil le voit", () => {
    expect(kurzwegAnsicht("matverfolgung", ["matverfolgung", "material"])).toBe("material");
    expect(kurzwegAnsicht("matverfolgung", ["matverfolgung"])).toBe("matverfolgung");
    expect(kurzwegAnsicht("plan", ["plan"])).toBe("plan");
  });
  it("chaque profil qui a Material-QR a aussi Material : personne ne garde le doublon", () => {
    for (const r of ["master", "chefin", "teamleiter", "einsatzleiter", "material"]) {
      const s = dispoSitzung({ drole: r, ansicht: "matverfolgung" });
      if (!ansichtenVon(r).includes("matverfolgung")) continue;
      expect(s.ansicht, r).toBe("material");
      expect(s.menu, `${r} : l'entrée reste au menu`).toContain("matverfolgung");
    }
  });
  it("la cible d'onglet : raccourci, cible nommée, ou rien", () => {
    const allow = ["material", "matverfolgung", "lohnauto"];
    expect(tabZielFuer("matverfolgung", null, allow, 7)).toEqual({ view: "material", tab: "verfolgung", t: 7 });
    expect(tabZielFuer("lohnauto", { tab: "konditionen" }, allow, 8)).toEqual({ view: "lohnauto", tab: "konditionen", t: 8 });
    expect(tabZielFuer("material", null, allow, 9)).toBeNull();
    expect(tabFuer({ view: "material", tab: "verfolgung", t: 1 }, "lohnauto")).toBeNull();
  });
  it("l'hôte câble le raccourci : `go`, MaterialView et LohnBereich", () => {
    expect(APP).toContain("ansicht:ansicht&&menu.includes(ansicht)?kurzwegAnsicht(ansicht,menu):start,");
    expect(APP).toContain("setView(v);setTabZiel(tabZielFuer(v,ziel,allow));");
    expect(APP).toContain('<MaterialView {...props} week={week} drole={drole} tabZiel={tabFuer(tabZiel,"material")}');
    expect(APP).toContain('useEffect(()=>{if(tabZiel&&tabZiel.tab)setSeg(tabZiel.tab);},[tabZiel&&tabZiel.t]);');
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
    expect(tabelle).toContain('className={L[f] === "" || L[f] == null ? "r mono satz-leer" : "r mono"}');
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
    const garde = APP.indexOf("if(z.view&&!go(z.view))return;", i);
    const tab = APP.indexOf("if(z.view&&z.tab)setTabZiel(tabZielFuer(z.view,z,allow));", i);
    expect(garde).toBeGreaterThan(i);
    expect(tab).toBeGreaterThan(garde);
  });
});
