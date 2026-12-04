// ============================================================
//  NETZ · Steuerung — Simulationsbericht, réserves M3 (M9, 01.12 ; netz-simulationsbericht-2, au-dessus de 9406e45971 ;
//  sous la clé client zwilling:steuerung_1201, rien de neuf). L'écran avec un dépôt simulé (mini-rendu des bancs mod-1111) :
//   ① (1) les LIMITES à l'écran, en allemand simple, dans toutes les vues : cadence 15 min (+1 cloche possible par vue),
//      « tous acceptés » = borne haute, gestes wartet non acceptés d'avance, stufenSchalter supposé actif, limites héritées
//      du jumeau (wieder_offen, palier sans porte, schritt_ende), ordre des « ja » groupés ;
//   ② (4) simuliereEchtbetrieb LÈVE : la vue « Testmodus » reste, un message (role=alert) le DIT — plus de disparition muette ;
//   ③ (3) « Drucken » pose html[data-netz-druck] et la feuille d'impression AVANT window.print(), les retire à « afterprint »
//      (mesuré en vrai dans Chromium : netz-simulationsbericht-2-browser.test.js).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
vi.mock("../../../lib/zwilling/reglerSimulation.js", async (orig) => {   // ② : simuliereEchtbetrieb lève sur demande
  const m = await orig();
  return { ...m, simuliereEchtbetrieb: (...a) => { if (globalThis.__m9EchtWirft) throw new Error("jumeau"); return m.simuliereEchtbetrieb(...a); } };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { DRUCK_STIL_ID } from "../netzBerichtDruck.js";   // M10 (04.12) lot P-2 (q4) : le style d impression vit dans son module
import { BERICHT_ECHT_TEXT } from "../netzSteuerung.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }, { nr: 2, funktion_id: "verwaltung", titel: "Melden" }] }];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const VERLAUF = {   // le serveur en TEST (réglage testmodus=true, décision écrite absente) : l'historique qu'aura la propriétaire
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: true, testmodus: true, echtbetrieb_freigabe: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: true, max_glocken_pro_lauf: 25 } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.nr - 1 })) })),
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null },
  stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: Array.from({ length: 4 }, (_, i) => ({ id: uid(300 + i), ablauf_id: "arbeitsunfall", nr: 2, anlass: `pt_00000000000${i}`, signal: null, herkunft: "dossier",
    funktion_id: "verwaltung", traeger_da: true, frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null })),
};
const VERSIONEN = { version: 4, mit_momentaufnahme: true, liste: [] };
const repoMit = () => ({ verlauf: vi.fn(async () => VERLAUF), versionen: vi.fn(async () => VERSIONEN),
  simulationMelden: vi.fn(async () => ({ simulation_id: "sim-1", version: 4 })), anwenden: vi.fn(), zurueck: vi.fn() });
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-geste"] === g);
const wahl = (r, name) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === name)[0] || null;
const bericht = (r) => r.finde((k) => k.props["data-anker"] === "tagesbericht.netz.steuerung.bericht");
const reiter = (r) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-ansicht"]);
const ansicht = (r) => r.finde((k) => k.props["data-steuerung-bericht-ansicht"])[0].props["data-steuerung-bericht-ansicht"];
const satz = (r, k) => { const x = r.finde((n) => n.props["data-steuerung-bericht"] === k)[0]; return x ? r.text(x) : null; };
const zeile = (r, tag) => { const z = r.finde((k) => k.tag === "tr" && k.props["data-steuerung-bericht-tag"] === tag)[0]; return z ? z.kinder.filter((k) => k && (k.tag === "td" || k.tag === "th")).map((k) => r.text(k)) : null; };
const kopf = (r) => r.finde((k) => k.tag === "thead")[0].kinder.find((k) => k && k.tag === "tr").kinder.filter((k) => k && k.tag === "th").map((k) => r.text(k));   // eslint-disable-line no-unused-vars -- M10 P-2 : aide gardée (antérieure, inutilisée)

let el;
async function simuliert() {
  const repo = repoMit();
  el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, startOffen: true });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
  let r = zeichnen(el);
  knopf(r, "Abläufe und Schritte").props.onClick(); r = zeichnen(el);
  wahl(r, "stufe-schritt-arbeitsunfall#2").props.onChange({ target: { value: "3" } }); r = zeichnen(el);
  r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Bericht prüfen" } }); r = zeichnen(el);
  await geste(r, "simulieren")[0].props.onClick();
  return { r: zeichnen(el), repo };
}
const waehle = (r, id) => { reiter(r).find((k) => k.props["data-steuerung-ansicht"] === id).props.onClick(); return zeichnen(el); };

const grenzen = (r) => r.finde((k) => k.tag === "li" && k.props["data-steuerung-grenze"]).map((k) => [k.props["data-steuerung-grenze"], r.text(k)]);
const ECHT_GRENZEN = BERICHT_ECHT_TEXT.grenzen.map((g, i) => [`echt-${i}`, g]);

beforeEach(() => { zuruecksetzen(); globalThis.__m9EchtWirft = false; });
afterEach(() => { abbauen(); vi.unstubAllGlobals(); globalThis.__m9EchtWirft = false; });

