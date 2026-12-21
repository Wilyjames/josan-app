// ============================================================
//  ZWILLING · REJEU GLOBAL (M10, 04.12 ; lot G1, clé zwilling:rejeu_global_1204) — LA CARTE sous AN. Mini-rendu sans DOM (mod-1111).
//  « Simulieren » = 0 appel, la différence de TOUT le réseau (Ablauf touché, effets de bord à part, plafonds recalculés, charge) ;
//  « Übernehmen » = les chemins du lot R inchangés (1 appel Frist / Träger ; Stufe : simulation annoncée + anwenden) ; « Abbrechen »
//  pendant le calcul : rien d'affiché, 0 appel ; verlauf illisible : « nicht gelesen ». AUS : le rejeu d'un Ablauf (lot R).
//  DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzRegelTest from "../components/NetzRegelTest.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { entwurfNeu, entwurfOeffnen, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { REJEU_TEXT } from "../rejeuReglage.js";
import { REJEU_GLOBAL_SCHALTER, GLOBAL_TEXT, _bancGlobalSpeicherLeeren } from "../rejeuGlobal.js";
import { KARTE_R } from "./_rejeu-global-daten.js";

const M = [{ id: "a_ablauf", name: "Lager A", version: 2, schritte: [{ nr: 1, funktion_id: "lager", titel: "Prüfen", frist_werktage: 1 }] },
  { id: "b_ablauf", name: "Lager B", version: 5, schritte: [{ nr: 1, funktion_id: "lager", titel: "Prüfen", frist_werktage: 1 }] }];
const F = [{ id: "lager", name: "Lager" }, { id: "einsatzleitung", name: "Einsatzleitung" }];
// deux Abläufe, une même fonction, UNE cloche par destinataire et par jour (mode test) : b_ablauf déjà au niveau 2
const V = {
  format: 2, stichtag: "2026-11-27", von: "2026-10-30", tage: 28, schalter: { stufen_an: false },
  einstellungen: { version: 1, werte: { ...STANDARD, testmodus: true, max_glocken_pro_empfaenger_tag: 1 } },
  stufen: [{ art: "ablauf", element: "b_ablauf", aktion: "alle", stufe: 2 }],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: { "ablauf:a_ablauf": null, "schritt:a_ablauf#1": null, "ablauf:b_ablauf": null, "schritt:b_ablauf#1": null },
  stand: "fedcba9876543210fedcba9876543210", feiertage: [],
  funktionen: [{ id: "lager", ohne_traeger: [], ohne_vertretung: [] }, { id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }], gf_anzahl: 1,
  vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: ["a_ablauf", "b_ablauf"].map((ab, i) => ({ id: `00000000-0000-4000-8000-00000000070${i}`, ablauf_id: ab, nr: 1, anlass: `pt_00000000070${i}`, signal: null,
    herkunft: "dossier", funktion_id: "lager", traeger_da: true, frist: "2026-11-24", eroeffnet_am: "2026-11-23T08:00:00Z", stand: "offen", geschlossen_am: null,
    durch_motor: false, grund: null, vorschlag_id: null })),
};
const VERS = { liste: [], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };

const repos = (o = {}) => ({
  verlaufRepo: { verlauf: vi.fn(async () => (o.verlauf === undefined ? V : o.verlauf)) },
  reglageRepo: { versionen: vi.fn(async () => VERS), anwenden: vi.fn(async () => ({ version: 9, ablauf_id: "a_ablauf", ablauf_version: 3 })), zurueck: vi.fn(async () => ({ version: 10 })) },
  steuerungRepo: { simulationMelden: vi.fn(async () => ({ simulation_id: "sim-1", version: 1 })), anwenden: vi.fn(async () => ({ version: 2 })) },
});
const schreibRufe = (p) => p.reglageRepo.anwenden.mock.calls.length + p.reglageRepo.zurueck.mock.calls.length + p.steuerungRepo.simulationMelden.mock.calls.length + p.steuerungRepo.anwenden.mock.calls.length;
const alleRufe = (p) => schreibRufe(p) + p.verlaufRepo.verlauf.mock.calls.length + p.reglageRepo.versionen.mock.calls.length;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-regel-geste"] === g)[0];
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const schalter = (w) => schalterLeserSetzen(() => (w === undefined ? { ...KARTE_R } : { ...KARTE_R, [REJEU_GLOBAL_SCHALTER]: w }));
async function offen(p, e) {
  const el = createElement(NetzRegelTest, { modelle: M, funktionen: F, ...p });
  zeichnen(el);
  entwurfOeffnen(entwurfNeu(e));
  await ruhe(); zeichnen(el); await ruhe();
  return { el, r: zeichnen(el) };
}
const STUFE_A = { art: "stufe", ablaufId: "a_ablauf", nr: null, wert: 2, quelle: "hand" };

beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); _bancGlobalSpeicherLeeren(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); schalterLeserSetzen(null); delete globalThis.window; });

