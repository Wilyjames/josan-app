// ============================================================
//  ZWILLING · « Einstellung testen » (lot R, M10 03.12 ; clé zwilling:rejeu_reglage_1203, AUS). Mini-rendu sans DOM (mod-1111).
//  DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
//   ① le rejeu (pur) : Frist, Träger, Stufe, Eskalation → la différence attendue ; Schwelle / chaîne par étape : « nicht verfügbar »
//   ② la carte : un brouillon (L / QV-2) l'ouvre et la remplit ; Simulieren = 0 appel ; Übernehmen = 1 appel (Frist / Träger) ;
//      Verwerfen = 0 appel ; Stufe : le chemin de la Steuerung ; Zurücksetzen = 1 appel ; « nicht gelesen » ; 42501 / PT409
//   ③ le Cockpit : AUS (clé absente / aus / AN, hors Leitung) = pas de carte, personne n'écoute, aucun appel neuf ; AN : la carte
//      repliée, aucune lecture avant l'ouverture
//   ④ la clé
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
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { STANDARD, rejoue } from "../../../lib/zwilling/reglerSimulation.js";
import { zwillingRechnen, _rechnerCacheLeeren, _rechnerCacheGroesse } from "../../zwillingRechner/rejeuRechner.js";
import { entwurfNeu, entwurfOeffnen, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { aenderungAus, rejeuVergleich, rejeuPlan, rejeuErgebnis, verlaufBasis, vergleichZeilen, lastZeilen, REJEU_TEXT } from "../rejeuReglage.js";
import { REJEU_REGLAGE_SCHALTER, zwillingRejeuReglageAn, rejeuReglageDarf, _bancReglageClientSetzen } from "../rejeuReglageDienst.js";
import { LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 3, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen", frist_werktage: 0 },
  { nr: 2, funktion_id: "verwaltung", titel: "Melden", frist_werktage: 1 }] }];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const offen = (i) => ({ id: uid(300 + i), ablauf_id: "arbeitsunfall", nr: 2, anlass: `pt_00000000000${i}`, signal: null, herkunft: "dossier",
  funktion_id: "verwaltung", traeger_da: true, frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null });
// une étape FERMÉE à temps (le 10.11, échéance le 12.11) : une Frist plus courte la mettrait en retard
const zu = { ...offen(9), id: uid(399), anlass: "pt_000000000009", nr: 1, funktion_id: "einsatzleitung", frist: "2026-11-12", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "geschlossen", geschlossen_am: "2026-11-10T09:00:00Z" };
const V = {
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: false, max_glocken_pro_lauf: 25 } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null },
  stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [...Array.from({ length: 4 }, (_, i) => offen(i)), zu],
};
const VERS = { liste: [{ version: 2, art: "anwenden", feld: "frist", ablauf_id: "arbeitsunfall", nr: 1, alt: { nr: 1, frist_werktage: 2 }, neu: { nr: 1, frist_werktage: 0 },
  grund: "Messung", geaendert_am: "2026-12-01T10:00:00Z", von_ich: true, gilt: true }], ablaeufe: [{ id: "arbeitsunfall", version: 3 }] };
const vergleich = (e) => rejeuVergleich(V, aenderungAus(e, V));

