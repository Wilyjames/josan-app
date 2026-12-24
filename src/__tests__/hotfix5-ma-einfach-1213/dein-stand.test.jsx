// ============================================================
//  Z1 · HOTFIX 5 (13.12.2026) — « Dein Stand » : le Zwilling du Mitarbeiter en mots de chantier (clé ma:zwilling_einfach_1213).
//   ① AUS : Heute au caractère près (les empreintes de prod du banc K2, mêmes seeds, même horloge) ; la carte
//      « keine Funktion » et la bande restent comme hier quand leurs clés sont allumées ;
//   ② AN : une seule carte sous l'en-tête — HF5 bis (concept ch. 6) : SA chaîne (Schicht, Fahrt, Unterkunft, Material,
//      Dokumente ; pas lu = « noch nicht bekannt ») puis la seule chose à faire avec son bouton ; aucun mot de bureau, aucun montant ;
//      vue empruntée → rien ; « keine Funktion » et la bande/le tiroir ne sont plus montés ;
//   ③ l'ordre de Heute au téléphone (HOTFIX 11.11 de la propriétaire) ne bouge pas : la carte est collée à l'en-tête.
//  Données inventées (seed de DEV).
// ============================================================
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ohneInfo1223 } from "../_heute-info-1223.js";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { PROD_1377 } from "../k2-mein-zwilling-ma-1205/karte.js";

const MaHeute = (await import("../../modules/ma-design/MaHeute.jsx")).default;
const MeinZwillingPlatz = (await import("../../modules/maHeute/components/MeinZwillingPlatz.jsx")).default;
const { default: MaZwilling, MaZwillingDarstellung } = await import("../../modules/zwillingRegler/raccord7/MaZwilling.jsx");
const { DeinStandKarte, BUERO_WOERTER, MA_EINFACH_SCHALTER, ohneBetrag } = await import("../../modules/maHeute/components/DeinStand.jsx");
const { heuteSeed } = await import("../../modules/ma-design/vorschau/heuteSeed.js");

// Les empreintes de Heute en prod (banc K2, k2-mein-zwilling-ma-1205/mein-zwilling-ma.test.jsx, constante HIER) : même seed, même horloge.
const HIER = { vor: "e28f4c4a7e0af6a605000968fa9346a4", laeuft: "de4bb7c26701211ffddbd7556a472d91", nach: "87103a1740f35a18558c50e042346bb9", frei: "25a6f155ed171c729d966d42ac35d41f" };
const md5 = (s) => createHash("md5").update(nameVorher(s)).digest("hex");
const karte = (k) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); };
const ZW = { "zwilling:mein_zwilling_ma_1205": "an", "zwilling:raccord_7_1213": "an" };
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:30:00")); });
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); vi.useRealTimers(); });

const qc = (seed) => { const c = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  c.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins || [] }); c.setQueryData(["sonstige_antraege", "papierkorb"], []); c.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); return c; };
function heute(moment, { nurLesen = false, leer = false } = {}) {
  const seed = heuteSeed(moment);
  let props = nurLesen ? { ...seed.props, q: { ...seed.props.q, nurLesen: true } } : seed.props;
  if (leer) props = { ...props, vorgabe: { ...props.vorgabe, aufgaben: { liste: [], erledigt: 2, gelesen: true }, aushaenge: [] } };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc(seed) }, createElement(MaHeute, props)));
}
const karteVon = (h) => { const i = h.indexOf('data-anker="dein-stand"'); return i < 0 ? "" : h.slice(h.lastIndexOf("<div", i), h.indexOf("</section></div>", i) + 16); };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("① AUS : Heute d'aujourd'hui, au caractère près", () => {
  for (const m of ["vor", "laeuft", "nach", "frei"]) {
    it(`${m} : l'empreinte de prod`, () => {
      karte(PROD_1377);
      expect(md5(ohneInfo1223(heute(m)))).toBe(HIER[m]);
    });
  }
  it("clé « aus » ou « ein » : rien ; la carte « keine Funktion » reste la carte d'hier", () => {
    for (const v of [undefined, "aus", "ein"]) {
      karte({ ...PROD_1377, ...ZW, ...(v ? { [MA_EINFACH_SCHALTER]: v } : {}) });
      expect(heute("vor")).not.toContain('data-anker="dein-stand"');
      expect(renderToStaticMarkup(createElement(MeinZwillingPlatz))).toContain("keine Funktion");
    }
  });
});