describe("NETZ · Steuerung — Simulationsbericht : limites à l'écran, échec dit, Drucken du rapport seul", () => {
  it("① les limites s'affichent, en allemand, dans chacune des trois vues", async () => {
    let { r } = await simuliert();
    expect(reiter(r)).toHaveLength(3);
    const erwartet = [["takt", BERICHT_ECHT_TEXT.takt], ...ECHT_GRENZEN];
    expect(erwartet).toHaveLength(6);
    for (const id of ["test", "keine", "alle"]) {
      r = waehle(r, id);
      expect(ansicht(r)).toBe(id);
      expect(grenzen(r)).toEqual(erwartet);
      expect(satz(r, "echt-fehler")).toBe(null);
    }
    const t = r.text(bericht(r)[0]);
    expect(t).toMatch(/Grenzen dieser Simulation/);
    expect(t).toMatch(/obere Grenze/);
    expect(t).toMatch(/alle 15 Minuten/);
    expect(t).toMatch(/um eine Glocke zu hoch/);
    expect(t).toMatch(/Gesten, die noch warten/);
    expect(t).toMatch(/Stufen-Schalter ist an/);
    expect(t).toMatch(/wieder geöffnete Schritte, Stufen ohne Tür, neue Bedingungen für das Ende eines Schritts/);
    expect(t).toMatch(/mehrere „Ja“ gleichzeitig/);
    expect(t).not.toMatch(/stufenSchalter|wieder_offen|schritt_ende|pg_cron|wartet\b/);   // allemand simple, pas de noms techniques
    expect(r.allesText()).not.toMatch(UUID);
  });

  it("② simuliereEchtbetrieb lève : la vue Testmodus reste, l'échec est dit (role=alert), les limites restent", async () => {
    globalThis.__m9EchtWirft = true;
    const { r, repo } = await simuliert();
    expect(bericht(r)).toHaveLength(1);
    expect(reiter(r)).toHaveLength(0);
    expect(ansicht(r)).toBe("test");
    const fehler = r.finde((k) => k.props["data-steuerung-bericht"] === "echt-fehler")[0];
    expect(fehler.props.role).toBe("alert");
    expect(r.text(fehler)).toBe(BERICHT_ECHT_TEXT.fehler);
    expect(r.text(fehler)).toMatch(/nicht auf dieser Grundlage über den Echtbetrieb entscheiden/);
    expect(grenzen(r)).toEqual([["takt", BERICHT_ECHT_TEXT.takt], ...ECHT_GRENZEN]);
    expect(zeile(r, "summe")).toEqual(["Summe", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "16 (bisher 0)"]);
    expect(repo.simulationMelden).toHaveBeenCalledTimes(1);   // « Simulieren » n'est pas cassé
  });

  it("③ Drucken : attribut et feuille posés avant window.print, retirés à afterprint ; un second Drucken ne double rien", async () => {
    const { r } = await simuliert();
    const attrs = new Map(), kinder = [];
    const doc = {
      documentElement: { setAttribute: (k, v) => attrs.set(k, v), removeAttribute: (k) => attrs.delete(k), getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null) },
      head: { appendChild: (e) => { kinder.push(e); e.remove = () => { const i = kinder.indexOf(e); if (i >= 0) kinder.splice(i, 1); }; } },
      createElement: (tag) => ({ tag, id: "", textContent: "" }),
      getElementById: (id) => kinder.find((e) => e.id === id) || null,
    };
    const hoerer = [];
    const beimDruck = [];
    const print = vi.fn(() => beimDruck.push({ attr: doc.documentElement.getAttribute("data-netz-druck"), n: kinder.length, stil: kinder[0] && kinder[0].textContent }));
    vi.stubGlobal("document", doc);
    vi.stubGlobal("window", { print, addEventListener: (t, f, o) => hoerer.push({ t, f, o }) });
    geste(r, "drucken")[0].props.onClick();
    expect(print).toHaveBeenCalledTimes(1);
    expect(beimDruck[0].attr).toBe("bericht");
    expect(beimDruck[0].n).toBe(1);
    expect(kinder[0].id).toBe(DRUCK_STIL_ID);
    expect(beimDruck[0].stil).toMatch(/@media print/);
    expect(beimDruck[0].stil).toMatch(/visibility: hidden/);
    expect(beimDruck[0].stil).toMatch(/overflow: visible/);
    expect(beimDruck[0].stil).toMatch(/size: A4 landscape/);
    expect(hoerer.map((h) => [h.t, h.o])).toEqual([["afterprint", { once: true }]]);
    geste(r, "drucken")[0].props.onClick();   // sans afterprint entre deux : toujours UNE feuille
    expect(kinder).toHaveLength(1);
    hoerer[1].f();
    expect(kinder).toHaveLength(0);
    expect(doc.documentElement.getAttribute("data-netz-druck")).toBe(null);
    // le rapport porte les marques : zone imprimée, défilement, éléments d'écran masqués
    const rr = zeichnen(el);
    expect(bericht(rr)[0].props["data-netz-druck-bereich"]).toBe("");
    expect(rr.finde((k) => k.props["data-netz-druck-scroll"] === "")).toHaveLength(1);
    expect(rr.finde((k) => k.props["data-netz-druck-aus"] === "")).toHaveLength(2);
  });
});
