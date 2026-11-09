// 08.11.2026 · CSS-MOBILE-A (LAUF 4) : rien ne reste caché sous l'en-tête collant au téléphone.
// Mesure (dev local, ?demo=dispo, Administrator, 68 vues) : à 844×390, pas de scroll-padding-top entre
// 621 et 1020 px (1661 cibles cachées de 61 px) ; les en-têtes d'écran collés à top:0 passent sous
// .mainbar (titre caché) et couvrent la page (Wirtschaft 236 à 273 px, Meine Aufgaben 94, Stundenlöhne 46).
// Banc statique de la cure (telefonKlebend.js) ; le banc navigateur est scripts/css-mobil/a-sonde-blatt-kopf.mjs --nur kopf.
import { describe, it, expect } from "vitest";
import { resolveur } from "../../../__tests__/_kaskade.js";
import { REFONTE_CSS } from "../index.js";
import { REFONTE_TELEFON_KLEBEND_CSS } from "../telefonKlebend.js";
import { css as FEUILLE } from "../../../styles.js";

const R = resolveur(FEUILLE);
const el = (tag, classes) => ({ tag, classes, etat: [] });
const racine = () => ({ tag: "html", classes: [], etat: ["root"], attrs: {} });
const KETTE = (cls) => [racine(), el("body", []), el("div", ["shell"]), el("main", ["main"]), el("div", ["content"]), el("header", cls)];

describe("CSS-MOBILE-A · ce qui colle dans la page, au téléphone", () => {
  it("la cure est dans la feuille refonte et dans la feuille de l'app", () => {
    expect(REFONTE_CSS).toContain(REFONTE_TELEFON_KLEBEND_CSS.trim().slice(0, 80));
    expect(FEUILLE).toContain(REFONTE_TELEFON_KLEBEND_CSS.trim().slice(0, 80));
  });
  it("① de 621 à 1020 px, la page garde la place de l'en-tête (scroll-padding-top en jetons)", () => {
    expect(REFONTE_TELEFON_KLEBEND_CSS).toMatch(/min-width:621px\) and \(max-width:1020px\)\{\s*html:has\(\.shell \.main>\.mainbar\)\{scroll-padding-top:calc\(var\(--tap\) \+ var\(--sp-4\) \+ var\(--sp-3\)\)\}/);
  });
  it("① au Wochenplan en lignes, la ligne des jours collée sous l'en-tête compte aussi (--sp-7)", () => {
    expect(REFONTE_TELEFON_KLEBEND_CSS).toContain('html:has(.shell .main>.mainbar>.wp):has(.wm-scroll:not([style*="max-height"]) .wm-linien .wm-kopfzeile){scroll-padding-top:calc(var(--tap) * 2 + var(--sp-6) + var(--sp-7) + var(--sp-3))}');
  });
  it("② debout, un en-tête d'écran colle SOUS l'en-tête de l'app, pas à 0", () => {
    const tel = R.rechnen(KETTE(["schirm-kopf"]), { breite: 375 });
    expect(R.wert(tel, "position")).toBe("sticky");
    expect(tel.get("top").wert, "le jeton de la cure (posé sur .main, pas sur :root)").toBe("var(--tel-kopf-unten)");
    const bur = R.rechnen(KETTE(["schirm-kopf"]), { breite: 1280 });
    expect(bur.get("top").wert, "le bureau ne change pas").toBe("0");
  });
  for (const cls of [["wis-kopf"], ["ef-kopf"], ["schirm-kopf", "aufg-kopf"], ["uke-kopf"], ["kge-kopf"]]) {
    it(`② ${cls.join(".")} (plus d'un quart d'écran) ne colle plus au téléphone, et colle toujours au bureau`, () => {
      expect(R.wert(R.rechnen(KETTE(cls), { breite: 375 }), "position")).toBe("static");
      expect(R.wert(R.rechnen(KETTE(cls), { breite: 1280 }), "position")).toBe("sticky");
    });
  }
  it("couché (pointeur grossier, hauteur ≤ 500 px), aucun en-tête d'écran ne colle", () => {
    expect(REFONTE_TELEFON_KLEBEND_CSS).toMatch(/@media \(pointer:coarse\) and \(max-height:500px\)\{\s*\.shell \.main \.schirm-kopf,[^{]*\{position:static\}/);
  });
  it("③ couché, l'en-tête de la recherche de l'app ne colle plus (clavier sorti : 84 px sur 118)", () => {
    expect(REFONTE_TELEFON_KLEBEND_CSS).toMatch(/@media \(pointer:coarse\) and \(max-height:500px\)\{[^}]*\}\s*\.modal-bg>\.suche-modal>\.modal-h\{position:static\}/);
    const tel = R.rechnen([racine(), el("body", []), el("div", ["modal-bg"]), el("div", ["modal", "suche-modal"]), el("div", ["modal-h"])], { breite: 568, zeiger: "fein" });
    expect(R.wert(tel, "position"), "pointeur fin : le bureau et la tablette gardent l'en-tête collé").toBe("sticky");
  });
  it("③ couché, en-tête et pied des feuilles de la phase C défilent avec elles (Checkliste : 6 px de contenu sur 144)", () => {
    for (const sel of [".phc-voile>.phc-panel>.ckl>.ckl-kopf", ".phc-voile>.phc-panel>.ckl>.ckl-akt", ".phc-voile>.phc-panel>.akt>.akt-kopf", ".phc-voile>.phc-panel>.dka>.dka-kopf", ".phc-voile>.phc-panel>.kvb>.kvb-kopf"])
      expect(REFONTE_TELEFON_KLEBEND_CSS.split("@media (pointer:coarse) and (max-height:500px)")[1]).toContain(sel);
    expect(REFONTE_TELEFON_KLEBEND_CSS.split("@media (pointer:coarse) and (max-height:500px)")[1]).toContain(".phc-voile .ckl-tab-wrap{max-height:none}".replace(".phc-voile .ckl-tab-wrap", ".phc-voile .akt-tab-wrap,.phc-voile .dka-tab-wrap,.phc-voile .ckl-tab-wrap"));
    const kette = [racine(), el("body", []), el("div", ["phc-voile"]), el("div", ["phc-panel"]), el("div", ["ckl"]), el("header", ["ckl-kopf"])];
    expect(R.wert(R.rechnen(kette, { breite: 568 }), "position"), "pointeur fin : l'en-tête reste collé").toBe("sticky");
  });
  it("aucune taille ni couleur en dur : seulement des jetons", () => {
    const corps = REFONTE_TELEFON_KLEBEND_CSS.replace(/@media[^{]*\{/g, "");
    expect(corps).not.toMatch(/\d+px/);
    expect(corps).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
});
