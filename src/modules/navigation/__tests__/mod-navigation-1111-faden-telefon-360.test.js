// ============================================================
//  MOD-NAVIGATION 11.11.2026 · N5 — AU TÉLÉPHONE, LE FIL RÉTRÉCIT AU LIEU
//  DE POUSSER « ★ » ET « 🔗 » HORS DE L'ÉCRAN.
//
//  MESURÉ AU NAVIGATEUR (Chromium, feuille construite, les 67 entrées du
//  menu réel × 3 formes de fil = 201 fils) : à 360 px, 12 fils débordaient
//  (« Leistungsnachweise › Leistungsnachweise » +18 px, « Fahrgemeinschaften
//  › Fahrgemeinschaft » +12 px, « Qualitätsmanagement › Abweichungen &
//  Maßnahmen » +4 px … jusqu'à +66 px), et 46 à 320 px : un mot allemand
//  d'un seul tenant ne se replie pas, et le bouton « Link kopieren » sortait
//  à droite. Après : 0 débordement sur 201, à 360 comme à 320 px.
//
//  LA RÈGLE POSÉE. Les boutons de la rangée du téléphone (ils n'existent
//  que là : `.nav-faden-zurueck` est `display:none` au bureau) peuvent
//  rétrécir, et leur MOT se coupe par « … ». Les AÏEUX cèdent d'abord ; le
//  parent direct — la cible du « retour », et le « KW 43 » d'un écran de
//  semaine — reste entier tant qu'il y a de la place.
//
//  CE BANC LIT LE RENDU (la maison n'a pas de DOM au banc) ; les pixels sont
//  ceux de la mesure ci-dessus, dite au rapport du lot.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NavFaden from "../NavFaden.jsx";
import { fadenBauen } from "../../../lib/navigation/faden.js";

const NAV = [["PLANUNG", [["plan", "Wochenplan", null], ["ln", "Leistungsnachweise", null]]]];
const rendu = (o) => renderToStaticMarkup(h(NavFaden, { teile: fadenBauen({ navg: NAV, ...o }), onLink() {}, onFavorit() {} }));
/** Les boutons de la rangée du téléphone, dans l'ordre : [{ancre, style, html}]. */
const rangee = (html) => [...html.matchAll(/<button type="button" class="nav-faden-zurueck[^"]*"([^>]*)>(.*?)<\/button>/g)]
  .map((m) => ({ ancre: /data-anker="([^"]+)"/.exec(m[1])[1], style: (/style="([^"]*)"/.exec(m[1]) || [])[1] || "", html: m[2] }));

describe("N5 — la rangée du téléphone rétrécit, le parent direct en dernier", () => {
  it("fil à QUATRE niveaux : deux aïeux qui cèdent d'abord, puis le parent « KW 43 »", () => {
    const r = rangee(rendu({ view: "plan", woche: "KW 43", sache: { art: "ma", text: "Anna Beispiel" } }));
    expect(r.map((b) => b.ancre)).toEqual(["nav.faden-gruppe", "nav.faden-schirm", "nav.faden-zurueck"]);
    for (const ahn of r.slice(0, 2)) {
      expect(ahn.style).toMatch(/flex:0 99999 auto/);
      expect(ahn.style).toMatch(/min-width:4\.5em/);
    }
    expect(r[2].style).toBe("min-width:0");
    expect(r[2].html).toContain(">KW 43</span>");
  });
  it("chaque mot de la rangée est dans un porteur qui se coupe par « … » sur UNE ligne", () => {
    for (const o of [{ view: "ln" }, { view: "ln", sache: { art: "ln", text: "LN 4711" } }, { view: "plan", woche: "KW 43", sache: { art: "ma", text: "A" } }]) {
      for (const b of rangee(rendu(o))) {
        expect(b.html).toMatch(/<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">[^<]+<\/span>/);
      }
    }
  });
  it("le mot entier reste dans le rendu (un lecteur d'écran ne lit pas « … »)", () => {
    const html = rendu({ view: "ln", sache: { art: "ln", text: "LN 4711" } });
    const r = rangee(html);
    expect(r).toHaveLength(1);   // 13.11 (hotfix LN-CSS, OUI M4 …4t59) : le Ressort qui répétait l'écran est sorti du fil — un seul bouton
    expect(r[0].html).toContain(">Leistungsnachweise</span>");
  });
  it("le chevron « ‹ » ne se dit toujours qu'une fois, et le séparateur des aïeux reste", () => {
    const r = rangee(rendu({ view: "plan", woche: "KW 43", sache: { art: "ma", text: "A" } }));
    expect(r.map((b) => b.html).join("").split("‹")).toHaveLength(2);
    expect(r[0].html).toContain('class="nav-faden-sep"');
    expect(r[2].html).not.toContain("nav-faden-sep");
  });
  it("la liste du grand écran ne reçoit AUCUN style : le bureau ne change pas", () => {
    const html = rendu({ view: "plan", woche: "KW 43", sache: { art: "ma", text: "Anna Beispiel" } });
    const liste = html.slice(html.indexOf("<ol"), html.indexOf("</ol>"));
    expect(liste).not.toContain("style=");
    expect(liste).toContain('aria-current="page">Anna Beispiel</span>');
  });
  it("l'étoile et « Link kopieren » sont toujours rendus, après la liste", () => {
    const html = rendu({ view: "ln", sache: { art: "ln", text: "LN 4711" } });
    expect(html.indexOf('data-anker="nav.favorit"')).toBeGreaterThan(html.indexOf("</ol>"));
    expect(html.indexOf('data-anker="nav.link-kopieren"')).toBeGreaterThan(html.indexOf('data-anker="nav.favorit"'));
  });
});
