// ============================================================
//  M12 · lot 5 « emoji des composants communs » (05.12) — clé ui:emoji_gemeinsam_1205 : sous AN, l'icône au trait.
//  La loupe (ListenFilter, ModulSuche, ModulNavigation, FilterSuche), « Verbunden » (VerbundenKnopf) et le badge du QR
//  à l'écran du sheet de protocole Fuhrpark. Les étiquettes IMPRIMÉES gardent 🚗 (QrCode.jsx / druckeQrEtiketten intouchés).
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { EMOJI_GEMEINSAM_SCHALTER, gemI } from "../../modules/gemeinsam/emojiGemeinsam.jsx";
import ListenFilter from "../../modules/gemeinsam/ListenFilter.jsx";
import ModulSuche from "../../modules/gemeinsam/ModulSuche.jsx";
import ModulNavigation from "../../modules/gemeinsam/ModulNavigation.jsx";
import { navStart } from "../../modules/gemeinsam/modulNavigation.js";
import FilterSuche from "../../modules/suche/FilterSuche.jsx";
import VerbundenKnopf from "../../modules/smart/components/VerbundenKnopf.jsx";
import { QrCode } from "../../components/QrCode.jsx";

const AN = () => schalterLeserSetzen(() => ({ [EMOJI_GEMEINSAM_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));
const leer = () => {};
const nav = () => ({ modulId: "probe", ...navStart({ gruppe: "baustelle" }), kw: { jahr: 2026, kw: 44 }, schmal: false, aktiveFilter: 0, setSuche: leer,
  setFilter: leer, filterLeeren: leer, setGruppe: leer, setKw: leer, kwSchritt: leer, kwHeute: leer, setSheetOffen: leer, zuruecksetzen: leer });
const EMO = /[\p{Extended_Pictographic}]/u;
const LUPE = /<span class="fsearch-ic" aria-hidden="true"><svg[^>]*class="[^"]*zeile-ic/;

const ELEMENTE = {
  ListenFilter: () => h(ListenFilter, { lf: { q: "", setQ: leer, aktiv: false, treffer: 0, gesamt: 0 }, label: "Fahrzeuge filtern" }),
  ModulSuche: () => h(ModulSuche, { modulId: "fuhrpark", quellen: [], label: "Fuhrpark durchsuchen" }),
  ModulNavigation: () => h(ModulNavigation, { nav: nav(), suche: "Suchen", filter: [], gruppen: [] }),
  FilterSuche: () => h(FilterSuche, { wert: "", setzen: leer, label: "Suche" }),
};

describe("lot 5 · clé AN : la loupe devient l'icône « suche »", () => {
  for (const [n, el] of Object.entries(ELEMENTE)) it(n, () => {
    const aus = renderToStaticMarkup(el());
    expect(aus).toContain('aria-hidden="true">🔍</span>');
    AN();
    const an = renderToStaticMarkup(el());
    expect(an).toMatch(LUPE); expect(an).not.toContain("🔍"); expect(EMO.test(an)).toBe(false);
    expect(an.replace(/<span class="fsearch-ic" aria-hidden="true">.*?<\/svg><\/span>/, "")).toBe(aus.replace('<span class="fsearch-ic" aria-hidden="true">🔍</span>', ""));
  });
});

describe("lot 5 · clé AN : « Verbunden »", () => {
  it("l'icône « link », puis le mot ; le bouton garde son nom, son titre et ses ancres", () => {
    AN();
    const an = renderToStaticMarkup(h(VerbundenKnopf, { objekt: { art: "fahrzeug", id: "F-1" }, an: true }));
    expect(an).not.toContain("🔗"); expect(an).toMatch(/<svg[^>]*zeile-ic/); expect(an).toContain("Verbunden</button>");
    expect(an).toContain('data-anker="verbunden-oeffnen"'); expect(an).toContain('aria-expanded="false"');
  });
});

describe("lot 5 · le badge du QR", () => {
  it("à l'écran du sheet : AUS 🚗 (la chaîne d'hier) ; AN l'icône « auto »", () => {
    expect(gemI("🚗")).toBe("🚗");
    AN();
    const an = renderToStaticMarkup(h(QrCode, { value: "https://example.invalid/fz/F-1", size: 96, label: "XX-AB 101", badge: gemI("🚗") }));
    expect(an).not.toContain("🚗"); expect(an).toMatch(/<span aria-hidden="true" style="margin-right:4px"><svg/);
    const sheet = fs.readFileSync("src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "utf8");
    expect(sheet).toContain('label={fahrzeug.kennzeichen} badge={gemI("🚗")} />');
  });
  it("IMPRIMÉ : inchangé — les étiquettes du Fuhrpark passent toujours « 🚗 » en texte, QrCode.jsx l'écrit tel quel", () => {
    const fp = fs.readFileSync("src/modules/fuhrpark/components/FuhrparkBereich.jsx", "utf8");
    expect(fp.split('badge: "🚗"').length - 1).toBe(2);
    const qr = fs.readFileSync("src/components/QrCode.jsx", "utf8");
    expect(qr).toContain("${it.badge ? `${escapeHtml(it.badge)} ` : \"\"}");
    expect(qr).not.toContain("emojiGemeinsam");
  });
});
