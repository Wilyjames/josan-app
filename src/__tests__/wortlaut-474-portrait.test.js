// ============================================================
//  WORTLAUT 474 (08.10.2026, 4 h 12) — « C est quoi ca? L application n est
//  pas responsive lorsque le  telephone est en mode vertical.. »
//
//  Ce banc garde, dans la source :
//   ① l'ordre des blocs du Wochenplan vient d'UNE source (dispoReihenfolge) :
//     au bureau rien ne bouge ; au téléphone, depuis le WORTLAUT 502
//     (08.10.2026, 10 h 45 : « Qui t a demander de mettre ceci en bas du
//     plannung  dans la version mobile? Ca doit etre en haut du tel »), la
//     rangée des dépliants, repliée, passe AVANT la grille (338, 344), la
//     recherche collée à la grille qu'elle filtre ;
//   ② PlanEdit rend ses blocs par cette source, et chaque panneau de la Dispo
//     est dans son dépliant (<DispoFalte k=…>) ;
//   ③ la coque descend la bande « Josan denkt mit » dans la rangée au
//     téléphone, sur le Wochenplan seulement ;
//   ④ les dépliants : au bureau aucun nœud de plus, au téléphone une ligne
//     (titre, compte, chevron), l'ordre de la rangée par DISPO_FALTEN ;
//   ⑤ le Planungsassistent au téléphone : une ligne qui ouvre son tiroir, le
//     geste « Woche vorschlagen » une seule fois, dans le tiroir ;
//   ⑥ la feuille : le bloc 474 en dernier, jetons seulement, le corps borné
//     qui défile, 48 px de ligne, aucun geste doré plein au téléphone.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { blockReihenfolge, PLAN_BLOECKE, DISPO_FALTEN, TELEFON_HOCH, bandInDerReihe } from "../lib/planung/dispoReihenfolge.js";
import { DispoFalte, DispoFalten } from "../modules/einsatzsteuerung/components/DispoFalten.jsx";
import PlanungsPanel from "../modules/einsatzsteuerung/components/PlanungsPanel.jsx";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const CSS = lies("src/styles.js");

