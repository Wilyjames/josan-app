// ============================================================
//  ZWILLING · « PALIERS D'ESCALADE RÉELS » (lot G2, M10 04.12 ; clé zwilling:eskalation_1204, AUS) — LA CHAÎNE dans la carte du
//  lot R, la proposition du lot L, les règles pures. Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucune personne, aucune
//  donnée de paie (des jours ouvrés).
//   ① AUS (clé absente / aus / AN / true / « ») : le brouillon d'escalade du lot L reste celui d'hier (noms, geste « erinnern »),
//      aucun appel neuf ; le lot L propose des noms
//   ② AN : la chaîne s'ouvre remplie (jours mesurés) ; lecture des chaînes au montage (1 appel) ; Simulieren = 0 appel ;
//      Übernehmen = 1 appel (forme fermée, version lue, résumé chiffré) ; Verwerfen = 0 appel ; Zurücksetzen = 1 appel
//   ③ garde-fous : étape protégée (juge du serveur) → Vertretung / GF refusées AVANT tout calcul ; juge absent : refusé ;
//      chaînes illisibles : « nicht gelesen » ; 42501 gesperrt ; PT409 relu
//   ④ les règles pures (forme, normalisation, chaînes effectives, lot L)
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
import { entwurfNeu, entwurfOeffnen, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { ESKALATION_SCHALTER, zwillingEskalationAn, _bancKetteClientSetzen } from "../zwillingEskalation.js";
import { ketteNormal, ketteFehler, ketteAenderung, kettenFuer, ketteWorte, kettePlanSchritte, KETTE_TEXT } from "../eskalationKette.js";
import { eskalationVorschlaege, eskalationZeile, ketteAusMessung } from "../zwillingLernen.js";
import { REJEU_TEXT } from "../rejeuReglage.js";
import { KARTE_LR, KETTE_ENTWURF } from "./_eskalation-aus-render.js";
import { LM, LF, LMESS } from "./_zwilling-lernen-daten.js";
import { verlaufVon } from "./browser/_zwilling-jumeau-daten.js";

const VERLAUF = verlaufVon(STANDARD);
const AN = { ...KARTE_LR, [ESKALATION_SCHALTER]: "an" };
const SCHUTZ = Object.fromEntries(LM.filter((m) => !m.archiviert).flatMap((m) => m.schritte.map((s) => [`${m.id}#${s.nr}`,
  m.id === "monatsabschluss_lohn" ? "paie" : m.id === "auslagen" ? "geld" : null])));
const LESEN = { max_werktage: 60, paliers: ["erinnerung", "vertretung", "leitung", "gf"], standard: STANDARD.paliers, schutz: SCHUTZ,
  ketten: [{ ablauf_id: "fahrzeugwechsel", nr: 0, kette: [{ palier: "erinnerung", nach_werktagen: 2 }], version: 4 }],
  liste: [{ version: 4, art: "anwenden", ablauf_id: "fahrzeugwechsel", nr: 0, alt: null, neu: [{ palier: "erinnerung", nach_werktagen: 2 }],
    zurueck_auf: null, quelle: "hand", grund: "erste Kette", von_ich: true, gilt: true, geaendert_am: "2026-12-03T08:00:00Z" }] };
const MESS_KETTE = [{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "vertretung", nach_werktagen: 2 }, { palier: "leitung", nach_werktagen: 4 }];

const repos = (o = {}) => ({
  verlaufRepo: { verlauf: vi.fn(async () => VERLAUF) },
  reglageRepo: { versionen: vi.fn(async () => ({ liste: [], ablaeufe: [] })), anwenden: vi.fn(async () => ({ version: 1 })), zurueck: vi.fn(async () => ({ version: 2 })) },
  steuerungRepo: { simulationMelden: vi.fn(async () => ({})), anwenden: vi.fn(async () => ({})) },
  kette: { lesen: vi.fn(async () => (o.lesen === undefined ? LESEN : o.lesen)), anwenden: vi.fn(async () => o.anwenden || { version: 5 }),
    zurueck: vi.fn(async () => o.zurueck || { version: 6 }) },
});
const rReglage = (p) => p.reglageRepo.anwenden.mock.calls.length + p.reglageRepo.zurueck.mock.calls.length + p.steuerungRepo.simulationMelden.mock.calls.length + p.steuerungRepo.anwenden.mock.calls.length;
const ketteRufe = (p) => p.kette.lesen.mock.calls.length + p.kette.anwenden.mock.calls.length + p.kette.zurueck.mock.calls.length;
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const kGeste = (r, g) => attr(r, "data-kette-geste", g)[0];
async function montiert(p, karte) {
  schalterLeserSetzen(() => karte);
  // la partie prend le dépôt de la maison (ketteRepository) : son client est celui du banc — aucun appel réseau
  _bancKetteClientSetzen({ rpc: async (n, a) => {
    const antw = (d) => (d && d.code ? { data: null, error: { code: d.code, message: d.message || "" } } : { data: d, error: null });
    if (n === "netz_eskalation_lesen") return antw(await p.kette.lesen(a));
    if (n === "netz_eskalation_anwenden") return antw(await p.kette.anwenden(a));
    if (n === "netz_eskalation_zurueck") return antw(await p.kette.zurueck(a));
    throw new Error(`rpc inattendu ${n}`);
  } });
  const el = createElement(NetzRegelTest, { modelle: LM, funktionen: LF, verlaufRepo: p.verlaufRepo, reglageRepo: p.reglageRepo, steuerungRepo: p.steuerungRepo });
  let r = zeichnen(el);
  return { el, r, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); return zeichnen(el); } };
}
const stufen = (r) => Object.fromEntries(["erinnerung", "vertretung", "leitung", "gf"].map((p) => [p,
  { an: attr(r, "data-kette-an", p)[0].props.checked, tage: attr(r, "data-kette-tage", p)[0].props.value }]));
