// ============================================================
//  TAGESBERICHT · INTÉGRATION B (Dialog) + E (Ziele) — les deux points où les lots se croisent (variante SANS D3 :
//  la Vertretung arrive par l'intégration D).
//  ① les onglets de Tagesberichte Team : …, Ziele (la clé seule : la liste de son lot ; aucune : hier ; la clé
//     tagesbericht:vertretung n'ajoute rien sans D3) ;
//  ② sous une tâche (TagEditor → ThemaKarte `zusatz`) : « Bezug zu Ziel » (E) PUIS le fil du dialogue (B) ;
//     une seule clé : son bloc seul ; aucune : la carte d'hier.
//  Noms et données de démo seulement.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ karte: {}, meldungen: [] }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: () => false,
  useModulBandMelden: (view, daten) => { Z.meldungen.push([view, daten]); },
}));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return false; }, kontoAktuell: () => "konto-ich" }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));

import { demoSpeicherErstellen, _demoZieleZuruecksetzen, _demoZuruecksetzen } from "../demo.js";
import { _bancClientSetzen } from "../repository.js";
import { queryClient } from "../../../data/queryClient.js";
import TagEditor from "../components/TagEditor.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";

const HEUTE = "2026-11-24";
const MODUL = { "tagesbericht:modul": "an" };
const html = (el) => renderToStaticMarkup(el);
const reiterVon = (t) => [...t.matchAll(/data-reiter="([a-z]+)"/g)].map((m) => m[1]);

beforeEach(() => {
  Z.karte = {}; Z.meldungen = [];
  _bancClientSetzen({ rpc: async () => ({ data: { ok: true }, error: null }) });
  queryClient.clear();
  _demoZuruecksetzen(); _demoZieleZuruecksetzen();
});
afterEach(() => { _bancClientSetzen(null); queryClient.clear(); });

describe("① Tagesberichte Team : l'onglet E (sans D3)", () => {
  const HIER = ["cockpit", "kalender", "lesen", "stamm"];
  it("aucune clé : les onglets d'hier", () => {
    Z.karte = MODUL;
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual(HIER);
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual(HIER);
  });
  it("Ziele seule : en dernier — dans les onglets ET dans la bande", () => {
    Z.karte = { ...MODUL, "tagesbericht:ziele": "an" };
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual([...HIER, "ziele"]);
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual([...HIER, "ziele"]);
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "ziele" }))).toContain('data-panel="ziele"');
  });
  it("sans D3, la clé tagesbericht:vertretung n'ajoute aucun onglet (avec ou sans Ziele)", () => {
    Z.karte = { ...MODUL, "tagesbericht:vertretung": "an" };
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual(HIER);
    Z.karte = { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:ziele": "an" };
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual([...HIER, "ziele"]);
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "vertretung" }))).toContain('data-panel="cockpit"');
  });
});

describe("② sous une tâche : « Bezug zu Ziel » (E) puis le fil du dialogue (B)", () => {
  const bericht = () => demoSpeicherErstellen({ heute: HEUTE }).lesen({ von: "2026-11-01", bis: HEUTE });
  const faden = (t) => createElement("div", { className: "banc-faden", "data-thema": t.id });
  const zaehle = (s, re) => (s.match(re) || []).length;

  it("les deux : chaque tâche porte les deux blocs, Ziel d'abord", () => {
    Z.karte = { ...MODUL, "tagesbericht:ziele": "an" };
    const a = html(createElement(TagEditor, { bericht: bericht(), datum: "2026-11-20", themaZusatz: faden }));
    const n = zaehle(a, /class="tb-thema"/g);
    expect(n).toBeGreaterThan(0);
    expect(zaehle(a, /class="tb-ziel-bezug"/g)).toBe(n);
    expect(zaehle(a, /class="banc-faden"/g)).toBe(n);
    expect(a.indexOf('class="tb-ziel-bezug"')).toBeLessThan(a.indexOf('class="banc-faden"'));
  });
  it("une seule : son bloc seul ; aucune : la carte d'hier (au bit près)", () => {
    Z.karte = MODUL;
    const b = bericht();
    const hier = html(createElement(TagEditor, { bericht: b, datum: "2026-11-20" }));
    const nurB = html(createElement(TagEditor, { bericht: b, datum: "2026-11-20", themaZusatz: faden }));
    expect(nurB).toContain("banc-faden");
    expect(nurB).not.toContain("tb-ziel-bezug");
    expect(nurB.replace(/<div class="banc-faden" data-thema="[^"]*"><\/div>/g, "")).toBe(hier);
    expect(hier).not.toMatch(/tb-ziel|banc-faden/);
    Z.karte = { ...MODUL, "tagesbericht:ziele": "an" };
    const nurE = html(createElement(TagEditor, { bericht: b, datum: "2026-11-20" }));
    expect(nurE).toContain("tb-ziel-bezug");
    expect(nurE).not.toContain("banc-faden");
  });
});
