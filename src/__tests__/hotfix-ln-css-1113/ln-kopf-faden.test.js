// ============================================================
//  HOTFIX 13.11 · LN-CSS — capture du propriétaire, écran Leistungsnachweise, bureau large :
//  « Leistungsnachweise › Leistungsnachweise › » dans la barre du haut, et la semaine dans
//  une boîte beige bordée aux flèches minuscules.
//  ① le Ressort d'une Zentrale à UN écran ne répète pas l'écran ;
//  ② à trois niveaux, le morceau caché (.nav-faden-hier) ne laisse pas son « › » pendre ;
//  ③ la semaine : le rail des onglets segmentés de la maison, sans cadre ni ivoire,
//     flèches ≥ 32 px, jetons seulement (clair et sombre).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NavFaden from "../../modules/navigation/NavFaden.jsx";
import { fadenBauen } from "../../lib/navigation/faden.js";
import { REFONTE_KOPF_CSS as CSS } from "../../styles/refonte/kopf.js";

const NAVG = [["PLANUNG", [["plan", "Wochenplan", null], ["ln", "Leistungsnachweise", null]]]];
const mots = (html) => (html.match(/<ol class="nav-faden-liste">.*<\/ol>/) || [""])[0].replace(/<[^>]+>/g, "|").split("|").map((x) => x.trim()).filter(Boolean);

describe("hotfix LN-CSS 13.11 — le fil", () => {
  it("① LN : « Leistungsnachweise » une seule fois dans le fil (Zentrale d'un écran)", () => {
    const html = renderToStaticMarkup(h(NavFaden, { teile: fadenBauen({ navg: NAVG, view: "ln", woche: "KW 46" }), nav: NAVG }));
    const m = mots(html);
    expect(m.filter((x) => x === "Leistungsnachweise")).toHaveLength(1);
    expect(m).toContain("KW 46");
    expect(html).toContain("data-ohne-ressort");
    // au téléphone aussi : pas de bouton d'ancêtre qui répète l'écran
    expect((html.match(/nav-faden-ahn/g) || []).length).toBe(0);
  });
  it("① Wochenplan : le Ressort reste (« Disposition › Wochenplan › KW 46 »)", () => {
    const html = renderToStaticMarkup(h(NavFaden, { teile: fadenBauen({ navg: NAVG, view: "plan", woche: "KW 46" }), nav: NAVG }));
    expect(mots(html)).toEqual(["Disposition", "›", "Wochenplan", "›", "KW 46"]);
    expect(html).not.toContain("data-ohne-ressort");
  });
  it("② bureau, trois niveaux : la ligne du morceau caché est retirée entière (pas de « › » final)", () => {
    expect(CSS).toContain(".shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.nav-faden>.nav-faden-liste>li:has(>.nav-faden-hier){display:none}");
    expect(CSS).toContain(".shell .main>.mainbar+.nav-faden[data-ohne-ressort]>.nav-faden-liste>li{display:none}");
  });
});

describe("hotfix LN-CSS 13.11 — la semaine", () => {
  const regle = (sel) => { const i = CSS.indexOf(sel + "{"); return i < 0 ? "" : CSS.slice(i + sel.length + 1, CSS.indexOf("}", i)); };
  it("③ le rail : sans cadre, sans ivoire, rayon 14, teinte de la maison", () => {
    const r = regle(".shell .main>.mainbar>.wp");
    expect(r).toContain("border:0");
    expect(r).toContain("border-radius:14px");
    expect(r).not.toContain("var(--grund)");
    expect(r).toContain("color-mix(in srgb,var(--tinte) 5%,transparent)");
  });
  it("③ flèches et semaine ≥ 32 px au bureau, la semaine posée comme l'onglet actif, le sombre a sa règle", () => {
    const fl = regle("\n .shell .main>.mainbar>.wp>button");
    const px = (r, p) => Number((r.match(new RegExp("(?:^|;)" + p + ":(\\d+)px")) || [])[1] || 0);
    expect(px(fl, "width")).toBeGreaterThanOrEqual(32);
    expect(px(fl, "height")).toBeGreaterThanOrEqual(32);
    expect(px(fl, "font-size")).toBeGreaterThanOrEqual(18);
    expect(px(regle("\n .shell .main>.mainbar>.wp .jw .jw-knopf"), "height")).toBeGreaterThanOrEqual(32);
    expect(regle(".shell .main>.mainbar>.wp .jw .jw-knopf")).toContain("background:var(--flaeche)");
    expect(regle("[data-theme=dark] .shell .main>.mainbar>.wp .jw .jw-knopf")).toContain("var(--flaeche-hoch)");
  });
  it("③ jetons seulement : aucune couleur en dur, aucun !important dans la feuille", () => {
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    expect(CSS).not.toContain("!important");
  });
});
