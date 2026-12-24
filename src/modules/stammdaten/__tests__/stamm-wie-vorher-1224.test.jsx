// stammdaten:wie_vorher_1224 — AUS : la section telle quelle ; AN : en bas, fermée, entière ; l'Arbeitszeitregelung de nouveau en haut ; la colonne du nom.
import { afterEach, expect, it } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { infoUntenCss } from "../../../lib/infoUnten1223.jsx";
import StammUnten from "../StammUnten.jsx";
import { STAMM_WIE_VORHER, stammWieVorherAn } from "../stammWieVorher1224.js";
import { NAME_WIE_VORHER_CSS } from "../MaNameFeld.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const Sec = ({ n, t, sub, anker, children }) => <section className="sec" data-anker={anker}><i>{n}</i><b>{t}</b><p>{sub}</p>{children}</section>;
const props = { n: "🧩", t: "EINSTELLUNGEN: WAS FEHLT", sub: "Satz.", anker: "stammdaten.was_fehlt_abschnitt" };
const zeigen = () => html(<StammUnten Sec={Sec} titel="Einstellungen: Was fehlt" innen="stammdaten.was_fehlt" {...props}><p>Inhalt</p></StammUnten>);

it("AUS (absente ou autre valeur) : la section d'aujourd'hui, au nœud près", () => {
  for (const k of [{}, { [STAMM_WIE_VORHER]: "aus" }, { [STAMM_WIE_VORHER]: true }]) { karte(k); expect(stammWieVorherAn()).toBe(false); expect(zeigen()).toBe(html(<Sec {...props}><p>Inhalt</p></Sec>)); }
  expect(infoUntenCss()).toContain('[data-anker="stammdaten.arbzg_regelung"]{order:1');
});
it("AN : une ligne fermée, le titre et tout le contenu y sont", () => {
  karte({ [STAMM_WIE_VORHER]: "an" }); const h = zeigen();
  expect(h).toMatch(/^<details class="gu" data-anker="stammdaten\.was_fehlt_abschnitt">/); expect(h).toContain("Einstellungen: Was fehlt"); expect(h).toContain("<p>Inhalt</p>");
});
it("AN : aucune règle ne descend plus l'Arbeitszeitregelung ; le reste de css:info_unten_1223 ne bouge pas", () => {
  const aus = infoUntenCss(); karte({ [STAMM_WIE_VORHER]: "an" });
  expect(infoUntenCss()).toBe(aus.replace('.content:has(>.stamm-schirm)>[data-anker="stammdaten.arbzg_regelung"]{order:1;margin-top:var(--sp-4)}', ""));
});
it("la colonne du nom : 28 signes, plus large seulement pour un nom plus long, jamais au téléphone", () => {
  expect(NAME_WIE_VORHER_CSS).toMatch(/^@media\(min-width:621px\)/); expect(NAME_WIE_VORHER_CSS).toContain("min-width:max(28ch,100%)"); expect(NAME_WIE_VORHER_CSS).toContain("field-sizing:content");
});
