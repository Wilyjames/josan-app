// CSS-BUERO (23.12.2026) — css:info_unten_1223 : éteinte par défaut, rien de caché, grand écran seulement, navigation intacte.
import { it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { INFO_UNTEN, infoUnten, infoUntenAn, infoUntenCss, ORTE } from "../infoUnten1223.jsx";
import { neuUntenStil, neuUntenCss } from "../neuUnten1221.jsx";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
it("clé absente ou autre valeur : aucun nœud ; « an » seulement l'allume", () => {
  for (const w of [undefined, "aus", "AN", true, "an "]) { karte(w === undefined ? {} : { [INFO_UNTEN]: w }); expect(infoUntenAn()).toBe(false); expect(infoUnten()).toBe(null); expect(neuUntenStil()).toBe(null); }
  karte({ [INFO_UNTEN]: "an" }); expect(renderToStaticMarkup(neuUntenStil())).toContain("data-info-unten");
});
it("éteinte, css:neu_unten_1221 rend exactement sa feuille ; allumées toutes les deux, les deux feuilles", () => {
  karte({ "css:neu_unten_1221": "an" }); expect(renderToStaticMarkup(neuUntenStil())).toBe(`<style data-neu-unten="">${neuUntenCss()}</style>`);
  karte({ "css:neu_unten_1221": "an", [INFO_UNTEN]: "an" }); const h = renderToStaticMarkup(neuUntenStil()); expect(h).toContain("data-neu-unten"); expect(h).toContain("data-info-unten");
});
it("la feuille ne cache rien d'autre que sa propre ligne, n'agit pas à l'impression, ne touche ni menu ni barre", () => {
  const css = infoUntenCss(); expect(css.match(/display:none/g)).toHaveLength(2); expect(css).toContain(".iu-ort{display:none}");
  expect(css.match(/@media/g).length).toBe(css.match(/@media screen and \(min-width:(1024|768)px\)/g).length); expect(css).not.toMatch(/\.side|\.mobbar|\.zentrale|!important/);
});
it("le Planungsassistent reste au-dessus du tableau : fermé en une ligne, son tiroir l'ouvre ; aucun ordre ne le déplace", () => { const css = infoUntenCss(); expect(css).toContain(".pa2-koerper:not(.pa2-auf)"); expect(css).not.toMatch(/\.pa2\{order/); });
it("un mode en cours, une saisie ouverte et « Plan senden » restent en haut", () => { expect(infoUntenCss()).toContain('.geld-banner:not(.gb-fokus,[style*="dashed"],[data-anker="plan.senden-zeile"])'); expect(ORTE).toHaveLength(5);   // 24.12. : + Kosten & Erlöse, Wirtschaft (der Weg zur Karte des Zwillings)
 });
it("Speicher : l'avertissement reste au-dessus de « Dateien freigeben » ; Stundenlöhne garde son ordre (ses textes disent « oben »)", () => { const css = infoUntenCss(); expect(css).not.toContain("speicher"); expect(css).not.toContain("loehne"); });
it("24.12., Auftrag des Chefs : Wirtschafts-Alarme, Pilotage, Regeln und die DATEV-Einstellungen stehen wieder über der Tabelle der Rentabilität", () => {
  const css = infoUntenCss(); expect(css).not.toMatch(/\.content>\.kf-lt\.stk:has\([^{]*\{order/); expect(css).not.toMatch(/:is\([^{}]*details[^{}]*\)\{order/);
  expect(JSON.stringify(ORTE)).not.toMatch(/"Alarme"|"Baustellen-Pilotage"/); expect(JSON.stringify(ORTE)).toMatch(/Zwilling · Wirtschaftlichkeit[\s\S]*Zwilling · Defizite/);
});
