// ============================================================
//  TAGESBERICHT · INTÉGRATION B (Dialog) + E (Ziele) + D3 — les points où les lots se croisent (D3 venue par
//  l'intégration D, TB.2).
//  ① les onglets de Tagesberichte Team : …, Vertretung, Ziele (une clé seule : la liste de son lot ; aucune : hier) ;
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

describe("① Tagesberichte Team : l'ordre des onglets D3 + E", () => {
  const HIER = ["cockpit", "kalender", "lesen", "stamm"];
  it("aucune clé : les onglets d'hier", () => {
    Z.karte = MODUL;
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual(HIER);
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual(HIER);
  });
  it("Vertretung seule, Ziele seule : chacune en dernier", () => {
    Z.karte = { ...MODUL, "tagesbericht:vertretung": "an" };
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual([...HIER, "vertretung"]);
    Z.karte = { ...MODUL, "tagesbericht:ziele": "an" };
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual([...HIER, "ziele"]);
  });
  it("les deux clés : …, Vertretung, Ziele — dans les onglets ET dans la bande", () => {
    Z.karte = { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:ziele": "an" };
    expect(reiterVon(html(createElement(TagesberichteTeam, { heute: HEUTE })))).toEqual([...HIER, "vertretung", "ziele"]);
    expect(Z.meldungen.at(-1)[1].bereiche.map((x) => x.id)).toEqual([...HIER, "vertretung", "ziele"]);
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "ziele" }))).toContain('data-panel="ziele"');
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "vertretung" }))).toContain('data-panel="vertretung"');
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