describe("ZWILLING · rejeu global — la carte sous AN", () => {
  it("Stufe d'un Ablauf : 0 appel ; tout le réseau — l'Ablauf touché, l'effet de bord sur l'autre à part, les plafonds recalculés ; Übernehmen = chemin de la Steuerung", async () => {
    schalter("an");
    const p = repos();
    const m = await offen(p, STUFE_A);
    const vorher = alleRufe(p);
    await geste(m.r, "simulieren").props.onClick();
    let r = zeichnen(m.el);
    expect(alleRufe(p)).toBe(vorher);
    expect(attr(r, "data-regel-global").length).toBe(1);
    const t = r.allesText();
    expect(t).toContain("Ganzes Netz nachgespielt: 2 Abläufe, vier Wochen · gerechnet in");
    expect(t).toContain("Dieser Ablauf");
    expect(t).toMatch(/Lager A: \d+ Gesten/);
    expect(t).toContain("Nebenwirkungen in anderen Abläufen (1)");
    expect(t).toMatch(/Lager B: 1 Geste \(Erinnern 1\)/);
    expect(t).toContain("Obergrenzen aller Abläufe (neu gerechnet)");
    expect(t).toMatch(/Grenze je Empfänger und Tag \(1 Glocken\); je Lauf gezählt: 0 → [1-9]\d* \(\+/);
    expect(t).not.toMatch(/nachgespielt wurde nur|Zu viele/);
    attr(r, "data-regel-grund")[0].props.onChange({ target: { value: "Test global" } }); r = zeichnen(m.el);
    await geste(r, "uebernehmen").props.onClick();
    expect(p.reglageRepo.anwenden).not.toHaveBeenCalled();
    expect(p.steuerungRepo.simulationMelden.mock.calls[0][0]).toMatchObject({ werte: {}, stufen: [{ art: "ablauf", element: "a_ablauf", aktion: "alle", stufe: 2 }], version: 1,
      ergebnis: { art: "stufe", rejeu: "global", gesten_andere_ablaeufe: 1, verlauf_stand: V.stand, verlauf_tage: 28 } });
    expect(JSON.stringify(p.steuerungRepo.simulationMelden.mock.calls[0][0].ergebnis).length).toBeLessThan(4000);
    expect(p.steuerungRepo.anwenden.mock.calls[0][0]).toMatchObject({ grund: "Test global", version: 1, simulation: "sim-1" });
    expect(schreibRufe(p)).toBe(2);
  });
  it("Frist : Übernehmen = 1 appel (netz_reglage_anwenden), le résumé dit « global » ; Verwerfen ailleurs = 0 appel", async () => {
    schalter("an");
    const p = repos();
    const m = await offen(p, { art: "frist", ablaufId: "a_ablauf", nr: 1, wert: 5, alt: 1, quelle: "lernen", beleg: { n: 3, median_wt: 5, tage: 28 } });
    await geste(m.r, "simulieren").props.onClick();
    let r = zeichnen(m.el);
    expect(attr(r, "data-regel-ergebnis", "frist").length).toBe(1);
    expect(r.allesText()).toContain("Verspätete Schritte (dieser Schritt, 1 in vier Wochen)");
    await geste(r, "uebernehmen").props.onClick();
    expect(p.reglageRepo.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.reglageRepo.anwenden.mock.calls[0][0];
    expect(arg.entwurf).toEqual({ art: "frist", ablauf_id: "a_ablauf", nr: 1, wert: 5, quelle: "lernen" });
    expect(arg.ablaufVersion).toBe(2);
    expect(arg.ergebnis).toMatchObject({ art: "frist", von: "2026-10-30", stichtag: "2026-11-27", rejeu: "global" });
    expect(schreibRufe(p)).toBe(1);
  });
  it("Abbrechen pendant le calcul : rien d'affiché, rien envoyé, le bouton revient", async () => {
    schalter("an");
    const p = repos();
    const m = await offen(p, STUFE_A);
    const lauf = geste(m.r, "simulieren").props.onClick();
    let r = zeichnen(m.el);
    expect(attr(r, "data-regel-fortschritt").length).toBe(1);
    expect(geste(r, "simulieren").props.disabled).toBe(true);
    geste(r, "abbrechen").props.onClick();
    await lauf; await ruhe(); await ruhe();
    r = zeichnen(m.el);
    expect(attr(r, "data-regel-ergebnis").length).toBe(0);
    expect(attr(r, "data-regel-fortschritt").length).toBe(0);
    expect(geste(r, "simulieren").props.disabled).toBe(false);
    expect(r.allesText()).toContain(GLOBAL_TEXT.abgebrochen);
    expect(schreibRufe(p)).toBe(0);
  });
  it("verlauf illisible : « nicht gelesen », aucun résultat, aucun calcul", async () => {
    schalter("an");
    const p = repos({ verlauf: null });
    const m = await offen(p, STUFE_A);
    const r = m.r;
    expect(attr(r, "data-regel-nicht-gelesen", "verlauf").length).toBe(1);
    expect(r.allesText()).toContain(REJEU_TEXT.nicht_gelesen);
    expect(attr(r, "data-regel-ergebnis").length).toBe(0);
  });
  it("AUS (absente, « aus », « AN ») : le rejeu d'un Ablauf du lot R — pas de global, l'effet de bord n'est pas vu", async () => {
    for (const w of [undefined, "aus", "AN"]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      schalter(w);
      const p = repos();
      const m = await offen(p, STUFE_A);
      await geste(m.r, "simulieren").props.onClick();
      await ruhe();
      const r = zeichnen(m.el);
      expect(attr(r, "data-regel-ergebnis", "stufe").length, String(w)).toBe(1);
      expect(attr(r, "data-regel-global").length).toBe(0);
      expect(r.allesText()).toContain(REJEU_TEXT.ausschnitt);
      expect(r.allesText()).not.toContain("Nebenwirkungen");
      expect(schreibRufe(p)).toBe(0);
    }
  });
});