describe("① le rejeu (pur, invented data)", () => {
  it("Frist plus longue : retards évités, gestes en moins ; plus courte : retard créé sur l'étape fermée à temps", () => {
    const r = vergleich({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 20 });
    expect(r.verspaetung).toEqual({ betroffen: 4, alt: 4, neu: 0, vermieden: 4, entstanden: 0 });
    expect(r.gesten.geaendert).toBe(4);
    expect(r.ueberfaelligEnde).toEqual({ alt: 4, neu: 0 });
    expect(vergleichZeilen(r).map((z) => z.text)).toContain("Verspätungen vermieden: 4 · neu entstanden: 0");
    // M10 (04.12) lot P-2 : seules les sous-lignes qui changent (hier : aussi « · Erinnern: n → n (geändert: 0) »)
    const sub = vergleichZeilen(r).filter((z) => z.key.startsWith("gesten-"));
    for (const z of sub) { const p = r.gesten.pro_aktion[z.key.slice(7)]; expect(p.alt !== p.neu || p.geaendert > 0).toBe(true); }
    expect(sub.length).toBeGreaterThan(0);
    const still = { ...r, gesten: { ...r.gesten, pro_aktion: { ...r.gesten.pro_aktion, erinnern: { alt: 7, neu: 7, geaendert: 0 }, starten: { alt: 3, neu: 3, geaendert: 1 } } } };
    const st = vergleichZeilen(still).map((z) => z.text);
    expect(st.some((x) => x.startsWith("· Erinnern:"))).toBe(false);
    expect(st).toContain("· Starten: 3 → 3 (geändert: 1)");
    // l'étape 1 : ouverte le jeu. 05.11, fermée le mar. 10.11 ; son échéance au serveur (12.11) n'est PAS lue (R3, revue M3) :
    // « avant » est recalculé par le jumeau avec la Frist du modèle (0 → 05.11 : en retard), comme « après »
    const k = vergleich({ art: "frist", ablaufId: "arbeitsunfall", nr: 1, wert: 2 });   // 2 → lun. 09.11 : encore en retard
    expect(k.verspaetung).toEqual({ betroffen: 1, alt: 1, neu: 1, vermieden: 0, entstanden: 0 });
    expect(vergleich({ art: "frist", ablaufId: "arbeitsunfall", nr: 1, wert: 5 }).verspaetung).toMatchObject({ alt: 1, neu: 0, vermieden: 1 });   // 5 → 12.11
    // même calcul des deux côtés : une Frist égale à celle du modèle ne change rien (le serveur disait 12.11, le modèle 0)
    const k0 = rejeuVergleich(V, { ...aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 1, wert: 2 }, V), wert: 0 });
    expect(k0.verspaetung).toMatchObject({ alt: 1, neu: 1, entstanden: 0, vermieden: 0 });
    expect(k0.gesten.geaendert).toBe(0);
    // plus courte : retard créé sur l'étape fermée à temps (modèle à 5)
    const V5 = { ...V, ablaeufe: V.ablaeufe.map((x) => ({ ...x, schritte: x.schritte.map((s) => (s.nr === 1 ? { ...s, frist_werktage: 5 } : s)) })) };
    expect(rejeuVergleich(V5, aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 1, wert: 2 }, V5)).verspaetung).toMatchObject({ alt: 0, neu: 1, entstanden: 1, vermieden: 0 });
  });
  it("R3 : « avant » et « après » viennent du même calcul — verlaufBasis recalcule l'échéance de chaque étape de l'Ablauf", () => {
    const b = verlaufBasis(V, "arbeitsunfall");
    expect(b.vorgaenge.find((x) => x.nr === 1).frist).toBe("2026-11-05");   // serveur : 12.11
    expect(b.vorgaenge.filter((x) => x.nr === 2).map((x) => x.frist)).toEqual(Array(4).fill("2026-11-06"));
    expect(V.vorgaenge.find((x) => x.nr === 1).frist).toBe("2026-11-12");   // l'original n'est pas touché
    const plan = rejeuPlan(V, aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 20 }, V));
    expect(plan.alt.verlauf.vorgaenge.map((x) => x.frist)).toEqual(b.vorgaenge.map((x) => x.frist));
    expect(plan.schluessel).toMatch(/^ablauf:arbeitsunfall\|/);
    expect(rejeuPlan(V, aenderungAus({ art: "stufe", ablaufId: "arbeitsunfall", nr: null, wert: 3 }, V)).schluessel).toBe(plan.schluessel);   // UNE passe « avant » par Ablauf
  });
  it("Träger : la charge passe d'une fonction à l'autre ; l'étape devient « geändert » (≤ 1 jusqu'au classement)", () => {
    const r = vergleich({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" });
    expect(lastZeilen(r, { funktionen: F }).map((z) => z.text)).toEqual([
      "Einsatzleitung: Schritte 1 → 5 · offen 0 → 4 · Glocken 0 → 0", "Verwaltung: Schritte 4 → 0 · offen 4 → 0 · Glocken 0 → 0"]);
    expect(r.hinweise).toContain(REJEU_TEXT.neu_einstufen);
  });
  it("Stufe 3 d'un Ablauf : les cloches et gestes qui changeraient ; le réglage pour la Steuerung", () => {
    const r = vergleich({ art: "stufe", ablaufId: "arbeitsunfall", nr: null, wert: 3 });
    expect(r.gesten.geaendert).toBeGreaterThan(0);
    expect(r.steuerung.p_stufen).toEqual([{ art: "ablauf", element: "arbeitsunfall", aktion: "alle", stufe: 3 }]);
  });
  it("Eskalation « nom:jours » : rejouée ; noms seuls (chaîne d'une étape, lot L) : le geste « erinnern » de l'étape ; Schwelle : « nicht verfügbar » ; Lohn : jamais au-dessus de 1", () => {
    const r = vergleich({ art: "eskalation", ablaufId: "arbeitsunfall", nr: 2, wert: ["erinnerung:5", "vertretung:8", "leitung:10"] });
    expect(r.steuerung.p_werte).toEqual({ paliers: { erinnerung: 5, vertretung: 8, leitung: 10 } });
    expect(aenderungAus({ art: "eskalation", ablaufId: "arbeitsunfall", nr: 2, wert: ["erinnerung"] }, V)).toMatchObject({ gleich: true, fehler: REJEU_TEXT.schon_so });
    expect(vergleich({ art: "eskalation", ablaufId: "arbeitsunfall", nr: 2, wert: ["erinnerung", "vertretung", "leitung"] }).steuerung.p_stufen)
      .toEqual([{ art: "schritt", element: "arbeitsunfall#2", aktion: "erinnern", stufe: 2 }]);
    expect(aenderungAus({ art: "eskalation", ablaufId: "arbeitsunfall", wert: ["erinnerung"] }, V)).toMatchObject({ nichtVerfuegbar: true });   // sans étape
    expect(aenderungAus({ art: "signal_schwelle", signal: "x", wert: 3 }, V)).toMatchObject({ nichtVerfuegbar: true, fehler: REJEU_TEXT.nicht_verfuegbar_schwelle });
    const lohn = { ...V, schutz: { ...V.schutz, "ablauf:arbeitsunfall": "paie" } };
    expect(aenderungAus({ art: "stufe", ablaufId: "arbeitsunfall", wert: 2 }, lohn).fehler).toBeTruthy();
    expect(aenderungAus({ art: "stufe", ablaufId: "arbeitsunfall", wert: 1 }, lohn).fehler).toBeTruthy();   // paie : 0 tant que « alles » n'est pas décidé
  });
  it("verlauf illisible : « nicht gelesen », jamais un résultat", () => {
    expect(rejeuVergleich(null, aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 3 }, null))).toMatchObject({ nichtGelesen: true });
    expect(aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 3 }, null)).toMatchObject({ nichtGelesen: true });
  });
});

