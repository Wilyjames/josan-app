// ============================================================
//  r363.8 · WORTLAUT 556 — « JOSAN DENKT MIT » STEHT NIE OBEN.
//
//  Inhaber, 01.11.2026, über Deploy (Weitergabe durch den Koordinator) :
//  « Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en
//  début de page. Jamais. … ça rend l'architecture de l'application non
//  conviviale… enlève ça sur toutes les fenêtres en haut de l'écran »
//  (docs/ANFORDERUNGEN-WORTLAUT.md, Eintrag 556).
//
//  Die Bande steht in KEINER Rolle und KEINER Ansicht mehr oben : weder im
//  Kopf der Dispo-/Admin-Schale noch in der Reihe oben im Wochenplan am
//  Telefon, noch über den Reitern des Mitarbeiters (Heute, Plan, Stunden,
//  Chat, Material, Anträge, Profil). Nichts gelöscht : sie steht kompakt und
//  eingeklappt am SEITENENDE, nach dem Inhalt ; der J-Knopf bleibt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bandInDerReihe } from "../lib/planung/dispoReihenfolge.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
const ab = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b, APP.indexOf(a) + 1));
const lastIdx = (s, t) => s.lastIndexOf(t);

describe("Dispo/Admin : die Bande steht nach dem Inhalt jedes Schirms, nie im Kopf", () => {
  const INHALT = ab('<div className="content">', "\n    </main>");
  // Die Reihen-Variante (PlanEdit `josanBand={bandUnten?<JosanBand …`) bleibt im Code, ist aber tot :
  // bandUnten = bandInDerReihe(…) ist in jeder Ansicht falsch (letzter Fall dieses Blocks).
  const REIHE = "josanBand={bandUnten?<JosanBand";
  const ohneReihe = () => INHALT.replace(REIHE, "josanBand={bandUnten?<REIHE");
  it("genau eine aktive Bande in .content, NACH dem letzten Schirm ({view===…}), im Seitenende-Rahmen", () => {
    expect(INHALT.length).toBeGreaterThan(1000);
    expect(INHALT.split(REIHE).length).toBe(2);
    const X = ohneReihe(); const b = X.indexOf("<JosanBand");
    expect(b).toBeGreaterThan(0);
    expect(X.indexOf("<JosanBand", b + 1)).toBe(-1);
    expect(b).toBeGreaterThan(lastIdx(INHALT, "{view===\""));
    expect(INHALT.indexOf('<div className="jd-band-ende" data-anker="josan-band-ende">')).toBeGreaterThan(lastIdx(INHALT, "{view===\""));
    expect(INHALT.indexOf('<DispoFalte k="josan-kopf"')).toBeGreaterThan(lastIdx(INHALT, "{view===\""));
  });
  it("vor dem ersten Schirm steht keine Bande (der Kopf ist frei)", () => {
    const erster = INHALT.indexOf("{view===\"");
    expect(INHALT.slice(0, erster)).not.toContain("<JosanBand");
    expect(INHALT.slice(0, erster)).not.toContain('k="josan-kopf"');
  });
  it("die Bande am Ende ist kompakt (eingeklappt, eine Zeile)", () => {
    const X = ohneReihe(); const b = X.indexOf("<JosanBand");
    expect(X.slice(b, X.indexOf("/>}", b))).toContain(" kompakt");
  });
  it("die Reihe oben im Wochenplan nimmt die Bande in keiner Ansicht auf, Telefon wie Büro", () => {
    for (const tel of [true, false]) for (const v of ["plan", "lage", "cockpit", "material", "matverfolgung", "ln", "monat", "konto"]) expect(bandInDerReihe(tel, v), `${tel} ${v}`).toBe(false);
    expect(APP).toContain("const bandUnten=bandInDerReihe(telefonHoch,view);");
  });
});

