// ============================================================
//  TAGESBERICHT · G1 — OÙ LES AUFTRÄGE SE MONTENT (rendu RÉEL, react-dom/server).
//  ① « Mein Tagesbericht » :
//     · clé AUS (sans carte, module seul, clé « aus », clé sans module) = le rendu d'hier, MÊMES OCTETS (empreinte du
//       banc datenschutz-hinweis, mêmes doubles), le bloc n'est jamais monté ;
//     · AN : le bloc « Aufträge » au-dessus de l'éditeur, onglet Tag seulement, jamais en lecture (nurLesen).
//  ② « Tagesberichte Team » :
//     · clé AUS : les quatre onglets d'hier, la bande reçoit les MÊMES objets (aucun onglet « Aufträge ») ;
//       un onglet de départ « auftraege » retombe sur le Cockpit ;
//     · AN : l'onglet « Aufträge » en dernier (et après « Stand » sous tagesbericht:erinnerung), il monte l'écran de
//       la leitung, sans la barre de période.
//  hooks.js, TagEditor, MeineDaten, les écrans voisins et la bande sont des doubles. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";

const D = vi.hoisted(() => ({ block: [], leitung: [], band: [], bandAn: false, editor: 0 }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useHinweis: () => null,
  useTagSpeichern: () => ({ speichern: () => {} }),
  useTeam: () => ({ team: { personen: [] }, laden: false, fehler: null }),
  useStamm: () => ({ stamm: null }),
}));
vi.mock("../components/TagEditor.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function TagEditor(p) { D.editor += 1; return ce("div", { "data-tageditor": p.datum, "data-nurlesen": String(p.nurLesen) }, "TagEditor"); } };
});
vi.mock("../components/MeineDaten.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function MeineDaten(p) { return ce("section", { "data-meine-daten": p.id }, "MeineDaten"); } };
});
vi.mock("../components/AuftraegeBlock.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function AuftraegeBlock(p) { D.block.push(p); return ce("section", { "data-auftraege-block": p.datum }, "Aufträge"); } };
});
vi.mock("../components/AuftraegeLeitung.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function AuftraegeLeitung(p) { D.leitung.push(p); return ce("section", { "data-auftraege-leitung": p.heute }, "AuftraegeLeitung"); } };
});
vi.mock("../components/TeamCockpit.jsx", () => ({ default: function TeamCockpit() { return null; } }));
vi.mock("../components/StammEditor.jsx", () => ({ default: function StammEditor() { return null; } }));
vi.mock("../components/ErfassungsStand.jsx", () => ({ default: function ErfassungsStand() { return null; } }));
vi.mock("../components/PersonLeser.jsx", () => ({ default: function PersonLeser() { return null; } }));
vi.mock("../components/TeamKalender.jsx", () => ({ default: function TeamKalender() { return null; } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: [], grund: null }) }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: (v, x) => { D.band.push([v, x]); }, enteteVueAn: () => D.bandAn }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => true }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { AUFTRAG_SCHALTER, ERINNERUNG_SCHALTER } from "../schalter.js";

