// ============================================================
//  LN-ORDRE · WAGON W7 (12.11.2026) — LA FEUILLE DU MODULE (D4).
//  Interrupteur `ln:ordre_css` ("an"), AUS par défaut. Banc node : la feuille
//  est lue en texte (bornée, sans couleur en dur, sans classe inventée) et
//  l'écran est rendu côté serveur (l'attribut seulement sous AN). Le rendu
//  visuel (390 / 1280 px) : bancs navigateur de M2.chef-preuves.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { emptyBlock } from "../../lib/woche.js";
import { css as MAISON } from "../../styles.js";
import { lnOrdreCssAn, lnOrdreCssSetzen, LN_ORDRE_CSS_SCHALTER } from "../../modules/ln/lnOrdre.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";

const BLATT = readFileSync("src/modules/ln/ln-ordre.css", "utf8");
const OHNE_KOMMENTAR = BLATT.replace(/\/\*[\s\S]*?\*\//g, "");
const GRENZE = '.ln-mgmt[data-ln-css="an"]';
const TAG = "09.11-15.11";
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Baustelle-A"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde-A", anr: "A-0001" }; }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA-1" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date("2026-11-09T00:00:00.000Z").toISOString(), blocks: [b] };
}
const rendre = () => { const w = woche(); return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
  createElement(LnManagementView, { data: { weeks: [w], stammdaten: { mitarbeiter: [] } }, week: w, wi: 0, lnState: {}, setLnState: () => {},
    updateWeek: () => {}, msgs: [], setMsgs: () => {}, toast: () => {}, akteur: "LN-Management", drole: "lnb" }))); };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnOrdreCssSetzen(null));

describe("W7 · la feuille du module", () => {
  it("AUS par défaut, nom du runbook ; la feuille est importée par l'écran", () => {
    lnOrdreCssSetzen(null);
    expect(lnOrdreCssAn()).toBe(false);
    expect(LN_ORDRE_CSS_SCHALTER).toBe("ln:ordre_css");
    expect(readFileSync("docs/schalter/ln-ordre-css.md", "utf8")).toContain("ln:ordre_css");
    expect(readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8")).toContain('import "../ln-ordre.css";');
  });
  it("CHAQUE sélecteur est borné à l'attribut (aucune règle ne sort de l'écran LN)", () => {
    const selektoren = [...OHNE_KOMMENTAR.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => s && !s.startsWith("@"));
    expect(selektoren.length).toBeGreaterThan(3);
    for (const gruppe of selektoren) for (const s of gruppe.split(",").map((x) => x.trim()).filter(Boolean)) expect(s.startsWith(GRENZE), s).toBe(true);
  });
  it("aucune couleur en dur", () => {
    expect(OHNE_KOMMENTAR).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
  it("aucune classe inventée : chaque classe visée existe dans la feuille de la maison", () => {
    const klassen = [...new Set([...OHNE_KOMMENTAR.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]))];
    for (const k of klassen) expect(MAISON.includes(`.${k}`), k).toBe(true);
  });
  it("l'écran : AUS sans l'attribut, AN avec", () => {
    lnOrdreCssSetzen(false);
    expect(rendre()).not.toContain("data-ln-css=");
    lnOrdreCssSetzen(true);
    expect(rendre()).toContain('class="ln-mgmt rf-ln" data-anker="ln" data-ln-css="an"');
  });
});