describe("② AN : « Dein Stand », en mots de chantier", () => {
  beforeEach(() => karte({ ...PROD_1377, ...ZW, [MA_EINFACH_SCHALTER]: "an" }));
  // HF5 bis (Z1, 13.12, concept ch. 6) : la carte est SA chaîne + la seule prochaine action. Le seed de DEV n'a pas de plan
  // (q.data null), ni Fuhrpark ni Unterkunft lus : la chaîne le dit (« noch nicht bekannt »), jamais un faux ✓.
  it("sa chaîne, puis la seule chose à faire avec son bouton ; sous l'en-tête", () => {
    const h = heute("vor");
    const k = karteVon(h);
    // Arbitrage Z1 (13.12, revue d'intégration) : la tâche de « Für dich » n'est plus répétée sous « Als Nächstes » (doublon) ;
    // la carte garde SA chaîne, la ligne reste UNE fois, dans la liste (son bouton, sa Frist). Voir « un seul exemplaire » plus bas.
    expect(text(k)).toMatch(/^Dein Stand Schicht noch nicht bekannt .*Dokumente zu tun 2 zum Unterschreiben/);
    expect(text(k)).not.toContain("Als Nächstes");
    expect(k).not.toContain('data-geste="dein-stand.jetzt"');
    expect(text(k)).not.toMatch(/✓|bereit/);   // rien de lu : aucun faux ✓
    // collée à l'en-tête : avant « Alles zur Schicht »
    expect(h.indexOf('data-anker="dein-stand"')).toBeLessThan(h.indexOf("Alles zur Schicht"));
  });
  it("aucun mot de bureau, aucun montant, sur aucun moment", () => {
    for (const m of ["vor", "laeuft", "nach", "frei"]) {
      const t = text(karteVon(heute(m)));
      expect(t, m).toContain("Dein Stand");
      for (const w of BUERO_WOERTER) expect(t, `${m}: ${w}`).not.toContain(w);
      expect(t, m).not.toMatch(/€|EUR/);
    }
    expect(text(karteVon(heute("frei")))).not.toContain("Als Nächstes");   // arbitrage Z1 13.12 : plus de doublon de « Für dich »
  });
  it("un seul exemplaire : chaque tâche de « Für dich » n'apparaît qu'une fois sur Heute (arbitrage Z1 13.12)", () => {
    for (const [m, verb] of [["vor", "Dokumente zur Unterschrift"], ["frei", "Tankbeleg"]]) {
      const h = heute(m);
      expect(text(h).split(verb).length - 1, `${m}: ${verb}`).toBe(1);
      expect(h, m).not.toContain('data-geste="dein-stand.jetzt"');
    }
  });
  it("rien à faire : la chaîne seule, sans « Als Nächstes » ; vue empruntée : rien", () => {
    const leer = karteVon(heute("vor", { leer: true }));
    expect(leer).toContain('data-anker="dein-stand"');
    expect(text(leer)).not.toContain("Als Nächstes");
    expect(heute("vor", { nurLesen: true })).not.toContain('data-anker="dein-stand"');
  });
  it("les cartes en mots de bureau ne sont plus montées", () => {
    expect(renderToStaticMarkup(createElement(MeinZwillingPlatz))).toBe("");
    expect(renderToStaticMarkup(createElement(MaZwilling, { an: true, name: "MA-13", daten: { weeks: [] }, me: { id: "ma13" } }))).toBe("");
    expect(heute("vor")).not.toMatch(/keine Funktion|Funktionen, Abläufe|Mein Zwilling öffnen/);
  });
});

describe("la carte elle-même", () => {
  it("au plus trois lignes, dans l'ordre : Schicht, la chose à faire ; « Alles erledigt » seulement s'il n'y a rien", () => {
    const voll = renderToStaticMarkup(createElement(DeinStandKarte, { schicht: { text: "Mo 14.12. · 06:00 · Musterbahnhof" }, jetzt: { verb: "Schicht bestätigen", tuer: () => {} } }));
    expect(text(voll)).toBe("Jetzt dran Nächste Schicht Mo 14.12. · 06:00 · Musterbahnhof Schicht bestätigen");
    const ok = renderToStaticMarkup(createElement(DeinStandKarte, { erledigt: true }));
    expect(text(ok)).toBe("Dein Stand Alles erledigt");
    expect(renderToStaticMarkup(createElement(DeinStandKarte, {}))).toBe("");
    expect(renderToStaticMarkup(createElement(DeinStandKarte, { erledigt: true, nurLesen: true }))).toBe("");
  });
  it("les montants tombent du sous-texte, les dates restent", () => {
    expect(ohneBetrag("KA-118 · 68,40 € gesendet am Mo., 02.11. · +1 weiterer")).toBe("KA-118 · +1 weiterer");
    expect(ohneBetrag("Leistungsnachweis BS-021 · am 02.11.")).toBe("Leistungsnachweis BS-021 · am 02.11.");
  });
  it("la bande d'hier existe toujours (clé éteinte) : rendu par MaZwillingDarstellung", () => {
    expect(renderToStaticMarkup(createElement(MaZwillingDarstellung, { naechste: null, s: null }))).toContain("Zwilling");
  });
});