const repos = (o = {}) => ({
  verlaufRepo: { verlauf: vi.fn(async () => (o.verlauf === undefined ? V : o.verlauf)) },
  reglageRepo: { versionen: vi.fn(async () => o.versionen || VERS), anwenden: vi.fn(async () => o.anwenden || { version: 5, ablauf_id: "arbeitsunfall", ablauf_version: 4 }),
    zurueck: vi.fn(async () => o.zurueck || { version: 6 }) },
  steuerungRepo: { simulationMelden: vi.fn(async () => ({ simulation_id: "sim-1", version: 4 })), anwenden: vi.fn(async () => ({ version: 5 })) },
});
const schreibRufe = (p) => p.reglageRepo.anwenden.mock.calls.length + p.reglageRepo.zurueck.mock.calls.length + p.steuerungRepo.simulationMelden.mock.calls.length + p.steuerungRepo.anwenden.mock.calls.length;
const alleRufe = (p) => schreibRufe(p) + p.verlaufRepo.verlauf.mock.calls.length + p.reglageRepo.versionen.mock.calls.length;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-regel-geste"] === g)[0];
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
async function montiert(p) {
  const el = createElement(NetzRegelTest, { modelle: M, funktionen: F, ...p });
  let r = zeichnen(el);
  return { el, r, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); return zeichnen(el); } };
}

beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); _bancNetzClientSetzen(null); _bancReglageClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("② la carte", () => {
  it("repliée au montage : aucune lecture ; un brouillon de L l'ouvre, la remplit, garde la preuve ; Simulieren = 0 appel ; Übernehmen = 1 appel", async () => {
    const p = repos();
    const m = await montiert(p);
    expect(attr(m.r, "data-regel-form").length).toBe(0);
    expect(alleRufe(p)).toBe(0);
    expect(entwurfOeffnen(entwurfNeu({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 20, alt: 1, quelle: "lernen", beleg: { n: 4, median_wt: 5, tage: 28 } }))).toBe(true);
    let r = await m.neu();
    expect(p.verlaufRepo.verlauf).toHaveBeenCalledTimes(1);
    expect(p.reglageRepo.versionen).toHaveBeenCalledTimes(1);
    expect(attr(r, "data-regel-quelle", "lernen").length).toBe(1);
    expect(r.allesText()).toContain("Median gemessen: 5 Werktage · 4 Fälle · letzte 28 Tage");
    expect(attr(r, "data-regel-zahl", "frist")[0].props.value).toBe("20");
    const vorher = alleRufe(p);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(alleRufe(p)).toBe(vorher);   // Simulieren : rien lu, rien écrit
    expect(attr(r, "data-regel-ergebnis", "frist").length).toBe(1);
    expect(attr(r, "data-regel-zeile", "vermieden").map((k) => r.text(k))).toEqual(["Verspätungen vermieden: 4 · neu entstanden: 0"]);
    expect(r.allesText()).toContain("Frist · Schritt 2 (Arbeitsunfall): 1 → 20 Werktage");
    expect(attr(r, "data-regel-grund")[0].props.value).toBe("Vorschlag aus der Messung: Median gemessen: 5 Werktage · 4 Fälle · letzte 28 Tage");
    await geste(r, "uebernehmen").props.onClick(); r = zeichnen(m.el);
    expect(schreibRufe(p)).toBe(1);
    expect(p.reglageRepo.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.reglageRepo.anwenden.mock.calls[0][0];
    expect(arg.entwurf).toEqual({ art: "frist", ablauf_id: "arbeitsunfall", nr: 2, wert: 20, quelle: "lernen" });
    expect(arg.ablaufVersion).toBe(3);
    expect(arg.ergebnis).toMatchObject({ art: "frist", von: "2026-11-02", stichtag: "2026-11-30", vermieden: 4 });
    expect(entwurfAktuell()).toBe(null);
    expect(r.allesText()).toContain("Übernommen — neue Version 5.");
  });
  it("Träger (QV-2 « Entlastung ») : Verwerfen = 0 appel, le brouillon est vidé", async () => {
    const p = repos();
    const m = await montiert(p);
    entwurfOeffnen(entwurfNeu({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung", alt: "verwaltung", quelle: "entlastung" }));
    let r = await m.neu();
    const lesen = alleRufe(p);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(r.allesText()).toContain("Träger · Schritt 2 (Arbeitsunfall): Verwaltung → Einsatzleitung");
    expect(r.allesText()).toContain(REJEU_TEXT.neu_einstufen);
    geste(r, "verwerfen").props.onClick(); r = zeichnen(m.el);
    expect(alleRufe(p)).toBe(lesen);
    expect(schreibRufe(p)).toBe(0);
    expect(entwurfAktuell()).toBe(null);
    expect(attr(r, "data-regel-ergebnis").length).toBe(0);
    expect(r.allesText()).toContain(REJEU_TEXT.verworfen);
  });
  it("Stufe (à la main) : Übernehmen par le chemin de la Steuerung — simulation annoncée (empreinte du verlauf) puis anwenden", async () => {
    const p = repos();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    attr(r, "data-regel-wahl", "art")[0].props.onChange({ target: { value: "stufe" } }); r = zeichnen(m.el);
    attr(r, "data-regel-wahl", "nr")[0].props.onChange({ target: { value: "" } }); r = zeichnen(m.el);
    attr(r, "data-regel-wahl", "wert")[0].props.onChange({ target: { value: "3" } }); r = zeichnen(m.el);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(schreibRufe(p)).toBe(0);
    expect(attr(r, "data-regel-ergebnis", "stufe").length).toBe(1);
    attr(r, "data-regel-grund")[0].props.onChange({ target: { value: "Test Stufe" } }); r = zeichnen(m.el);
    await geste(r, "uebernehmen").props.onClick(); expect(attr(zeichnen(m.el), "data-regel-meldung", "ok").length).toBe(1);
    expect(p.reglageRepo.anwenden).not.toHaveBeenCalled();
    expect(p.steuerungRepo.simulationMelden.mock.calls[0][0]).toMatchObject({ werte: {}, stufen: [{ art: "ablauf", element: "arbeitsunfall", aktion: "alle", stufe: 3 }], version: 4,
      ergebnis: { verlauf_stand: V.stand, verlauf_tage: 28, art: "stufe" } });
    expect(p.steuerungRepo.anwenden.mock.calls[0][0]).toMatchObject({ grund: "Test Stufe", version: 4, simulation: "sim-1" });
  });
  it("Zurücksetzen : un clic, 1 appel ; un motif trop long : gris, sans motif : ouvert", async () => {
    const p = repos();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    expect(attr(r, "data-regel-version", 2).length).toBe(1);
    await geste(r, "zuruecksetzen").props.onClick(); r = zeichnen(m.el);
    expect(p.reglageRepo.zurueck.mock.calls).toEqual([[{ version: 2, grund: "Zurückgesetzt (Version 2)" }]]);
    expect(schreibRufe(p)).toBe(1);
    attr(r, "data-regel-zahl", "frist")[0].props.onChange({ target: { value: "5" } }); r = zeichnen(m.el);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    attr(r, "data-regel-grund")[0].props.onChange({ target: { value: "x".repeat(301) } }); r = zeichnen(m.el);
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);
    attr(r, "data-regel-grund")[0].props.onChange({ target: { value: "" } }); r = zeichnen(m.el);
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);
  });
  it("verlauf illisible : « nicht gelesen », pas d'éditeur, aucun résultat ; versions illisibles : dit", async () => {
    const p = repos({ verlauf: { fehler: "x", code: "55000" }, versionen: { fehler: "y", code: null } });
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    const r = await m.neu();
    expect(attr(r, "data-regel-nicht-gelesen", "verlauf").length).toBe(1);
    expect(attr(r, "data-regel-nicht-gelesen", "versionen").length).toBe(1);
    expect(attr(r, "data-regel-form").length).toBe(0);
    expect(geste(r, "simulieren")).toBeUndefined();
    expect(r.allesText()).not.toMatch(/in Ordnung|vermieden/);
  });
  it("42501 au serveur : la carte se ferme au geste ; PT409 : relu, « erneut simulieren »", async () => {
    for (const [code, text] of [["42501", REJEU_TEXT.kein_recht], ["40001", REJEU_TEXT.konflikt]]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      const p = repos({ anwenden: { fehler: "nein", code } });
      const m = await montiert(p);
      entwurfOeffnen(entwurfNeu({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 20, quelle: "lernen", beleg: { n: 4, median_wt: 5 } }));
      let r = await m.neu();
      await geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
      await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
      expect(r.allesText()).toContain(text);
      if (code === "42501") { expect(attr(r, "data-regel-gesperrt").length).toBe(1); expect(geste(r, "uebernehmen")).toBeUndefined(); }
      else expect(p.verlaufRepo.verlauf).toHaveBeenCalledTimes(2);
    }
  });
  it("Schwelle : « nicht verfügbar » ; chaîne déjà en vigueur : « Schon so eingestellt » — rien d'envoyé", async () => {
    const p = repos();
    const m = await montiert(p);
    entwurfOeffnen(entwurfNeu({ art: "signal_schwelle", signal: "pt_000000000001", wert: 3, quelle: "lernen" }));
    let r = await m.neu();
    expect(attr(r, "data-regel-nicht-verfuegbar", "schwelle").length).toBe(1);
    entwurfOeffnen(entwurfNeu({ art: "eskalation", ablaufId: "arbeitsunfall", nr: 2, wert: ["erinnerung"], quelle: "lernen" }));
    r = await m.neu();
    await geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-regel-fehler", "gleich").length).toBe(1);
    expect(geste(r, "uebernehmen")).toBeUndefined();
    expect(schreibRufe(p)).toBe(0);
  });
});

describe("③ le Cockpit", () => {
  const LESEN = { tagesbericht_netz_vorschlaege_lesen: [], netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
  const client = () => { const rufe = []; return { rufe, rpc: async (name, args) => { rufe.push([name, args]); return { data: LESEN[name] === undefined ? {} : LESEN[name], error: null }; } }; };
  const AN = { netz: true, leitung: true, steuerung: true, echt: true };
  const START = { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };
  const lauf = async (karte, drole) => {
    zuruecksetzen(); _bancEntwurfZuruecksetzen();
    schalterLeserSetzen(karte === null ? null : () => karte);
    const c = client(); _bancNetzClientSetzen(c); _bancReglageClientSetzen(c);
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, ich: { drole }, jetzt: JETZT, start: START });
    zeichnen(el); await ruhe(); const r = zeichnen(el); await ruhe();
    const hoert = entwurfOeffnen(entwurfNeu({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 3 }));
    await ruhe(); zeichnen(el); await ruhe();
    return { karte: attr(r, "data-cockpit", "regel-test").length, rufe: c.rufe.map((x) => x[0]).filter((n) => n !== "netz_zwilling_verlauf" && n !== "netz_reglage_versionen"), alle: c.rufe.map((x) => x[0]), hoert, text: r.allesText() };
  };
  it("AUS (absente, « aus », « AN », sans tagesbericht:netz) et hors Leitung : pas de carte, personne n'écoute, aucun appel neuf ; le rendu = celui d'hier", async () => {
    const basis = await lauf(KARTE_NETZ, "chefin");
    expect(basis).toMatchObject({ karte: 0, hoert: false });
    for (const [k, d] of [[{ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "aus" }, "chefin"], [{ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "AN" }, "chefin"],
      [{ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "an" }, "verwaltung"], [{ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "an" }, "lohn"], [{ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "an" }, null]]) {
      const x = await lauf(k, d);
      expect(x, JSON.stringify([k[REJEU_REGLAGE_SCHALTER], d])).toMatchObject({ karte: 0, hoert: false, alle: basis.alle, text: basis.text });
    }
  });
  it("AN (Leitung) : la carte repliée, aucune lecture avant ouverture ; un brouillon est reçu (et seulement alors, la lecture)", async () => {
    const basis = await lauf(KARTE_NETZ, "chefin");
    const x = await lauf({ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "an" }, "chefin");
    expect(x.karte).toBe(1);
    expect(x.hoert).toBe(true);
    expect(x.rufe).toEqual(basis.alle);
    expect(x.alle.filter((n) => n === "netz_zwilling_verlauf").length).toBe(1);   // lu à la réception du brouillon
  });
});

describe("④ la clé", () => {
  it("zwillingRejeuReglageAn : « an » ET tagesbericht:netz ; rejeuReglageDarf : profil Leitung", () => {
    expect(REJEU_REGLAGE_SCHALTER).toBe("zwilling:rejeu_reglage_1203");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "an" }));
    expect(zwillingRejeuReglageAn()).toBe(true);
    for (const k of [null, { ...KARTE_NETZ }, { ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "aus" }, { ...KARTE_NETZ, [REJEU_REGLAGE_SCHALTER]: "AN" },
      { ...KARTE_NETZ, "tagesbericht:netz": "aus", [REJEU_REGLAGE_SCHALTER]: "an" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(zwillingRejeuReglageAn(), JSON.stringify(k)).toBe(false);
    }
    expect(rejeuReglageDarf("chefin")).toBe(true);
    for (const d of ["verwaltung", "lohn", "einsatzleiter", "teamleiter", "qm", null, undefined, "x"]) expect(rejeuReglageDarf(d), String(d)).toBe(false);
  });
});

