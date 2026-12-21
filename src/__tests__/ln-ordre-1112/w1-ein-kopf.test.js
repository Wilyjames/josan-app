// ============================================================
//  LN-ORDRE · WAGON W1 (12.11.2026) — UNE SEULE TÊTE.
//  Interrupteur `ln:ordre_kopf` ("an"), AUS par défaut. Concept :
//  docs/ln-ordre/KONZEPT.md §5 « Ce qui disparaît ». Banc node seulement.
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
import { lnOrdreKopfAn, lnOrdreKopfSetzen, LN_ORDRE_KOPF_SCHALTER } from "../../modules/ln/lnOrdre.js";
import LnKopf from "../../modules/ln/components/LnKopf.jsx";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";

const TAG = "09.11-15.11";
function woche() {
  const b = emptyBlock();
  b.addr = "Adresse-A";
  for (let d = 0; d < 5; d++) { b.titles[d] = "Baustelle-A"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde-A", anr: "A-0001" }; }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA-1" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date("2026-11-09T00:00:00.000Z").toISOString(), blocks: [b] };
}
const rendre = () => {
  const w = woche();
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, { data: { weeks: [w], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA-1" }] } },
      week: w, wi: 0, lnState: {}, setLnState: () => {}, updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole: "lnb" })));
};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnOrdreKopfSetzen(null));

describe("W1 · une seule tête", () => {
  it("AUS par défaut, nom du runbook", () => {
    lnOrdreKopfSetzen(null);
    expect(lnOrdreKopfAn()).toBe(false);
    expect(LN_ORDRE_KOPF_SCHALTER).toBe("ln:ordre_kopf");
    expect(readFileSync("docs/schalter/ln-ordre-kopf.md", "utf8")).toContain("ln:ordre_kopf");
  });
  it("LnKopf : « ohne RE » seulement avec mitRe (AUS = la phrase d'hier)", () => {
    const b = { ohneLn: 2, ohneRe: 3, komplett: 1, gesamt: 5 };
    const hier = renderToStaticMarkup(createElement(LnKopf, { bilanz: b, zuPruefen: 1 }));
    expect(hier).not.toContain("ohne RE");
    expect(hier).toContain("2 Schichten ohne LN · 1 Rückgabe zu prüfen · 1/5 Tage komplett");
    const neu = renderToStaticMarkup(createElement(LnKopf, { bilanz: b, zuPruefen: 1, mitRe: true }));
    expect(neu).toContain("2 Schichten ohne LN · 1 Rückgabe zu prüfen · 3 Schichten ohne RE · 1/5 Tage komplett");
    const nurRe = renderToStaticMarkup(createElement(LnKopf, { bilanz: { ohneRe: 1, komplett: 0, gesamt: 1 }, mitRe: true }));
    expect(nurRe).toContain("1 Schicht ohne RE");
    expect(nurRe).not.toContain("Alles erledigt");
  });
  it("AUS : les quatre tuiles sont là", () => {
    lnOrdreKopfSetzen(false);
    const h = rendre();
    expect(h).toContain('class="kpis"');
    expect(h).toContain("Tage komplett (LN &amp; RE)");
  });
  it("le bandeau « OHNE Leistungsnachweis » est gardé par l'interrupteur (au rendu serveur, les compteurs chargent encore : on le lit dans le code)", () => {
    const src = readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8");
    const i = src.indexOf("Schicht(en) OHNE Leistungsnachweis");
    expect(i).toBeGreaterThan(0);
    expect(src.slice(src.lastIndexOf("{!mgmt.zaehlerLaedt && bilanz.ohneLn > 0 && !kopfAn &&", i), i)).toContain('className="warn-gross"');
    expect(src.lastIndexOf("{!mgmt.zaehlerLaedt && bilanz.ohneLn > 0 && !kopfAn &&", i)).toBeGreaterThan(i - 600);
  });
  it("AN : plus de tuiles ni de bandeau « OHNE Leistungsnachweis » ; la tête reste, avec son geste", () => {
    lnOrdreKopfSetzen(true);
    const h = rendre();
    expect(h).not.toContain('class="kpis"');
    expect(h).not.toContain("Tage komplett (LN &amp; RE)");
    expect(h).not.toContain("Schicht(en) OHNE Leistungsnachweis");
    expect(h).toContain('data-anker="ln.kopf"');
    expect(h).toContain('data-anker="ln.kopf-anmahnen"');
  });
});
