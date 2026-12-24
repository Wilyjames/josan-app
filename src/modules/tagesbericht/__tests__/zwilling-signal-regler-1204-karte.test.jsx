// ============================================================
//  ZWILLING · « Schwellen in Tagen und Priorität » (lot T6a, M10-A7 04.12 ; clé zwilling:signal_regler_1204, AUS) — LA SOUS-PARTIE
//  (SignalReglerTeil.jsx). Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES : des entiers, aucun nom de personne, aucune paie.
//   ① repliée : 0 appel ; ouverte : 2 lectures (lesen + lage) ; les signaux réglables seulement ; les verrouillés nommés avec leur motif
//   ② Simulieren = 0 appel ; Übernehmen = 1 appel (forme fermée, version lue, résumé chiffré), gris sans motif ou après un changement
//      non simulé ; relu après l'écriture ; Verwerfen = 0 appel ; Zurücksetzen = 1 appel sur la version qui vaut
//   ③ 42501 : gesperrt, plus d'Übernehmen ; PT409 : relu, « erneut simulieren » ; lage non lue : « nicht gelesen », pas d'Übernehmen
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import SignalReglerTeil from "../components/SignalReglerTeil.jsx";
import { REGLER_TEXT as T } from "../signalRegler.js";

const TUEV = "fahrzeug_tuev_laeuft_ab";
const FS = "fuehrerschein_laeuft_ab";
const KATALOG = [
  { signal: TUEV, richtung: "vor", tage: [60, 30, 7], min: 1, max: 180, prio: ["info", "wichtig", "kritisch"], einstellbar: true, gesperrt_grund: null },
  { signal: FS, richtung: "vor", tage: [60, 30, 7], min: 1, max: 180, prio: ["info", "wichtig", "kritisch"], einstellbar: true, gesperrt_grund: null },
  { signal: "beleg_fehlt", richtung: "nach", tage: [3, 7, 14], min: 1, max: 60, prio: ["info", "wichtig", "kritisch"], einstellbar: false, gesperrt_grund: "kraftstoff_geld" },
  { signal: "material_rueckgabe_ueberfaellig", richtung: "nach", tage: [7], min: 1, max: 60, prio: ["wichtig"], einstellbar: false, gesperrt_grund: "faelle_nicht_gelesen" },
];
const LESEN = { katalog: KATALOG, regler: [{ signal: TUEV, tage: [90, 30, 7], prioritaet: "normal", version: 3 }],
  liste: [{ version: 3, art: "anwenden", signal: TUEV, alt: { tage: [60, 30, 7], prioritaet: "normal" }, neu: { tage: [90, 30, 7], prioritaet: "normal" }, zurueck_auf: null, quelle: "hand", grund: "früher planen", von_ich: true, gilt: true }] };
const LAGE = { stichtag: "2026-12-04", signale: { [TUEV]: { gelesen: true, tage: [-3, 0, 5, 20, 45, 75], ausserhalb: 0 }, [FS]: { gelesen: false },
  beleg_fehlt: { gelesen: false }, material_rueckgabe_ueberfaellig: { gelesen: false } } };