const HEUTE = "2026-11-24";
D.bericht = {
  profil_id: "p-demo", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "f1", name: "Disposition", position: 1 }],
  zuordnungen: [{ funktion_id: "f1", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: "t1", funktion_id: "f1", titel: "Touren planen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [],
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const BEIDE = { ...MODUL, [AUFTRAG_SCHALTER]: "an" };
const sha = (x) => createHash("sha256").update(x).digest("hex");
// Les empreintes du rendu d'hier (banc datenschutz-hinweis, mêmes doubles) : arrivée (onglet Tag), lecture.
const EMPREINTE_AUS = "61ac52af6e295908ab663577cc5e30a8bdd8e93ba922337eb6cfffb02dff491d";
const EMPREINTE_LESEN = "5527a5ab0075f231ded9c6235129911dde41b5997d3261ddd036b351adf5f034";

beforeEach(() => { D.block.length = 0; D.leitung.length = 0; D.band.length = 0; D.bandAn = false; D.editor = 0; });
afterEach(() => { karte(undefined); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });

describe("① Mein Tagesbericht", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} {...p} />);

  it.each([
    ["sans carte", undefined],
    ["module seul", MODUL],
    ["module, clé « aus »", { ...MODUL, [AUFTRAG_SCHALTER]: "aus" }],
    ["clé « an » sans module", { [AUFTRAG_SCHALTER]: "an" }],
  ])("clé AUS (%s) : le rendu d'hier, mêmes octets ; le bloc n'est jamais monté", (_n, k) => {
    karte(k);
    expect(sha(html())).toBe(EMPREINTE_AUS);
    expect(D.block).toEqual([]);
  });

  it("AN : le bloc « Aufträge » au-dessus de l'éditeur, pour le jour affiché", () => {
    karte(BEIDE);
    const h = html();
    expect(h).toContain(`data-auftraege-block="${HEUTE}"`);
    expect(h.indexOf("data-auftraege-block")).toBeLessThan(h.indexOf("data-tageditor"));
    expect(D.block.at(-1)).toMatchObject({ datum: HEUTE, heute: HEUTE });
    expect(D.editor).toBeGreaterThan(0);
  });

  it("refus · lecture (nurLesen, la GF dans le lecteur), clé AN : jamais le bloc, le rendu de lecture d'hier", () => {
    karte(BEIDE);
    const h = html({ profil: "p-ben", nurLesen: true, bandMelden: false });
    expect(sha(h)).toBe(EMPREINTE_LESEN);
    expect(D.block).toEqual([]);
  });

  it("refus · onglets Jahr / Monat / KW, clé AN : le bloc n'appartient qu'au jour", () => {
    karte(BEIDE);
    for (const a of ["jahr", "monat", "kw"]) {
      D.block.length = 0;
      html({ ansicht: a });
      expect(D.block, a).toEqual([]);
    }
  });
});

describe("② Tagesberichte Team", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagesberichteTeam } = await import("../components/TagesberichteTeam.jsx");
  const html = (p = {}) => renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} {...p} />);
  const reiter = (h) => [...h.matchAll(/data-reiter="([a-z]+)"/g)].map((m) => m[1]);
  const bereiche = () => D.band.at(-1)[1].bereiche;

  it("clé AUS : les quatre onglets d'hier, la bande reçoit les mêmes objets ; « auftraege » de départ retombe sur le Cockpit", () => {
    karte(MODUL);
    const h = html();
    expect(reiter(h)).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    const b1 = bereiche();
    karte({ ...MODUL, [AUFTRAG_SCHALTER]: "aus" });
    html();
    expect(bereiche(), "le même objet").toBe(b1);
    expect(b1.map((x) => x.id)).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    const s = html({ start: "auftraege" });
    expect(s).toContain('data-panel="cockpit"');
    expect(D.leitung).toEqual([]);
  });

  it("AN : l'onglet « Aufträge » en dernier, annoncé à la bande ; il monte l'écran de la leitung, sans barre de période", () => {
    karte(BEIDE);
    expect(reiter(html())).toEqual(["cockpit", "kalender", "lesen", "stamm", "auftraege"]);
    expect(bereiche().map((x) => x.id)).toEqual(["cockpit", "kalender", "lesen", "stamm", "auftraege"]);
    expect(bereiche().at(-1)).toMatchObject({ titel: "Aufträge", segs: ["auftraege"] });
    const h = html({ start: "auftraege" });
    expect(h).toContain('data-panel="auftraege"');
    expect(h).toContain(`data-auftraege-leitung="${HEUTE}"`);
    expect(h).not.toContain('class="tb-navi"');
    expect(D.leitung.at(-1)).toEqual({ heute: HEUTE });
  });

  it("AN avec tagesbericht:erinnerung : « Stand » puis « Aufträge »", () => {
    karte({ ...BEIDE, [ERINNERUNG_SCHALTER]: "an" });
    expect(reiter(html())).toEqual(["cockpit", "kalender", "lesen", "stamm", "stand", "auftraege"]);
  });
});
