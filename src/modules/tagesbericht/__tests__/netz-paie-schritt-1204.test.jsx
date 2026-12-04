// ============================================================
//  NETZ · lot T14 (M10, 04.12) — le client sous la clé netz:stufe3_vorschlag_1204. Mini-rendu (effets joués), DONNÉES INVENTÉES.
//   ① « Das Netz lernt » et « Entlastung » : clé AUS → AUCUN appel à netz_paie_schritt_klassen (les mêmes lectures qu'hier) ;
//      clé AN → UNE lecture ; la classe du serveur juge (une étape Lohn reste marquée, l'étape non-Lohn d'un Ablauf mixte ne l'est
//      plus) ; réponse { aus } / erreur → le calcul d'hier
//   ② la carte « Alles auf Stufe 3 » : ouverte → UNE lecture (netz_stufe3_vorschlag) ; Übernehmen exige la simulation ;
//      « Simulieren » annonce p_werte {} et les lignes de la proposition ; Übernehmen envoie motif, version, simulation ;
//      Zurücksetzen ; refus du serveur (42501, 55000, PT409) → le texte, rien gardé
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import EntlastungKarte from "../components/EntlastungKarte.jsx";
import NetzStufe3Teil from "../components/NetzStufe3Teil.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { _bancClientSetzen } from "../repository.js";
import { _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { STUFE3_SCHALTER, STUFE3_TEXT, _bancStufe3ClientSetzen } from "../netzStufe3.js";
import { LERNEN_SCHALTER } from "../zwillingLernen.js";
import { QV2_SCHALTER } from "../zwillingQv2.js";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { LM, LF, LMESS } from "./_zwilling-lernen-daten.js";

function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = typeof antworten[name] === "function" ? antworten[name](args) : antworten[name];
    if (a && a.error) return { data: null, error: a.error };
    return { data: a === undefined ? {} : a, error: null }; } };
}
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true, messung: true };
const AUS = [undefined, "aus", "AN", "true", ""];
const karte = (w, extra = {}) => ({ ...KARTE_NETZ, [LERNEN_SCHALTER]: "an", [QV2_SCHALTER]: "an", ...extra, ...(w === undefined ? {} : { [STUFE3_SCHALTER]: w }) });
// la classe du serveur : Monatsabschluss · 1 et Auslagen · 3 (Lohn / Geld par le catalogue d'hier) → Auslagen · 3 « frei » au serveur
const KLASSEN = { an: true, alles: true, geld_stufe1: true, schritte: [
  { ablauf_id: "monatsabschluss_lohn", nr: 1, klasse: "paie", deckel: 1, ganz: true },
  { ablauf_id: "auslagen", nr: 3, klasse: "frei", deckel: 3, ganz: false }] };
const namen = (c) => c.rufe.map(([n]) => n);
beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); _bancNetzClientSetzen(null); _bancClientSetzen(null); _bancStufe3ClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

const cockpit = async (k, antworten = {}) => {
  schalterLeserSetzen(() => k);
  const c = client({ ...LESEN, netz_messung: LMESS, ...antworten }); _bancNetzClientSetzen(c); _bancClientSetzen(c); _bancStufe3ClientSetzen(c);
  const el = createElement(NetzCockpit, { modelle: LM, funktionen: LF, laufend: [], an: AN, ich: { drole: "chefin" }, jetzt: JETZT });
  zeichnen(el); await ruhe(); await ruhe(); zeichnen(el); await ruhe();
  return { c, r: zeichnen(el) };
};
const marken = (r) => r.finde((k) => k.props && k.props["data-lern-schutz"] !== undefined).length;