const setzen = (r, a, w, wert) => attr(r, a, w)[0].props.onChange({ target: { value: wert, checked: wert } });

beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); _bancKetteClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① AUS", () => {
  it("clé absente / aus / AN / true / « » : le brouillon de L reste celui d'hier (noms, geste erinnern) ; aucun appel G2 ; L propose des noms", async () => {
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      const p = repos();
      const karte = w === undefined ? KARTE_LR : { ...KARTE_LR, [ESKALATION_SCHALTER]: w };
      const m = await montiert(p, karte);
      expect(entwurfOeffnen(entwurfNeu(KETTE_ENTWURF))).toBe(true);
      const r = await m.neu();
      expect(attr(r, "data-regel-kette").length, String(w)).toBe(1);
      expect(attr(r, "data-kette").length, String(w)).toBe(0);
      expect(ketteRufe(p), String(w)).toBe(0);
      const l = eskalationVorschlaege({ messung: LMESS, modelle: LM, funktionen: LF });
      expect(l.liste.every((z) => z.kette === undefined && z.entwurf.wert.every((x) => typeof x === "string")), String(w)).toBe(true);
      abbauen();
    }
  });
});

describe("② AN (Leitung)", () => {
  it("le brouillon de L (jours mesurés) ouvre la chaîne ; 1 lecture ; Simulieren 0 appel ; Übernehmen 1 appel ; Zurücksetzen 1 appel", async () => {
    const p = repos();
    const m = await montiert(p, AN);
    expect(ketteRufe(p)).toBe(0);   // carte repliée, sans brouillon : rien
    const l = eskalationVorschlaege({ messung: LMESS, modelle: LM, funktionen: LF });
    const z = l.liste.find((x) => x.ablaufId === "baustelle_vorbereiten" && x.nr === 1);
    expect(z.kette).toEqual(MESS_KETTE);   // médiane 5, Frist 3 : retard 2 → 1 / 2 / 4
    expect(entwurfOeffnen(z.entwurf)).toBe(true);
    let r = await m.neu();
    expect(attr(r, "data-kette", "teil").length).toBe(1);
    expect(attr(r, "data-regel-kette").length).toBe(0);
    expect(p.kette.lesen).toHaveBeenCalledTimes(1);
    expect(stufen(r)).toEqual({ erinnerung: { an: true, tage: "1" }, vertretung: { an: true, tage: "2" }, leitung: { an: true, tage: "4" },
      gf: { an: false, tage: String(STANDARD.paliers.gf) } });
    expect(attr(r, "data-kette-wahl", "nr")[0].props.value).toBe("1");
    expect(r.allesText()).toContain(KETTE_TEXT.standard);   // « Gilt jetzt : Standard »
    const vorher = ketteRufe(p) + rReglage(p);
    await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(ketteRufe(p) + rReglage(p)).toBe(vorher);
    expect(attr(r, "data-kette-ergebnis").length).toBe(1);
    expect(r.allesText()).toContain("Eskalation · Schritt 1 (Baustelle vorbereiten): Standard (ohne eigene Kette) ⇒ Erinnerung nach 1 Werktag → Vertretung nach 2 Werktagen → Leitung nach 4 Werktagen");
    expect(attr(r, "data-kette-grund")[0].props.value).toMatch(/^Vorschlag aus der Messung/);
    await kGeste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.kette.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.kette.anwenden.mock.calls[0][0];
    expect(arg.p_entwurf).toEqual({ art: "eskalation", ablauf_id: "baustelle_vorbereiten", nr: 1, wert: MESS_KETTE, quelle: "lernen" });
    expect(arg.p_stand).toBe(0);
    expect(arg.p_ergebnis).toMatchObject({ art: "eskalation", ablauf_id: "baustelle_vorbereiten", nr: 1, von: "2026-11-04", stichtag: "2026-12-02" });
    for (const k of ["erinnerung_alt", "erinnerung_neu", "vertretung_neu", "leitung_neu", "gf_neu"]) expect(Number.isInteger(arg.p_ergebnis[k]), k).toBe(true);
    expect(rReglage(p)).toBe(0);   // rien par le chemin du lot R
    expect(entwurfAktuell()).toBe(null);
    expect(r.allesText()).toContain(`${REJEU_TEXT.uebernommen} 5.`);
    expect(p.kette.lesen).toHaveBeenCalledTimes(2);   // relue après l'écriture
    expect(p.verlaufRepo.verlauf).toHaveBeenCalledTimes(2);   // la carte relit son verlauf (les chaînes y ont changé)
    await kGeste(r, "zuruecksetzen").props.onClick(); r = await m.neu();
    expect(p.kette.zurueck).toHaveBeenCalledTimes(1);
    expect(p.kette.zurueck.mock.calls[0][0]).toEqual({ p_version: 4, p_grund: "Zurückgesetzt (Version 4)" });
    expect(r.allesText()).toContain(`${REJEU_TEXT.zurueck} 6.`);
  });
  it("hand : la chaîne éditée (GF ajoutée, jours) ; « Standard (ohne eigene Kette) » ; Verwerfen = 0 appel d'écriture, le brouillon vidé", async () => {
    let p = repos();
    let m = await montiert(p, AN);
    entwurfOeffnen(entwurfNeu(KETTE_ENTWURF));   // noms seuls (le lot L d'hier) : les jours de l'échelle en vigueur
    let r = await m.neu();
    expect(stufen(r).vertretung).toEqual({ an: true, tage: String(STANDARD.paliers.vertretung) });
    setzen(r, "data-kette-an", "gf", true); r = zeichnen(m.el);
    setzen(r, "data-kette-tage", "gf", "9"); r = zeichnen(m.el);
    await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-kette-aenderung").map((k) => r.text(k))[0]).toContain("Geschäftsführung nach 9 Werktagen");
    kGeste(r, "verwerfen").props.onClick(); r = await m.neu();
    expect(p.kette.anwenden).not.toHaveBeenCalled();
    expect(p.kette.zurueck).not.toHaveBeenCalled();
    expect(entwurfAktuell()).toBe(null);
    expect(r.allesText()).toContain(REJEU_TEXT.verworfen);
    // la chaîne de l'Ablauf vaut : « Ganzer Ablauf » + Standard → wert null (nouvelle carte : le mini-rendu ne remonte pas par `key`)
    abbauen(); zuruecksetzen(); _bancEntwurfZuruecksetzen();
    p = repos();
    m = await montiert(p, AN);
    entwurfOeffnen(entwurfNeu({ ...KETTE_ENTWURF, ablaufId: "fahrzeugwechsel", nr: null, quelle: "hand" }));
    r = await m.neu();
    expect(attr(r, "data-kette-gilt", 4).length).toBe(1);
    setzen(r, "data-kette-ohne", undefined, true); r = zeichnen(m.el);
    await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    attr(r, "data-kette-grund")[0].props.onChange({ target: { value: "Zurück zur Standardleiter" } }); r = zeichnen(m.el);
    await kGeste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.kette.anwenden.mock.calls[0][0]).toMatchObject({ p_entwurf: { art: "eskalation", ablauf_id: "fahrzeugwechsel", nr: 0, wert: null, quelle: "hand" }, p_stand: 4 });
  });
});