function corps(nom) {
  const debut = APP.search(new RegExp(`^function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = APP.slice(debut + 1);
  const suite = reste.search(/^(?:export |function |const [A-Za-z_$])/m);
  return APP.slice(debut, suite < 0 ? APP.length : debut + 1 + suite);
}
const PLAN = corps("PlanEdit");

describe("Wortlaut 474 ① — l'ordre des blocs, une seule source", () => {
  it("au bureau, rien ne bouge : la Dispo au-dessus de la recherche et de la grille", () => {
    expect(blockReihenfolge(false)).toEqual(["werkzeug", "hinweis", "dispo", "suche", "plan"]);
  });
  it("au téléphone (502), la Dispo repliée AVANT la grille, la recherche collée à la grille", () => {
    // Le lot 474 rangeait la grille avant la Dispo ; Proprietaire le 08.10.2026 à
    // 10 h 45 : « Ca doit etre en haut du tel » (502, déjà dit par 338 et 344).
    const o = blockReihenfolge(true);
    expect(o).toEqual(["hinweis", "werkzeug", "dispo", "suche", "plan"]);
    expect(o.indexOf(PLAN_BLOECKE.DISPO)).toBeLessThan(o.indexOf(PLAN_BLOECKE.PLAN));
    expect(o.indexOf(PLAN_BLOECKE.SUCHE)).toBe(o.indexOf(PLAN_BLOECKE.PLAN) - 1);
    expect(o.indexOf(PLAN_BLOECKE.PLAN)).toBe(o.length - 1);
    expect([...o].sort()).toEqual([...blockReihenfolge(false)].sort());
  });
  it("la borne du téléphone est celle du tiroir du Planungsassistent (620 px)", () => {
    expect(TELEFON_HOCH).toBe("(max-width:620px)");
    expect(CSS).toContain(".pa2-koerper.pa2-auf");
  });
  // r363.8 · Wortlaut 556 (Inhaber 01.11., über Deploy) : « Ça ne doit jamais être en début de page. Jamais. »
  // La rangée des dépliants est EN HAUT du Wochenplan au téléphone (502) : la bande n'y descend plus,
  // la coque la pose repliée en FIN de page (banc wortlaut-556-josan-nie-oben). Avant : (true,"plan") → true.
  it("la bande Josan ne descend plus dans la rangée du haut (556) : ni au téléphone, ni au bureau", () => {
    expect(bandInDerReihe(true, "plan")).toBe(false);
    expect(bandInDerReihe(true, "lage")).toBe(false);
    expect(bandInDerReihe(false, "plan")).toBe(false);
  });
});

describe("Wortlaut 474 ② — PlanEdit rend ses blocs par cette source", () => {
  it("le hook est posé en tête, avant tout retour", () => {
    const i = PLAN.indexOf("const telefon=useTelefonHoch();");
    expect(i).toBeGreaterThan(0);
    expect(i).toBeLessThan(PLAN.search(/\n {2}if\([^\n]*\)return/));
  });
  it("cinq blocs nommés, rendus dans l'ordre de blockReihenfolge", () => {
    for (const k of Object.values(PLAN_BLOECKE)) expect(PLAN).toMatch(new RegExp(`\\n {4}${k}:\\(`));
    expect(PLAN).toContain("{blockReihenfolge(telefon).map(k=><React.Fragment key={k}>{planBloecke[k]}</React.Fragment>)}");
    expect(PLAN).toContain("dispo:(<DispoFalten telefon={telefon}>");
  });
  it("la grille vit dans le bloc plan, la recherche dans le bloc suche", () => {
    const plan = PLAN.slice(PLAN.indexOf("    plan:(<>"), PLAN.indexOf("  };", PLAN.indexOf("    plan:(<>")));
    expect(plan).toContain("<WochenboardGrid week={week}");
    expect(plan).toContain('className="k2-detail" id="k2-detail"');
    const suche = PLAN.slice(PLAN.indexOf("    suche:(<>"), PLAN.indexOf("    plan:(<>"));
    expect(suche).toContain('className="fsearch no-print"');
  });
  it("chaque panneau de la Dispo est dans son dépliant", () => {
    const dispo = PLAN.slice(PLAN.indexOf("    dispo:(<DispoFalten"), PLAN.indexOf("    suche:(<>"));
    for (const k of DISPO_FALTEN.filter((x) => x !== "assistent")) {
      expect(dispo, k).toContain(`<DispoFalte k="${k}" telefon`);
    }
    expect(dispo).toContain('<PlanungsPanel falteK="assistent" telefon={telefon}');
    // Aucun panneau .geld-banner.reihe ne reste hors d'un dépliant.
    const nackt = dispo.split("\n").filter((l) => /className="geld-banner no-print reihe"/.test(l) && !/<DispoFalte k=/.test(l));
    expect(nackt).toEqual([]);
  });
  it("le Zwilling allumé se montre ouvert (un mode actif ne se cache pas)", () => {
    expect(PLAN).toMatch(/<DispoFalte k="zwilling" telefon=\{telefon\} offen /);
  });
});

describe("Wortlaut 474 ③ — la coque et la bande", () => {
  it("la bande reste en tête au bureau et descend au téléphone", () => {
    expect(APP).toContain("const telefonHoch=useTelefonHoch();");
    expect(APP).toContain("const bandUnten=bandInDerReihe(telefonHoch,view);");
    expect(APP).toContain("{!bandUnten&&<JosanBand beifahrer={josanBeifahrer}");
    expect(APP).toContain("josanBand={bandUnten?<JosanBand beifahrer={josanBeifahrer}");
  });
});

describe("Wortlaut 474 ④ — les dépliants", () => {
  it("au bureau, aucun nœud de plus", () => {
    const kind = h("div", { className: "geld-banner reihe" }, "x");
    expect(renderToStaticMarkup(h(DispoFalte, { k: "qualitaet", titel: "T", zahl: 3 }, kind))).toBe('<div class="geld-banner reihe">x</div>');
    expect(renderToStaticMarkup(h(DispoFalten, null, kind))).toBe('<div class="geld-banner reihe">x</div>');
  });
  it("au téléphone, une ligne : titre, compte, chevron, et le corps", () => {
    const html = renderToStaticMarkup(h(DispoFalte, { k: "qualitaet", titel: "Planungsqualität", zahl: 23, telefon: true }, h("div", null, "x")));
    expect(html).toMatch(/^<details class="dispo-falte" data-anker="dispo.falte" data-falte="qualitaet">/);
    expect(html).toContain('<summary class="dispo-falte-kopf"');
    expect(html).toContain('<span class="dispo-falte-titel">Planungsqualität</span>');
    expect(html).toContain('<span class="dispo-falte-zahl" data-anker="dispo.falte.zahl">23</span>');
    expect(html).toContain('class="dispo-falte-pfeil"');
    expect(html).toContain('<div class="dispo-falte-koerper" data-anker="dispo.falte.koerper"><div>x</div></div>');
  });
  it("un panneau qui ne rend rien ne laisse pas de ligne", () => {
    expect(renderToStaticMarkup(h(DispoFalte, { k: "x", titel: "T", telefon: true }, null))).toBe("");
  });
  it("la rangée suit DISPO_FALTEN ; ce qui n'est pas un dépliant reste devant", () => {
    const html = renderToStaticMarkup(h(DispoFalten, { telefon: true },
      h(DispoFalte, { k: "zwilling", titel: "Z", telefon: true }, "z"),
      h("div", { className: "modal-bg" }, "m"),
      h(DispoFalte, { k: "qualitaet", titel: "Q", telefon: true }, "q"),
      h(DispoFalte, { k: "josan", titel: "J", telefon: true }, "j")));
    expect(html.indexOf("modal-bg")).toBeLessThan(html.indexOf("dispo-falten"));
    const reihe = [...html.matchAll(/data-falte="([a-z]+)"/g)].map((m) => m[1]);
    expect(reihe).toEqual(["josan", "qualitaet", "zwilling"]);
  });
});

describe("Wortlaut 474 ⑤ — le Planungsassistent au téléphone", () => {
  it("une ligne qui ouvre le tiroir ; « Woche vorschlagen » une fois, dans le tiroir", () => {
    const html = renderToStaticMarkup(h(PlanungsPanel, { telefon: true, week: null }));
    expect(html).toContain('class="pa2 pa2-zeile"');
    expect(html).toMatch(/class="pa2-btn pa2-griff dispo-falte-kopf" data-anker="planung.tiroir-oeffnen"/);
    expect(html.split('data-anker="planung.woche-vorschlagen"').length - 1).toBe(1);
    expect(html.indexOf('data-anker="planung.woche-vorschlagen"')).toBeGreaterThan(html.indexOf('data-anker="planung.tiroir"'));
    expect(html).not.toContain("pa2-titel");
  });
  it("au bureau, l'en-tête d'hier, le geste une fois, dans l'en-tête", () => {
    const html = renderToStaticMarkup(h(PlanungsPanel, { week: null }));
    expect(html).toContain('class="pa2-titel"');
    expect(html.split('data-anker="planung.woche-vorschlagen"').length - 1).toBe(1);
    expect(html.indexOf('data-anker="planung.woche-vorschlagen"')).toBeLessThan(html.indexOf('data-anker="planung.tiroir"'));
  });
});

describe("Wortlaut 474 ⑥ — la feuille", () => {
  const debut = CSS.indexOf("WORTLAUT 474 . 08.10.2026");
  const fin = CSS.indexOf("/* ---- fin WORTLAUT 474 ---- */");
  const BLOC = CSS.slice(debut, fin);
  it("le bloc existe et ne vient qu avant des blocs WORTLAUT plus recents", () => {
    // Chaine 8 : le banc exigeait que 474 soit le DERNIER bloc de la feuille ;
    // la clause 489 (le cockpit) a pose son bloc apres lui, comme la maison
    // le veut (blocs de fin etiquetes, le plus recent en dernier), et le banc
    // rougissait sans que 474 ait bouge. La regle gardee : apres 474, rien
    // que des blocs WORTLAUT de numero superieur, et la feuille se ferme.
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    // R35 3.5 : la feuille se ferme sur le seul appendice Tablette (src/styles/tablet.js,
    // garde par r35-tablet-touch-und-satzmatrix.test.js) ; il ne compte pas comme bloc.
    // r363.6 (Auflage K1-PRÜFER-R7 6540393702 B1) : danach der Qualitäts-Anhang
    // (src/styles/qualitaet.js, bewacht in r35-tablet-touch-und-satzmatrix ⑥), ebenfalls kein Block.
    // MOBIL-A (30.11, f0c191eabd) : troisième appendice, la feuille du téléphone, PAS un bloc — le gabarit se ferme
    // sur `+TABLET_CSS+QUALITAET_CSS+MOBIL_A_CSS; (commentaire de ligne) et l'import de mobilA.js est la dernière ligne
    // du fichier, exactement comme r35 ⑥ le garde depuis rouges-1202. Rien d'autre n'est admis après le gabarit.
    const reste = CSS.slice(fin).replace("/* ---- fin WORTLAUT 474 ---- */", "").trim()
      .replace(/`\+TABLET_CSS\+QUALITAET_CSS\+MOBIL_A_CSS;[ \t]*(\/\/[^\n]*)?\nimport \{ MOBIL_A_CSS \} from "\.\/styles\/mobilA\.js";$/, "`;");
    expect(reste.endsWith("`;")).toBe(true);
    const nummern = [...reste.matchAll(/^\s*WORTLAUT (\d+)\b/gm)].map((m) => Number(m[1]));
    if (reste !== "`;") expect(reste.startsWith("/*")).toBe(true);
    for (const n of nummern) expect(n).toBeGreaterThan(474);
  });
  it("jetons seulement : aucune couleur en dur, aucun !important, aucun 900, aucun accent grave", () => {
    expect(BLOC).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(BLOC).not.toMatch(/rgba?\(/);
    expect(BLOC).not.toContain("!important");
    expect(BLOC).not.toMatch(/font-weight:\s*900/);
    expect(BLOC).not.toContain("`");
  });
  it("la ligne a 48 px ; le corps est borné et défile à l'intérieur, voile de fin", () => {
    expect(BLOC).toMatch(/\.dispo-falte-kopf\{[^}]*min-height:48px/);
    expect(BLOC).toMatch(/\.dispo-falte-koerper\{[^}]*max-height:min\(56vh,480px\)[^}]*overflow-y:auto[^}]*overscroll-behavior:auto/);
    expect(BLOC).toMatch(/\.dispo-falte-koerper\{[^}]*mask-image:var\(--voile-fin\)/);
    expect(BLOC).toContain(".dispo-falte:has(>.dispo-falte-koerper:empty){display:none}");
  });
  it("plus de cadre dans le cadre, plus de titre double", () => {
    expect(BLOC).toMatch(/\.dispo-falte-koerper>\.geld-banner[^{]*\{[^}]*border:0[^}]*box-shadow:none/);
    expect(BLOC).toContain(".dispo-falte-koerper>.geld-banner>b:first-child:not([data-anker]){display:none}");
    expect(BLOC).toContain(".dispo-falte-koerper>.jd-band>.jd-kopf{display:none}");
  });
  it("aucun geste doré plein au téléphone : le geste principal est à l'encre", () => {
    const tel = BLOC.slice(BLOC.indexOf("@media screen and (max-width:620px){"));
    expect(tel).toMatch(/\.pa2-btn-stark\{background:var\(--tinte\);border-color:var\(--tinte\);color:var\(--flaeche\)/);
    expect(BLOC).not.toMatch(/background:var\(--akzent\)/);
  });
});