describe("① « Das Netz lernt » et « Entlastung » sous la clé", () => {
  it("AUS (absente, « aus », « AN », « true », « ») : aucun appel à netz_paie_schritt_klassen ; les marques Lohn/Geld d'hier (2)", async () => {
    let basis;
    for (const w of AUS) {
      zuruecksetzen();
      const { c, r } = await cockpit(karte(w), { netz_paie_schritt_klassen: KLASSEN });
      expect(namen(c), String(w)).not.toContain("netz_paie_schritt_klassen");
      expect(marken(r), String(w)).toBe(2);
      basis ??= namen(c).sort();
      expect(namen(c).sort()).toEqual(basis);
    }
  });
  it("AN : UNE lecture ; la classe du serveur juge (Auslagen · 3 « frei » au serveur : plus marqué ; Monatsabschluss · 1 Lohn : marqué)", async () => {
    const { c, r } = await cockpit(karte("an"), { netz_paie_schritt_klassen: KLASSEN });
    expect(namen(c).filter((n) => n === "netz_paie_schritt_klassen")).toHaveLength(1);
    expect(marken(r)).toBe(1);
  });
  it("AN, réponse { aus } ou erreur : le calcul d'hier", async () => {
    for (const a of [{ aus: true }, { error: { code: "42501", message: "nein" } }, { error: { code: "55000", message: "aus" } }]) {
      zuruecksetzen();
      const { r } = await cockpit(karte("an"), { netz_paie_schritt_klassen: a });
      expect(marken(r), JSON.stringify(a)).toBe(2);
    }
  });
  it("Entlastung : « Durchspielen » sous AUS → aucune lecture de classe ; sous AN → une", async () => {
    const knopf = (r) => r.finde((k) => k.tag === "button" && k.props["data-entlastung-geste"] === "rechnen")[0];
    for (const [w, n] of [...AUS.map((x) => [x, 0]), ["an", 1]]) {
      zuruecksetzen();
      schalterLeserSetzen(() => karte(w));
      const c = client({ netz_messung: LMESS, netz_paie_schritt_klassen: KLASSEN }); _bancNetzClientSetzen(c); _bancStufe3ClientSetzen(c);
      const el = createElement(EntlastungKarte, { modelle: LM, funktionen: LF, laufend: [], messung: LMESS });
      const r = zeichnen(el);
      await knopf(r).props.onClick(); zeichnen(el);
      expect(namen(c).filter((x) => x === "netz_paie_schritt_klassen"), String(w)).toHaveLength(n);
    }
  });
});