describe("③ garde-fous", () => {
  it("étape Lohn / Geld (juge du serveur) : Vertretung refusée AVANT tout calcul ; Erinnerung + Leitung admises ; juge absent : refusé", async () => {
    const p = repos();
    const m = await montiert(p, AN);
    entwurfOeffnen(entwurfNeu({ art: "eskalation", ablaufId: "monatsabschluss_lohn", nr: 1, wert: ["erinnerung", "vertretung"], quelle: "hand" }));
    let r = await m.neu();
    expect(attr(r, "data-kette-schutz").length).toBe(1);
    expect(attr(r, "data-kette-gesperrt-stufe", "vertretung").length).toBe(1);
    await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-kette-fehler", "abgelehnt").map((k) => r.text(k))).toEqual([KETTE_TEXT.schutz]);
    expect(attr(r, "data-kette-ergebnis").length).toBe(0);
    setzen(r, "data-kette-an", "vertretung", false); r = zeichnen(m.el);
    setzen(r, "data-kette-an", "leitung", true); r = zeichnen(m.el);
    await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-kette-ergebnis").length).toBe(1);
    expect(p.kette.anwenden).not.toHaveBeenCalled();
    // le juge ne dit rien de cette étape : dans le doute, protégée
    const a = ketteAenderung({ art: "eskalation", ablaufId: "baustelle_vorbereiten", nr: 1, wert: MESS_KETTE }, VERLAUF, { ...LESEN, schutz: {} });
    expect(a).toMatchObject({ abgelehnt: true, schutz: "unbekannt" });
    // l'Ablauf entier (nr 0) : protégé dès qu'UNE étape l'est
    expect(ketteAenderung({ art: "eskalation", ablaufId: "auslagen", nr: null, wert: MESS_KETTE }, VERLAUF, LESEN)).toMatchObject({ abgelehnt: true, schutz: "geld" });
  });
  it("chaînes illisibles : « nicht gelesen », aucune simulation ; 42501 : gesperrt ; PT409 : relu, « bitte erneut simulieren »", async () => {
    let p = repos({ lesen: null });
    let m = await montiert(p, AN);
    entwurfOeffnen(entwurfNeu(KETTE_ENTWURF));
    let r = await m.neu();
    expect(attr(r, "data-kette-nicht-gelesen").map((k) => r.text(k))).toEqual([KETTE_TEXT.ketten_nicht_gelesen]);
    expect(attr(r, "data-kette-gilt").length).toBe(0);
    await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(attr(r, "data-kette-ergebnis").length).toBe(0);
    expect(r.allesText()).toContain(KETTE_TEXT.ketten_nicht_gelesen);
    abbauen();
    for (const [code, erwart] of [["42501", KETTE_TEXT.kein_recht], ["PT409", KETTE_TEXT.konflikt]]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      p = repos({ anwenden: { code, message: "x" } });
      m = await montiert(p, AN);
      entwurfOeffnen(entwurfNeu(KETTE_ENTWURF));
      r = await m.neu();
      await kGeste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
      await kGeste(r, "uebernehmen").props.onClick(); r = await m.neu();
      expect(r.allesText(), code).toContain(erwart);
      if (code === "42501") { expect(attr(r, "data-kette-gesperrt").length).toBe(1); expect(attr(r, "data-kette-geste", "zuruecksetzen").length).toBe(0); }
      else { expect(p.kette.lesen).toHaveBeenCalledTimes(2); expect(attr(r, "data-kette-ergebnis").length).toBe(0); }
      abbauen();
    }
  });
});