const repo = (o = {}) => ({
  lesen: vi.fn(async () => (o.lesen === undefined ? LESEN : o.lesen)),
  lage: vi.fn(async () => (o.lage === undefined ? LAGE : o.lage)),
  anwenden: vi.fn(async () => o.anwenden || { version: 4, signal: TUEV }),
  zurueck: vi.fn(async () => o.zurueck || { version: 5, signal: TUEV }),
});
const rufe = (p) => p.lesen.mock.calls.length + p.lage.mock.calls.length + p.anwenden.mock.calls.length + p.zurueck.mock.calls.length;
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const geste = (r, g) => attr(r, "data-regler-geste", g)[0];
function montiert(p) {
  const el = createElement(SignalReglerTeil, { repo: p });
  let r = zeichnen(el);
  return { el, get r() { return r; }, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); return r; } };
}
async function offen(p) {
  const m = montiert(p);
  geste(m.r, "oeffnen").props.onClick();
  const r = await m.neu();
  return { m, r };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("① repliée, ouverte", () => {
  it("repliée : 0 appel ; ouverte : lesen + lage, une fois chacun ; les réglables au choix, les verrouillés nommés ; « Gilt jetzt » ; la Wirkung dite", async () => {
    const p = repo();
    const m = montiert(p);
    expect(rufe(p)).toBe(0);
    expect(attr(m.r, "data-regler-inhalt").length).toBe(0);
    geste(m.r, "oeffnen").props.onClick();
    const r = await m.neu();
    expect(p.lesen).toHaveBeenCalledTimes(1);
    expect(p.lage).toHaveBeenCalledTimes(1);
    expect(attr(r, "data-regler-wahl", "signal")[0].kinder.filter((k) => k.tag === "option").map((k) => k.props.value)).toEqual([TUEV, FS]);
    expect(attr(r, "data-regler-zu").map((k) => k.props["data-regler-zu"])).toEqual(["beleg_fehlt", "material_rueckgabe_ueberfaellig"]);
    expect(attr(r, "data-regler-gilt", 3).length).toBe(1);
    expect(attr(r, "data-regler-zahl").map((k) => k.props.value)).toEqual(["90", "30", "7"]);
    expect(r.text(attr(r, "data-regler-wirkung")[0])).toBe(T.wirkung);
    // refermer puis rouvrir : aucune relecture
    geste(r, "oeffnen").props.onClick(); let r2 = await m.neu();
    geste(r2, "oeffnen").props.onClick(); await m.neu();   // M10-A16b : eslint (la valeur rendue n'était pas relue)
    expect(rufe(p)).toBe(2);
  });
});

describe("② Simulieren, Übernehmen, Verwerfen, Zurücksetzen", () => {
  it("Simulieren 0 appel ; Übernehmen 1 appel (forme fermée, version lue 3, résumé) ; relu ; gris seulement après un changement non simulé", async () => {
    const p = repo();
    const { m } = await offen(p);
    let r = m.r;
    attr(r, "data-regler-zahl", 1)[0].props.onChange({ target: { value: "120" } }); r = zeichnen(m.el);
    attr(r, "data-regler-wahl", "prio")[0].props.onChange({ target: { value: "hoch" } }); r = zeichnen(m.el);
    const vor = rufe(p);
    geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(rufe(p)).toBe(vor);
    expect(attr(r, "data-regler-ergebnis").length).toBe(1);
    expect(r.text(attr(r, "data-regler-aenderung")[0])).toBe("TÜV (HU) läuft ab: 90 / 30 / 7 Tage vorher · Priorität normal → 120 / 30 / 7 Tage vorher · Priorität hoch");
    expect(attr(r, "data-regler-zeile", "offen").map((k) => r.text(k))).toEqual(["Heute in der Warnung: 5 → 5 (±0)"]);
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);   // motif facultatif (24.12)
    attr(r, "data-regler-grund")[0].props.onChange({ target: { value: "Werkstatt-Termine früher" } }); r = zeichnen(m.el);
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);
    // un changement après la simulation : gris jusqu'à la prochaine simulation
    attr(r, "data-regler-zahl", 2)[0].props.onChange({ target: { value: "25" } }); r = zeichnen(m.el);
    expect(attr(r, "data-regler-geste", "uebernehmen")[0].props.disabled).toBe(true);
    attr(r, "data-regler-zahl", 2)[0].props.onChange({ target: { value: "30" } }); r = zeichnen(m.el);
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.anwenden.mock.calls[0][0];
    expect(arg.entwurf).toEqual({ art: "signal_regler", signal: TUEV, tage: [120, 30, 7], prioritaet: "hoch", quelle: "hand" });
    expect(arg.stand).toBe(3);
    expect(arg.grund).toBe("Werkstatt-Termine früher");
    expect(arg.ergebnis).toMatchObject({ art: "signal_regler", signal: TUEV, stichtag: "2026-12-04", von: "2026-11-06", tage_alt: [90, 30, 7], tage_neu: [120, 30, 7], prioritaet_neu: "hoch" });
    expect(JSON.stringify(arg.ergebnis).length).toBeLessThan(4000);
    expect(p.lesen).toHaveBeenCalledTimes(2);   // relu après l'écriture
    expect(r.allesText()).toContain(`${T.uebernommen} 4.`);
    expect(p.zurueck).not.toHaveBeenCalled();
  });
  it("Verwerfen : 0 appel ; Zurücksetzen : 1 appel sur la version qui vaut, relu", async () => {
    const p = repo();
    const { m } = await offen(p);
    let r = m.r;
    attr(r, "data-regler-zahl", 1)[0].props.onChange({ target: { value: "100" } }); r = zeichnen(m.el);
    geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    geste(r, "verwerfen").props.onClick(); r = await m.neu();
    expect(p.anwenden).not.toHaveBeenCalled();
    expect(attr(r, "data-regler-ergebnis").length).toBe(0);
    expect(r.allesText()).toContain(T.verworfen);
    expect(attr(r, "data-regler-zahl", 1)[0].props.value).toBe("90");   // retour à l'état en vigueur
    await geste(r, "zuruecksetzen").props.onClick(); r = await m.neu();
    expect(p.zurueck).toHaveBeenCalledTimes(1);
    expect(p.zurueck.mock.calls[0][0]).toEqual({ version: 3, grund: "Zurückgesetzt (Version 3)" });
    expect(p.lesen).toHaveBeenCalledTimes(2);
    expect(r.allesText()).toContain(`${T.zurueck} 5.`);
  });
});