describe("⑤ R2 (revue M3) : le jumeau hors du fil principal, « avant » en cache, annulable", () => {
  const plan = () => rejeuPlan(V, aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 20 }, V));
  const jobs = (pl) => [{ verlauf: pl.alt.verlauf, einstellung: pl.alt.einstellung, stichtag: pl.stichtag, takt: pl.takt, schluessel: pl.schluessel },
    { verlauf: pl.neu.verlauf, einstellung: pl.neu.einstellung, stichtag: pl.stichtag, takt: pl.takt }];
  // un Worker de banc : rejoue dans une tâche suivante, comme un vrai (le message est cloné)
  const fake = () => {
    const welt = { neu: 0, posts: 0, tot: 0 };
    globalThis.Worker = class {
      constructor(url, o) { welt.neu += 1; welt.url = String(url); welt.typ = o && o.type; this.tot = false; }
      postMessage(d) {
        welt.posts += 1; const m = structuredClone(d);
        setTimeout(() => { if (this.tot) return; const r = rejoue(m.verlauf, m.einstellung, { stichtag: m.stichtag, takt: m.takt });
          this.onmessage({ data: structuredClone({ id: m.id, ok: true, summe: r.summe, aktionen: r.aktionen }) }); }, 0);
      }
      terminate() { this.tot = true; welt.tot += 1; }
    };
    return welt;
  };
  beforeEach(() => { _rechnerCacheLeeren(); });
  afterEach(() => { delete globalThis.Worker; _rechnerCacheLeeren(); });

  it("Worker : même résultat que le calcul d'un tenant ; UNE passe « avant » par Ablauf (cache) ; le Worker meurt à la fin", async () => {
    const welt = fake();
    const pl = plan();
    const schritte = [];
    const [ra, rn] = await zwillingRechnen(jobs(pl), { fortschritt: (f, g) => schritte.push(`${f}/${g}`) }).ergebnis;
    expect(rejeuErgebnis(pl, ra, rn)).toEqual(rejeuVergleich(V, pl.a));
    expect(schritte).toEqual(["1/2", "2/2"]);
    expect(welt).toMatchObject({ neu: 1, posts: 2, tot: 1, typ: "module" });
    expect(welt.url).toMatch(/rejeuRechner\.worker\.js/);
    // une autre Änderung du même Ablauf : « avant » vient du cache, une seule passe
    const pl2 = rejeuPlan(V, aenderungAus({ art: "stufe", ablaufId: "arbeitsunfall", nr: null, wert: 3 }, V));
    await zwillingRechnen(jobs(pl2)).ergebnis;
    expect(welt.posts).toBe(3);
    expect(_rechnerCacheGroesse()).toBe(1);
  });
  it("abbrechen (Verwerfen) : le Worker est tué, la promesse rejette { abgebrochen }, rien en cache", async () => {
    const welt = fake();
    const l = zwillingRechnen(jobs(plan()));
    l.abbrechen();
    await expect(l.ergebnis).rejects.toMatchObject({ abgebrochen: true });
    expect(welt.tot).toBe(1);
    expect(_rechnerCacheGroesse()).toBe(0);
  });
  it("sans Worker (Node) : le même calcul sur le fil, une passe par tâche", async () => {
    const pl = plan();
    const [ra, rn] = await zwillingRechnen(jobs(pl)).ergebnis;
    expect(rejeuErgebnis(pl, ra, rn)).toEqual(rejeuVergleich(V, pl.a));
  });
  it("la carte : pendant le calcul, « Simuliere … » + Verwerfen ; Verwerfen annule (aucun résultat, aucun appel)", async () => {
    const p = repos();
    const m = await montiert(p);
    expect(entwurfOeffnen(entwurfNeu({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 20, quelle: "lernen", beleg: { n: 4, median_wt: 5 } }))).toBe(true);
    let r = await m.neu();
    const vorher = alleRufe(p);
    const laeuft = geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(geste(r, "simulieren").props.disabled).toBe(true);
    expect(r.allesText()).toContain("Simuliere … 0/2");
    expect(attr(r, "data-regel-laeuft").length).toBe(1);
    geste(r, "verwerfen").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-regel-laeuft").length).toBe(0);
    await laeuft; await ruhe(); r = zeichnen(m.el);
    expect(attr(r, "data-regel-ergebnis").length).toBe(0);
    expect(r.allesText()).toContain(REJEU_TEXT.verworfen);
    expect(geste(r, "simulieren").props.disabled).toBe(false);
    expect(alleRufe(p)).toBe(vorher);
  });
});