describe("④ règles pures", () => {
  it("forme (comme netz_eskalation_pruefen), normalisation, chaînes effectives, la clé", () => {
    expect(ketteFehler(MESS_KETTE)).toBe(null);
    for (const k of [[], [{ palier: "leitung", nach_werktagen: 2 }, { palier: "erinnerung", nach_werktagen: 3 }], [{ palier: "erinnerung", nach_werktagen: 2 }, { palier: "leitung", nach_werktagen: 2 }],
      [{ palier: "erinnerung", nach_werktagen: 0 }], [{ palier: "erinnerung", nach_werktagen: 61 }], [{ palier: "erinnerung", nach_werktagen: 1.5 }], [{ palier: "chef", nach_werktagen: 1 }],
      [{ palier: "erinnerung", nach_werktagen: 1, x: 1 }], new Array(5).fill({ palier: "erinnerung", nach_werktagen: 1 })]) expect(ketteFehler(k), JSON.stringify(k)).toBe(KETTE_TEXT.ungueltig);
    expect(ketteNormal(["erinnerung", "leitung:7"], STANDARD)).toEqual([{ palier: "erinnerung", nach_werktagen: STANDARD.paliers.erinnerung }, { palier: "leitung", nach_werktagen: 7 }]);
    expect(ketteWorte(null)).toBe(KETTE_TEXT.standard);
    // effectives : l'étape, sinon l'Ablauf ; protégé : Erinnerung / Leitung seulement
    const a = { ablaufId: "auslagen", nr: 0, wert: [...MESS_KETTE, { palier: "gf", nach_werktagen: 9 }] };
    expect(kettenFuer(VERLAUF, LESEN, a)).toEqual(Object.fromEntries([1, 2, 3, 4].map((n) => [`auslagen#${n}`,
      [{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "leitung", nach_werktagen: 4 }]])));
    const k = (o) => { schalterLeserSetzen(() => o); try { return zwillingEskalationAn(); } finally { schalterLeserSetzen(null); } };
    expect(k(AN)).toBe(true);
    for (const w of [undefined, "aus", "AN", "true", ""]) expect(k(w === undefined ? KARTE_LR : { ...KARTE_LR, [ESKALATION_SCHALTER]: w }), String(w)).toBe(false);
    expect(k({ ...AN, "tagesbericht:netz": "aus" })).toBe(false);
  });
  it("« avant » = les chaînes LUES (antwort), même si le verlauf de la carte date d'avant un Übernehmen ; la clé de cache les suit", () => {
    const alt = { ...VERLAUF, eskalation: { "baustelle_vorbereiten#1": [{ palier: "erinnerung", nach_werktagen: 9 }] } };   // périmé
    const lesen = { ...LESEN, ketten: [{ ablauf_id: "baustelle_vorbereiten", nr: 1, kette: MESS_KETTE, version: 7 }] };
    const a = ketteAenderung({ art: "eskalation", ablaufId: "baustelle_vorbereiten", nr: 1, wert: [{ palier: "erinnerung", nach_werktagen: 2 }] }, alt, lesen);
    expect(a).toMatchObject({ alt: MESS_KETTE, stand: 7 });
    const g = kettePlanSchritte(alt, a, lesen); let x = g.next(); while (!x.done) x = g.next();
    expect(x.value.alt.verlauf.eskalation["baustelle_vorbereiten#1"]).toEqual(MESS_KETTE);
    expect(x.value.neu.verlauf.eskalation["baustelle_vorbereiten#1"]).toEqual([{ palier: "erinnerung", nach_werktagen: 2 }]);
    expect(x.value.schluessel).toContain(JSON.stringify(MESS_KETTE));
  });
  it("lot L sous AN : les jours depuis le retard mesuré ; Lohn / Geld : Erinnerung seule ; la ligne dit les jours", () => {
    expect(ketteAusMessung({ median_wt: 5, frist_werktage: 3 })).toEqual(MESS_KETTE);
    expect(ketteAusMessung({ median_wt: 2, frist_werktage: 3 })).toEqual([{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "vertretung", nach_werktagen: 2 }, { palier: "leitung", nach_werktagen: 3 }]);
    expect(ketteAusMessung({ median_wt: 90, frist_werktage: 0 })).toEqual([{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "vertretung", nach_werktagen: 59 }, { palier: "leitung", nach_werktagen: 60 }]);
    expect(ketteAusMessung({ median_wt: 9, frist_werktage: 1, lohnGeld: true })).toEqual([{ palier: "erinnerung", nach_werktagen: 1 }]);
    schalterLeserSetzen(() => AN);
    try {
      const l = eskalationVorschlaege({ messung: LMESS, modelle: LM, funktionen: LF });
      for (const z of l.liste) {
        expect(ketteFehler(z.entwurf.wert), z.ablaufId).toBe(null);
        if (z.ablaufId === "monatsabschluss_lohn" || z.ablaufId === "auslagen") expect(z.entwurf.wert, z.ablaufId).toEqual([{ palier: "erinnerung", nach_werktagen: 1 }]);
        expect(Object.isFrozen(z.entwurf.wert[0])).toBe(true);
      }
      const z = l.liste.find((x) => x.ablaufId === "baustelle_vorbereiten" && x.nr === 1);
      expect(eskalationZeile(z)).toContain("Entwurf (Werktage nach der Frist): Erinnerung 1 → Vertretung 2 → Leitung 4");
    } finally { schalterLeserSetzen(null); }
  });
});
