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
  const css = infoUntenCss(); expect(css.match(/display:none/g)).toHaveLength(1); expect(css).toContain(".iu-ort{display:none}");
  expect(css.match(/@media/g).length).toBe(css.match(/@media screen and \(min-width:(1024|768)px\)/g).length); expect(css).not.toMatch(/\.side|\.mobbar|\.zentrale|!important/);
});
it("le Planungsassistent reste ouvert au-dessus du tableau, comme avant (Chef, 24.12) : la feuille n'y touche pas", () => { expect(infoUntenCss()).not.toContain("pa2"); });
it("un mode en cours, une saisie ouverte et « Plan senden » restent en haut", () => { expect(infoUntenCss()).toContain('.geld-banner:not(.gb-fokus,[style*="dashed"],[data-anker="plan.senden-zeile"],:has(button,input,.jw))'); expect(ORTE).toHaveLength(3); });
it("Speicher : l'avertissement reste au-dessus de « Dateien freigeben » ; Stundenlöhne garde son ordre (ses textes disent « oben »)", () => { const css = infoUntenCss(); expect(css).not.toContain("speicher"); expect(css).not.toContain("loehne"); });
it("Chef, 24.12. « tu me les remets » : la question à Josan, la matrice, la Ablage du Lohn-Monat et WhatsApp ne descendent plus", () => {
  const css = infoUntenCss(); for (const x of [".card.ja", ".dist-korr", "lohnkosten-ablage", "rf-komm-wa"]) expect(css, x).not.toContain(x);
});