describe("Mitarbeiter : auf allen Reitern steht die Bande am Seitenende", () => {
  const MA = ab("function MA({data:weltRoh", "function MaPlan(");
  const INHALT = MA.slice(MA.indexOf('<div className="macontent">'), MA.indexOf("{maSuche&&<MaSearch"));
  it("maBand wird genau einmal gerendert : ohne Reiter-Bedingung, nach dem Inhalt aller Reiter", () => {
    const aufrufe = INHALT.match(/maBand\(/g) || [];
    expect(aufrufe.length).toBe(1);
    const i = INHALT.indexOf("maBand(true)");
    expect(i).toBeGreaterThan(0);
    for (const r of ["heute", "plan", "stunden", "chat", "material", "antr", "profil"]) {
      const letzte = lastIdx(INHALT, `tab==="${r}"`);
      expect(letzte, r).toBeGreaterThan(0);
      expect(i, r).toBeGreaterThan(letzte);
    }
    expect(INHALT).toContain('{!maDokId&&<div className="jd-band-ende" data-anker="josan-band-ende">{maBand(true)}</div>}');
  });
  it("kein Reiter bekommt die Bande oben, und der Plan-Reiter nicht mehr unter der Schichtkarte", () => {
    expect(MA).not.toContain("maBand(false)");
    expect(MA).not.toContain("josanZeile={");
  });
});

describe("die Bande am Ende ist eingeklappt, nichts gelöscht", () => {
  it("kompakt : eine Zeile, aufklappbar (aria-expanded=false), die volle Bande bleibt dahinter", async () => {
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const beifahrer = { gelesen: true, grund: "hier", weitere: 0, saetze: [{ id: "s1", dimension: "antraege", text: "Ein Antrag von dir wartet noch auf eine Antwort.", namen: [], aktion: { view: "antr" } }] };
    const zu = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, onGehZu: () => {} }));
    expect(zu).toContain("jd-band-zeile");
    expect(zu).toContain('aria-expanded="false"');
    expect(zu).not.toContain('class="jd-liste"');
    const auf = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, anfangsAuf: true, onGehZu: () => {} }));
    expect(auf).toContain('class="jd-liste"');
  });
  it("der J-Knopf bleibt in beiden Schalen", () => {
    expect((APP.match(/<JosanKnopf /g) || []).length).toBe(2);
  });
  it("Wortlaut 556 steht im Register der Inhaber-Worte", () => {
    const w = fs.readFileSync(path.join(SRC, "..", "docs/ANFORDERUNGEN-WORTLAUT.md"), "utf8");
    expect(w).toContain("« Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en début de page. Jamais. … ça rend l'architecture de l'application non conviviale… enlève ça sur toutes les fenêtres en haut de l'écran »");
    expect(w).toContain("[→ (556)");
  });
});

// ============================================================
//  Zusatz (Inhaber 01.11., über Deploy) : « Pareil pour la pastille qui
//  montre la prochaine prestation. Je préférais la couleur rouge d'avant.
//  La couleur bleue est si monotone. La couleur rouge qui était là avant est
//  mieux. » — die Schichtkarte (HEUTE/MORGEN · NÄCHSTE SCHICHT) trägt wieder
//  die Farbgebung vor r363.6 (150bbc0d0) : rot (heute, morgen), bernstein
//  (2–3 Tage), Nachtblau (weiter weg).
// ============================================================
describe("die Schichtkarte des MA-Plans ist wieder rot (frühere Farbgebung)", () => {
  it("die alten Verläufe stehen unverändert in styles.js und werden für heute/morgen/2–3 Tage nicht mehr überdeckt", async () => {
    const { css } = await import("../styles.js");
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    expect(css).toMatch(/\.next-card\.d1,\.next-card\.today\{background:linear-gradient\(135deg,#7A1A1A,#A2332F\)\}/);
    expect(css).toMatch(/\.next-card\.d3\{background:linear-gradient\(135deg,#9A4E17,/);
    const held = MA_START_CSS.slice(MA_START_CSS.indexOf(".maapp .next-card,.maapp .next-card:is(.today,.d1,.d3){"));
    expect(held.slice(0, held.indexOf("}"))).not.toContain("background");
    expect(MA_START_CSS).toContain("/* r363.8 ROT */ .maapp .next-card:not(.today,.d1,.d3){background:var(--ma-nacht)}");
    // kein anderer Block setzt den Grund der roten Karte
    for (const z of MA_START_CSS.split("\n").filter((x) => /next-card[^{]*:is\(\.today,\.d1,\.d3\)[^{]*\{/.test(x))) expect(z.slice(z.indexOf("{"))).not.toMatch(/background:/);
  });
  it("Text hell auf Rot, lesbar ; Goldfaden nur auf Nachtblau ; nur Jetons", async () => {
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    const rot = MA_START_CSS.match(/\/\* r363\.8 ROT \*\/[^\n]*/g) || [];
    expect(rot.join("\n")).toMatch(/:is\(\.today,\.d1,\.d3\) :is\(\.next-kick,\.next-main b,\.next-main span,\.next-psa,\.next-psa\.tp-zeile,\.next-count\)\{color:var\(--nacht-elfenbein\)\}/);
    expect(rot.join("\n")).toContain(".maapp .next-card:is(.today,.d1,.d3)::before{display:none}");
    for (const z of rot) expect(z).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b|!important|gradient/);
  });
});
