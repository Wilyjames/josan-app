// ============================================================
//  NETZ · « Steuerung des Netzes » sous la décision du 02.12 (M9, 02.12, lot netz-echt-anwenden, réserve M3 R2).
//  Même mini-rendu que netz-steuerung.test.jsx. Le verlauf porte schalter.standard_frei (20261202000500) et le défaut 3.
//   ① AUS (sans standard_frei) : libellé « global höchstens 1 », choix 0/1, et l'objet ENTIER envoyé comme hier ;
//   ② AN : le menu affiche la valeur en vigueur (3), libellé vrai (« Entscheidung 02.12 … hier nur senken ») ; choix 0, 1, 3 ;
//   ③ AN : baisser « Erinnern » à 1 envoie { stufen_standard: { erinnern: 1 } } SEUL (simulation et Übernehmen) ; le jumeau
//      voit les trois autres à 3 ; remettre 3 retire la clé du brouillon (rien à envoyer).
//  Aucune règle CSS neuve. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

const M = [
  { id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }, { nr: 2, funktion_id: "verwaltung", titel: "Melden" }] },
  { id: "lohn_monat", name: "Monatsabschluss", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Abschluss" }] },
  { id: "rechnung_folge", name: "Rechnung", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Mahnen" }] },
];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const VERLAUF = {
  format: 1, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: 0 })) })),
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null, "ablauf:lohn_monat": "paie",
    "schritt:lohn_monat#1": "paie", "ablauf:rechnung_folge": "kunde", "schritt:rechnung_folge#1": "kunde", "signal:glocke:arbeitsunfall": null,
    "signal:ereignis:arbeitsunfall:pt_0123456789ab": null },   // M9 (01.12) netz-steuerung-4 (1) : un signal pseudonymisé (jeton de lecture)
  stand: "0123456789abcdef0123456789abcdef",   // M9 (01.12) netz-steuerung-4 (2) : l'empreinte de l'état d'entrée
  feiertage: [], funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: ["2026-11-04"], ohne_vertretung: [] }],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: [{ id: "00000000-0000-4000-8000-000000000101", ablauf_id: "arbeitsunfall", nr: 1, anlass: "d1", herkunft: "dossier", funktion_id: "einsatzleitung",
    frist: "2026-11-03", eroeffnet_am: "2026-11-03T08:00:00Z", stand: "offen" }],
};
VERLAUF.aktionen = [{ id: "a1", schluessel: "sim:schliessen:vorgang:00000000-0000-4000-8000-000000000101", aktion: "schliessen",
  vorgang_id: "00000000-0000-4000-8000-000000000101", ablauf_id: "arbeitsunfall", nr: 1, grund: "erledigt", stufe: 1, zustand: "simuliert", erstellt_am: "2026-11-04T08:00:00Z" }];
const VERSIONEN = { version: 4, mit_momentaufnahme: true, liste: [
  { version: 4, art: "anwenden", grund: "Test B", geaendert_am: "2026-11-29T10:00:00Z", von_ich: true, stufen: [] },
  { version: 3, art: "ausgangslage", grund: null, geaendert_am: "2026-11-28T10:00:00Z", von_ich: false, von_rolle: "chefin", stufen: [] }] };
const repoMit = (o = {}) => ({
  verlauf: vi.fn(o.verlauf || (async () => VERLAUF)), versionen: vi.fn(o.versionen || (async () => VERSIONEN)),
  simulationMelden: vi.fn(o.melden || (async () => ({ simulation_id: "sim-1", version: 4 }))),
  anwenden: vi.fn(o.anwenden || (async () => ({ version: 5 }))), zurueck: vi.fn(o.zurueck || (async () => ({ version: 5, zurueck_auf: 3, nicht_exakt: [] }))),
});
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-geste"] === g);
const wahl = (r, name) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === name)[0] || null;
const optionen = (r, w) => w.kinder.filter((k) => k.tag === "option").map((k) => r.text(k));
const live = (r) => r.finde((k) => k.props["aria-live"] === "polite").map((k) => r.text(k)).join("");
async function offen(repo) {
  const el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, startOffen: true });
  let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
  return { el, r };
}
const aufklappen = async (el, r, titel) => { knopf(r, titel).props.onClick(); return zeichnen(el); };