describe("③ refus et « nicht gelesen »", () => {
  it("42501 à la lecture : gesperrt, ni choix ni Übernehmen ; PT409 à l'Übernehmen : relu, « erneut simulieren »", async () => {
    const p = repo({ lesen: { fehler: "x", code: "42501" } });
    const { r } = await offen(p);
    expect(r.allesText()).toContain(T.kein_recht);
    expect(attr(r, "data-regler-geste", "uebernehmen").length).toBe(0);
    expect(attr(r, "data-regler-wahl").length).toBe(0);
    zuruecksetzen();
    const q = repo({ anwenden: { fehler: "x", code: "PT409" } });
    const o = await offen(q);
    let s = o.m.r;
    attr(s, "data-regler-zahl", 1)[0].props.onChange({ target: { value: "100" } }); s = zeichnen(o.m.el);
    geste(s, "simulieren").props.onClick(); s = zeichnen(o.m.el);
    attr(s, "data-regler-grund")[0].props.onChange({ target: { value: "früher planen" } }); s = zeichnen(o.m.el);
    await geste(s, "uebernehmen").props.onClick(); s = await o.m.neu();
    expect(q.anwenden).toHaveBeenCalledTimes(1);
    expect(q.lesen).toHaveBeenCalledTimes(2);
    expect(s.allesText()).toContain(T.konflikt);
    expect(attr(s, "data-regler-ergebnis").length).toBe(0);
  });
  it("un signal dont la lage n'est pas lue : « nicht gelesen », aucune différence, aucun Übernehmen ; lage en échec : idem pour tous", async () => {
    const p = repo();
    const { m } = await offen(p);
    let r = m.r;
    attr(r, "data-regler-wahl", "signal")[0].props.onChange({ target: { value: FS } }); r = zeichnen(m.el);
    attr(r, "data-regler-zahl", 1)[0].props.onChange({ target: { value: "90" } }); r = zeichnen(m.el);
    geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-regler-fehler", "nicht-gelesen").map((k) => r.text(k))).toEqual([T.nicht_gelesen]);
    expect(attr(r, "data-regler-geste", "uebernehmen").length).toBe(0);
    expect(attr(r, "data-regler-ergebnis").length).toBe(0);
    zuruecksetzen();
    const q = repo({ lage: { fehler: "x", code: null } });
    const o = await offen(q);
    let s = o.m.r;
    attr(s, "data-regler-zahl", 1)[0].props.onChange({ target: { value: "100" } }); s = zeichnen(o.m.el);
    geste(s, "simulieren").props.onClick(); s = zeichnen(o.m.el);
    expect(attr(s, "data-regler-fehler", "nicht-gelesen").length).toBe(1);
    expect(attr(s, "data-regler-geste", "uebernehmen").length).toBe(0);
  });
  it("même réglage que celui en vigueur : « schon so », pas d'Übernehmen ; un signal verrouillé n'est jamais proposé", async () => {
    const p = repo();
    const { m } = await offen(p);
    let r = m.r;
    geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-regler-fehler", "gleich").map((k) => r.text(k))).toEqual([T.gleich]);
    expect(attr(r, "data-regler-geste", "uebernehmen").length).toBe(0);
    expect(rufe(p)).toBe(2);
  });
});