describe("② la carte « Alles auf Stufe 3 außer Lohn und Geld »", () => {
  const P = { an: true, version: 7, stufe_max: 3, stufen_an: true,
    zeilen: [{ art: "schritt", element: "fahrzeugwechsel#1", aktion: "alle", stufe: 3 }, { art: "schritt", element: "fahrzeugwechsel#2", aktion: "alle", stufe: 1 }],
    anzahl: { schritte: 3, auf_3: 1, steigen: 1, schon_3: 0, sinken: 1, auf_1: 1, bleiben: 2, lohn: 1, geld: 0, unterschrift: 1, irreversibel: 0, extra: 0,
      neu: 0, schutz: 0, aus: 0, ablaeufe: 2, ablaeufe_ganz_3: 0, ablaeufe_teil_3: 1, ablaeufe_ohne_3: 1 },
    bleiben: [{ ablauf_id: "monatsabschluss_lohn", nr: 1, grund: "lohn" }, { ablauf_id: "fahrzeugwechsel", nr: 2, grund: "unterschrift" }], steigen: [], aktiv: null, versionen: [] };
  const VERLAUF = { stichtag: "2026-12-03", tage: 28, stand: "s1", einstellungen: { version: 7, werte: {} }, stufen: [], ablaeufe: [], vorschlaege: [], aktionen: [],
    vorgaenge: [], dossiers: [], feiertage: [], gf_anzahl: 1, funktionen: [], schutz: {} };
  const aufbauen = (antworten, props = {}) => {
    const c = client({ netz_stufe3_vorschlag: P, ...antworten });
    const melden = vi.fn(async () => ({ simulation_id: "11111111-1111-4111-8111-111111111111" }));
    _bancStufe3ClientSetzen(c);
    const el = createElement(NetzStufe3Teil, { verlauf: VERLAUF, modelle: LM, steuerungRepo: { simulationMelden: melden }, ...props });
    return { c, melden, el };
  };
  const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-stufe3-geste"] === g)[0];
  const feld = (r) => r.finde((k) => k.tag === "input" && k.props["data-stufe3-grund-feld"] !== undefined)[0];
  it("repliée : aucune lecture ; ouverte : UNE lecture (netz_stufe3_vorschlag)", async () => {
    const { c, el } = aufbauen({});
    let r = zeichnen(el); await ruhe();
    expect(c.rufe).toEqual([]);
    geste(r, "oeffnen").props.onClick(); zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(namen(c)).toEqual(["netz_stufe3_vorschlag"]);
    expect(r.allesText()).toContain("1 von 3 Schritten laufen auf Stufe 3");
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);
  });
  it("Simulieren : p_werte {}, les lignes de la proposition, la version, le stand ; puis Übernehmen : motif, version, simulation", async () => {
    const { c, melden, el } = aufbauen({ netz_stufe3_uebernehmen: { version: 8 } }, { startOffen: true });
    zeichnen(el); await ruhe(); let r = zeichnen(el);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(melden).toHaveBeenCalledTimes(1);
    const a = melden.mock.calls[0][0];
    expect(a.werte).toEqual({});
    expect(a.stufen).toEqual(P.zeilen);
    expect(a.version).toBe(7);
    expect(a.ergebnis.verlauf_stand).toBe("s1");
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);   // motif manquant
    feld(r).props.onChange({ target: { value: "Entscheidung 04.12" } }); r = zeichnen(el);
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);
    await geste(r, "uebernehmen").props.onClick(); r = zeichnen(el);
    expect(c.rufe.find(([n]) => n === "netz_stufe3_uebernehmen")[1]).toEqual({ p_grund: "Entscheidung 04.12", p_version: 7, p_simulation: "11111111-1111-4111-8111-111111111111" });
    expect(r.allesText()).toContain(`${STUFE3_TEXT.uebernommen} 8.`);
  });
  it("décision en vigueur : Zurücksetzen en un clic (motif automatique, version)", async () => {
    const aktiv = { ...P, aktiv: { version: 5, schritte: 1, deckel1: 1 }, anzahl: { ...P.anzahl, steigen: 0, sinken: 0 } };
    const { c, el } = aufbauen({ netz_stufe3_vorschlag: aktiv, netz_stufe3_zurueck: { version: 9 } }, { startOffen: true });
    zeichnen(el); await ruhe(); let r = zeichnen(el);
    expect(geste(r, "uebernehmen")).toBeUndefined();
    await geste(r, "zuruecksetzen").props.onClick(); r = zeichnen(el);
    const z = c.rufe.find(([n]) => n === "netz_stufe3_zurueck")[1];
    expect(z.p_version).toBe(7);
    expect(z.p_grund).toMatch(/Version 5/);
    expect(r.allesText()).toContain(`${STUFE3_TEXT.zurueck} 9.`);
  });
  it("refus du serveur : 42501 → « Nur die Geschäftsführung » ; { aus } → « ausgeschaltet » ; PT409 à l'Übernehmen → neu geladen", async () => {
    let x = aufbauen({ netz_stufe3_vorschlag: { error: { code: "42501", message: "nein" } } }, { startOffen: true });
    zeichnen(x.el); await ruhe(); expect(zeichnen(x.el).allesText()).toContain(STUFE3_TEXT.kein_recht);
    zuruecksetzen();
    x = aufbauen({ netz_stufe3_vorschlag: { aus: true } }, { startOffen: true });
    zeichnen(x.el); await ruhe(); expect(zeichnen(x.el).allesText()).toContain(STUFE3_TEXT.aus);
    zuruecksetzen();
    x = aufbauen({ netz_stufe3_uebernehmen: { error: { code: "PT409", message: "Version" } } }, { startOffen: true });
    zeichnen(x.el); await ruhe(); let r = zeichnen(x.el);
    await geste(r, "simulieren").props.onClick(); r = zeichnen(x.el);
    feld(r).props.onChange({ target: { value: "Grund" } }); r = zeichnen(x.el);
    await geste(r, "uebernehmen").props.onClick(); r = zeichnen(x.el);
    expect(r.allesText()).toContain(STUFE3_TEXT.konflikt);
    expect(namen(x.c).filter((n) => n === "netz_stufe3_vorschlag")).toHaveLength(2);
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);   // la simulation est retombée
  });
});
