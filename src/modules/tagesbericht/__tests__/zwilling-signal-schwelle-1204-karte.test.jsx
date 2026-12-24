// ============================================================
//  ZWILLING · « Schwelle eines Signals » (lot S, M10 04.12 ; clé zwilling:signal_schwelle_1204, AUS) — LA PARTIE dans la carte du
//  lot R. Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
//   ① AUS : « Was ändern? » sans le choix Schwelle ; un brouillon signal_schwelle : le « nicht verfügbar » d'hier, aucun appel neuf
//   ② AN : le choix existe ; la partie lit les Schwellen à son montage (1 appel) ; Simulieren = 0 appel ; Übernehmen = 1 appel
//      (forme fermée, version lue, résumé chiffré) ; Verwerfen = 0 appel ; Zurücksetzen = 1 appel ; 42501 : gesperrt ; PT409 :
//      neu geladen ; Schwellen illisibles : « nicht gelesen », jamais une simulation
//   ③ la clé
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
import { entwurfNeu, entwurfOeffnen, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { SIGNAL_SCHWELLE_SCHALTER, zwillingSignalSchwelleAn, _bancSchwelleClientSetzen } from "../zwillingSignalSchwelle.js";
import { REJEU_TEXT } from "../rejeuReglage.js";
import { SCHWELLE_TEXT } from "../signalSchwelle.js";
import { KARTE, VERLAUF } from "./_signal-schwelle-aus-render.js";
import { M, F } from "./_netz-cockpit-daten.js";

const SIG = "glocke:krank_gemeldet";
const R_AN = { ...KARTE, "zwilling:rejeu_reglage_1203": "an" };
const LESEN = { max_stunden: 168, schwellen: [{ signal: SIG, stunden: 2, version: 3 }],
  liste: [{ version: 3, art: "anwenden", signal: SIG, alt: 0, neu: 2, zurueck_auf: null, quelle: "hand", grund: "erste Messung", von_ich: true, gilt: true }] };
const repos = (o = {}) => ({
  verlaufRepo: { verlauf: vi.fn(async () => VERLAUF) },
  reglageRepo: { versionen: vi.fn(async () => ({ liste: [], ablaeufe: [] })), anwenden: vi.fn(async () => ({ version: 1 })), zurueck: vi.fn(async () => ({ version: 2 })) },
  steuerungRepo: { simulationMelden: vi.fn(async () => ({})), anwenden: vi.fn(async () => ({})) },
  schwelle: { lesen: vi.fn(async () => (o.lesen === undefined ? LESEN : o.lesen)), anwenden: vi.fn(async () => o.anwenden || { version: 4, signal: SIG, stunden: 6 }),
    zurueck: vi.fn(async () => o.zurueck || { version: 5, signal: SIG, stunden: 0 }) },
});
const rReglage = (p) => p.reglageRepo.anwenden.mock.calls.length + p.reglageRepo.zurueck.mock.calls.length + p.steuerungRepo.simulationMelden.mock.calls.length + p.steuerungRepo.anwenden.mock.calls.length;
const schwelleRufe = (p) => p.schwelle.lesen.mock.calls.length + p.schwelle.anwenden.mock.calls.length + p.schwelle.zurueck.mock.calls.length;
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const sGeste = (r, g) => attr(r, "data-schwelle-geste", g)[0];
async function montiert(p, karte) {
  schalterLeserSetzen(() => karte);
  // la partie prend le dépôt de la maison (schwelleRepository) : son client est celui du banc — aucun appel réseau
  _bancSchwelleClientSetzen({ rpc: async (n, a) => {
    if (n === "netz_signal_schwellen_lesen") return { data: await p.schwelle.lesen(a), error: null };
    if (n === "netz_signal_schwelle_anwenden") { const d = await p.schwelle.anwenden(a); return d && d.code ? { data: null, error: { code: d.code, message: d.message || "" } } : { data: d, error: null }; }
    if (n === "netz_signal_schwelle_zurueck") return { data: await p.schwelle.zurueck(a), error: null };
    throw new Error(`rpc inattendu ${n}`);
  } });
  const el = createElement(NetzRegelTest, { modelle: M, funktionen: F, verlaufRepo: p.verlaufRepo, reglageRepo: p.reglageRepo, steuerungRepo: p.steuerungRepo });
  let r = zeichnen(el);
  return { el, r, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); return zeichnen(el); } };
}
const artOptionen = (r) => attr(r, "data-regel-wahl", "art")[0].kinder.filter((k) => k.tag === "option").map((k) => k.props.value);

beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); _bancSchwelleClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① AUS", () => {
  it("clé absente / aus / AN : « Was ändern? » = les 4 choix d'hier ; un brouillon signal_schwelle : « nicht verfügbar » ; aucun appel du lot S", async () => {
    for (const w of [undefined, "aus", "AN"]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      const p = repos();
      const m = await montiert(p, w === undefined ? R_AN : { ...R_AN, [SIGNAL_SCHWELLE_SCHALTER]: w });
      attr(m.r, "data-regel-geste", "oeffnen")[0].props.onClick();
      let r = await m.neu();
      expect(artOptionen(r), String(w)).toEqual(["frist", "traeger", "stufe", "eskalation"]);
      expect(entwurfOeffnen(entwurfNeu({ art: "signal_schwelle", signal: SIG, wert: 4, quelle: "lernen" }))).toBe(true);
      r = await m.neu();
      expect(attr(r, "data-regel-nicht-verfuegbar", "schwelle").map((k) => r.text(k)), String(w)).toEqual([REJEU_TEXT.nicht_verfuegbar_schwelle]);
      expect(attr(r, "data-schwelle").length).toBe(0);
      expect(schwelleRufe(p)).toBe(0);
      abbauen();
    }
  });
});

describe("② AN (Leitung)", () => {
  const AN = { ...R_AN, [SIGNAL_SCHWELLE_SCHALTER]: "an" };
  it("le choix « Schwelle eines Signals » ; la partie lit les Schwellen une fois ; Simulieren 0 appel ; Übernehmen 1 appel ; « gilt » / Zurücksetzen", async () => {
    const p = repos();
    const m = await montiert(p, AN);
    expect(schwelleRufe(p)).toBe(0);   // carte repliée : rien
    attr(m.r, "data-regel-geste", "oeffnen")[0].props.onClick();
    let r = await m.neu();
    expect(artOptionen(r)).toEqual(["frist", "traeger", "stufe", "eskalation", "signal_schwelle"]);
    expect(schwelleRufe(p)).toBe(0);   // la partie n'est pas montée tant que le choix n'est pas fait
    attr(r, "data-regel-wahl", "art")[0].props.onChange({ target: { value: "signal_schwelle" } });
    r = await m.neu();
    expect(p.schwelle.lesen).toHaveBeenCalledTimes(1);
    expect(attr(r, "data-schwelle", "teil").length).toBe(1);
    expect(attr(r, "data-regel-wahl", "art").length).toBe(1);   // « Was ändern? » reste là (retour aux autres choix)
    expect(attr(r, "data-schwelle-wahl", "signal")[0].kinder.filter((k) => k.tag === "option").map((k) => k.props.value)).toEqual([SIG]);
    expect(attr(r, "data-schwelle-gilt", 2).length).toBe(1);
    expect(attr(r, "data-schwelle-zahl", "stunden")[0].props.value).toBe("2");
    attr(r, "data-schwelle-zahl", "stunden")[0].props.onChange({ target: { value: "6" } }); r = zeichnen(m.el);
    const vorher = schwelleRufe(p) + rReglage(p);
    sGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(schwelleRufe(p) + rReglage(p)).toBe(vorher);
    expect(attr(r, "data-schwelle-ergebnis").length).toBe(1);
    expect(r.allesText()).toContain(`Schwelle · ${SIG}: 2 Stunden → 6 Stunden`);
    expect(attr(r, "data-schwelle-zeile", "starts").length).toBe(1);
    expect(sGeste(r, "uebernehmen").props.disabled).toBe(false);   // motif facultatif (24.12)
    attr(r, "data-schwelle-grund")[0].props.onChange({ target: { value: "Fehlstarts vermeiden" } }); r = zeichnen(m.el);
    await sGeste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.schwelle.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.schwelle.anwenden.mock.calls[0][0];
    expect(arg.p_entwurf).toEqual({ art: "signal_schwelle", signal: SIG, wert: 6, quelle: "hand" });
    expect(arg.p_stand).toBe(3);
    expect(arg.p_grund).toBe("Fehlstarts vermeiden");
    expect(arg.p_ergebnis).toMatchObject({ art: "signal_schwelle", von: "2026-11-02", stichtag: "2026-11-30", stunden_alt: 2, stunden_neu: 6 });
    expect(rReglage(p)).toBe(0);   // rien par le chemin du lot R
    expect(r.allesText()).toContain(`${SCHWELLE_TEXT.uebernommen} 4.`);
    expect(p.schwelle.lesen).toHaveBeenCalledTimes(2);   // relue après l'écriture
    // Zurücksetzen : la version qui vaut, un clic, 1 appel
    await sGeste(r, "zuruecksetzen").props.onClick(); r = await m.neu();
    expect(p.schwelle.zurueck).toHaveBeenCalledTimes(1);
    expect(r.allesText()).toContain(`${SCHWELLE_TEXT.zurueck} 5.`);
    expect(p.schwelle.zurueck.mock.calls[0][0]).toEqual({ p_version: 3, p_grund: "Zurückgesetzt (Version 3)" });
  });
  it("un brouillon de L (signal_schwelle) : la partie s'ouvre remplie ; Verwerfen = 0 appel d'écriture, le brouillon vidé", async () => {
    const p = repos();
    const m = await montiert(p, AN);
    entwurfOeffnen(entwurfNeu({ art: "signal_schwelle", signal: SIG, wert: 4, quelle: "lernen", beleg: { n: 3, tage: 28 } }));
    let r = await m.neu();
    expect(attr(r, "data-schwelle", "teil").length).toBe(1);
    expect(attr(r, "data-schwelle-zahl", "stunden")[0].props.value).toBe("4");
    sGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-schwelle-grund")[0].props.value).toBe("Vorschlag aus der Messung");
    sGeste(r, "verwerfen").props.onClick(); r = await m.neu();
    expect(p.schwelle.anwenden).not.toHaveBeenCalled();
    expect(p.schwelle.zurueck).not.toHaveBeenCalled();
    expect(entwurfAktuell()).toBe(null);
    expect(attr(r, "data-schwelle").length).toBe(0);
    expect(r.allesText()).toContain(REJEU_TEXT.verworfen);
  });
  it("42501 : gesperrt, plus d'Übernehmen ; PT409 : relu, « bitte erneut simulieren » ; Schwellen illisibles : « nicht gelesen », aucune simulation", async () => {
    for (const [code, erwart] of [["42501", SCHWELLE_TEXT.kein_recht], ["PT409", SCHWELLE_TEXT.konflikt]]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      const p = repos({ anwenden: { code, message: "x" } });
      const m = await montiert(p, AN);
      entwurfOeffnen(entwurfNeu({ art: "signal_schwelle", signal: SIG, wert: 6, quelle: "hand" }));
      let r = await m.neu();
      sGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
      attr(r, "data-schwelle-grund")[0].props.onChange({ target: { value: "Test" } }); r = zeichnen(m.el);
      await sGeste(r, "uebernehmen").props.onClick(); r = await m.neu();
      expect(r.allesText(), code).toContain(erwart);
      if (code === "42501") expect(attr(r, "data-schwelle-gesperrt").length).toBe(1);
      else { expect(p.schwelle.lesen).toHaveBeenCalledTimes(2); expect(attr(r, "data-schwelle-ergebnis").length).toBe(0); }
      abbauen();
    }
    zuruecksetzen(); _bancEntwurfZuruecksetzen();
    const p = repos({ lesen: null });
    const m = await montiert(p, AN);
    entwurfOeffnen(entwurfNeu({ art: "signal_schwelle", signal: SIG, wert: 6 }));
    const r = await m.neu();
    expect(attr(r, "data-schwelle-nicht-gelesen").map((k) => r.text(k))).toEqual([SCHWELLE_TEXT.schwellen_nicht_gelesen]);
    expect(attr(r, "data-schwelle-geste", "simulieren").length).toBe(0);
    expect(attr(r, "data-schwelle-ergebnis").length).toBe(0);
  });
});

describe("③ la clé", () => {
  it("vraie seulement sous tagesbericht:netz ET la clé à « an »", () => {
    const k = (o) => { schalterLeserSetzen(() => o); try { return zwillingSignalSchwelleAn(); } finally { schalterLeserSetzen(null); } };
    expect(k({ ...KARTE, [SIGNAL_SCHWELLE_SCHALTER]: "an" })).toBe(true);
    for (const w of [undefined, "aus", "AN", "true", ""]) expect(k(w === undefined ? KARTE : { ...KARTE, [SIGNAL_SCHWELLE_SCHALTER]: w }), String(w)).toBe(false);
    expect(k({ ...KARTE, "tagesbericht:netz": "aus", [SIGNAL_SCHWELLE_SCHALTER]: "an" })).toBe(false);
  });
});