const FREI = { ...VERLAUF, schalter: { ...VERLAUF.schalter, stufen_an: true, standard_frei: true },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: false, stufen_standard: { schliessen: 3, erinnern: 3, starten: 3, weitergeben: 3 } } } };
const textVon = (r, key) => r.text(r.finde((k) => k.props["data-steuerung-global"] === key)[0].kinder[0].kinder[0]);
const grund = (r, t) => r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: t } });

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("NETZ · Steuerung sous la décision du 02.12 — Standardstufe (R2)", () => {
  it("① sans la décision : libellé et choix d'hier ; l'objet entier part comme hier", async () => {
    const repo = repoMit();
    const { el, r: r0 } = await offen(repo);
    let r = await aufklappen(el, r0, "Global");
    expect(textVon(r, "stufen_standard.erinnern")).toBe("Standardstufe · Erinnern (global höchstens 1; 2/3 je Element)");
    expect(optionen(r, wahl(r, "global-stufen_standard.erinnern"))).toEqual(["0 · Aus", "1 · Vorschlagen"]);
    wahl(r, "global-stufen_standard.erinnern").props.onChange({ target: { value: "0" } });
    r = zeichnen(el); grund(r, "Erinnern aus"); r = zeichnen(el);
    await geste(r, "simulieren")[0].props.onClick();
    expect(repo.simulationMelden.mock.calls[0][0].werte).toEqual({ stufen_standard: { schliessen: 1, erinnern: 0, starten: 1, weitergeben: 1 } });
  });

  it("② ③ sous la décision : 3 affiché, libellé vrai ; on ne fait que baisser ; seule la clé changée part", async () => {
    const repo = repoMit({ verlauf: async () => FREI });
    const { el, r: r0 } = await offen(repo);
    let r = await aufklappen(el, r0, "Global");
    for (const a of ["schliessen", "erinnern", "starten", "weitergeben"]) {
      const w = wahl(r, `global-stufen_standard.${a}`);
      expect(w.props.value).toBe("3");
      expect(optionen(r, w)).toEqual(["0 · Aus", "1 · Vorschlagen", "3 · Automatisch"]);
      expect(textVon(r, `stufen_standard.${a}`)).toMatch(/^Standardstufe · .* \(Entscheidung 02\.12: Stufe 3 für alle nicht geschützten Elemente; hier nur senken\)$/);
      expect(textVon(r, `stufen_standard.${a}`)).not.toMatch(/höchstens 1/);
    }
    expect(optionen(r, wahl(r, "global-stufe_max"))).toHaveLength(4);
    // remettre 3 : rien à envoyer
    wahl(r, "global-stufen_standard.erinnern").props.onChange({ target: { value: "1" } });
    r = zeichnen(el);
    wahl(r, "global-stufen_standard.erinnern").props.onChange({ target: { value: "3" } });
    r = zeichnen(el); grund(r, "Erinnern senken"); r = zeichnen(el);
    expect(geste(r, "simulieren")[0].props.disabled).toBe(true);
    // baisser « Erinnern » à 1
    wahl(r, "global-stufen_standard.erinnern").props.onChange({ target: { value: "1" } });
    r = zeichnen(el);
    expect(wahl(r, "global-stufen_standard.erinnern").props.value).toBe("1");
    expect(wahl(r, "global-stufen_standard.starten").props.value).toBe("3");
    await geste(r, "simulieren")[0].props.onClick();
    r = zeichnen(el);
    const arg = repo.simulationMelden.mock.calls[0][0];
    expect(arg.werte).toEqual({ stufen_standard: { erinnern: 1 } });
    expect(arg.stufen).toEqual([]);
    await geste(r, "uebernehmen")[0].props.onClick();
    expect(repo.anwenden.mock.calls[0][0]).toMatchObject({ werte: { stufen_standard: { erinnern: 1 } }, stufen: [], version: 4, simulation: "sim-1" });
  });

  it("③ le brouillon (globalSetzen, nurSchluessel) et le jumeau : les autres actions gardent 3", async () => {
    const { globalSetzen, entwurfAuswerten, leererEntwurf, globalOptionen, globalFeldText, GLOBAL_FELDER } = await import("../netzSteuerung.js");
    const w = FREI.einstellungen.werte;
    let e = globalSetzen(leererEntwurf(), w, "stufen_standard.erinnern", 0, { nurSchluessel: true });
    expect(e.werte).toEqual({ stufen_standard: { erinnern: 0 } });
    const a = entwurfAuswerten(FREI, e);
    expect(a.p_werte).toEqual({ stufen_standard: { erinnern: 0 } });
    expect(a.neu.werte.stufen_standard).toEqual({ schliessen: 3, erinnern: 0, starten: 3, weitergeben: 3 });
    e = globalSetzen(e, w, "stufen_standard.erinnern", 3, { nurSchluessel: true });
    expect(e.werte).toEqual({});
    // sans nurSchluessel : hier, à l'octet
    expect(globalSetzen(leererEntwurf(), w, "stufen_standard.erinnern", 0).werte).toEqual({ stufen_standard: { schliessen: 3, erinnern: 0, starten: 3, weitergeben: 3 } });
    const f = GLOBAL_FELDER.find((x) => x.key === "stufen_standard.erinnern");
    expect(globalOptionen(f, 3, false)).toEqual([0, 1]);
    expect(globalOptionen(f, 3, true)).toEqual([0, 1, 3]);
    expect(globalFeldText(f, false)).toBe(f.text);
  });
});