describe("⑥ R1 (revue M3) : Träger d'une étape Lohn / Geld — refusé dès le client (le serveur refuse aussi : 22023)", () => {
  it("paie, geld, non classé, mot de la paie ou de l'argent dans la fonction : « nicht verfügbar » ; étape libre : jouée", () => {
    const mit = (schutz) => ({ ...V, schutz: { ...V.schutz, "schritt:arbeitsunfall#2": schutz } });
    for (const s of ["paie", "geld"]) expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, mit(s)), s)
      .toMatchObject({ nichtVerfuegbar: true, fehler: REJEU_TEXT.traeger_schutz });
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, mit("neu"))).toMatchObject({ nichtVerfuegbar: true, fehler: REJEU_TEXT.traeger_neu });
    const lohnF = { ...V, ablaeufe: V.ablaeufe.map((x) => ({ ...x, schritte: x.schritte.map((s) => (s.nr === 2 ? { ...s, funktion_id: "lohnbuero" } : s)) })) };
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, lohnF)).toMatchObject({ nichtVerfuegbar: true });
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "zahlungsstelle" }, V)).toMatchObject({ nichtVerfuegbar: true });
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, V)).toMatchObject({ art: "traeger", eigen: true });
  });
  it("M10 (04.12) F1 (revue M3) : TOUTE classe du serveur refuse — kunde, extra, plan, person … ; mot d'un client dans la fonction : « Abgelehnt »", () => {
    const mit = (schutz) => ({ ...V, schutz: { ...V.schutz, "schritt:arbeitsunfall#2": schutz } });
    for (const s of ["kunde", "plan", "person", "signatur", "irreversibel", "unumkehrbar", "irgendwas"]) {
      const a = aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, mit(s));
      expect(a, s).toMatchObject({ nichtVerfuegbar: true, abgelehnt: true, fehler: REJEU_TEXT.traeger_geschuetzt, schutz: s });
      expect(a.fehler, s).toMatch(/^Abgelehnt/);
    }
    // schutz_extra du réglage (le serveur : « extra » rendu AVANT la paie quand netz:echt_alles est AUS)
    const extra = { ...V, einstellungen: { ...V.einstellungen, werte: { ...V.einstellungen.werte, schutz_extra: ["arbeitsunfall"] } } };
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, extra)).toMatchObject({ abgelehnt: true, schutz: "extra", fehler: REJEU_TEXT.traeger_geschuetzt });
    const extraSchritt = { ...V, einstellungen: { ...V.einstellungen, werte: { ...V.einstellungen.werte, schutz_extra: ["arbeitsunfall#2"] } } };
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, extraSchritt)).toMatchObject({ abgelehnt: true, schutz: "extra" });
    // Lohn / Geld gardent leur texte
    for (const s of ["paie", "geld"]) expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, mit(s))).toMatchObject({ abgelehnt: true, fehler: REJEU_TEXT.traeger_schutz });
    // VERS / DEPUIS une fonction d'un client (Rechnung, Mahnung, Angebot …)
    for (const w of ["rechnungswesen", "mahnwesen", "kunden_service", "angebote"]) {
      expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: w }, V), w).toMatchObject({ abgelehnt: true, fehler: REJEU_TEXT.traeger_geschuetzt });
    }
    const kundeF = { ...V, ablaeufe: V.ablaeufe.map((x) => ({ ...x, schritte: x.schritte.map((s) => (s.nr === 2 ? { ...s, funktion_id: "rechnung_eingang" } : s)) })) };
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, kundeF)).toMatchObject({ abgelehnt: true });
    // « frei » explicite, ou rien : joué
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, mit("frei"))).toMatchObject({ art: "traeger", eigen: true });
    expect(aenderungAus({ art: "traeger", ablaufId: "arbeitsunfall", nr: 2, wert: "einsatzleitung" }, mit(null))).toMatchObject({ art: "traeger", eigen: true });
    // la Frist d'un pas protégé reste jouée
    expect(aenderungAus({ art: "frist", ablaufId: "arbeitsunfall", nr: 2, wert: 5 }, mit("kunde"))).toMatchObject({ art: "frist", eigen: true, schutz: "kunde" });
  });
});
