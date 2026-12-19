// ============================================================
//  A44 (19.12.2026) — la garde du RPC frère, côté client. Le serveur (zwilling_regler_garde : 490000 speichern / entscheiden /
//  lesen, 590000 reservieren, G7 vorpruefen, G3 messung) refuse un compte sans profil du bureau ou un Mitarbeiter (42501).
//   ① speicher.js : `buero` injecté — seul true appelle ; false / null / lecteur en panne → { grund: "kein_recht" } et AUCUN
//      appel (ni rpc, ni main de la Vernetzung) ; non fourni → comme avant (le serveur garde)
//   ② le lecteur réel (zwillingRegler/freigabe1216.js zwillingBuero) : MA → false, profil absent → null, bureau → true
//   ③ l'écran A2 : pas monté sans compte du bureau ; monté avec un lecteur qui dit non (onglet resté ouvert après un
//      changement de session) → aucun appel, « Nur für das Büro. »
//   ④ A44-E : l'écran du Lot E (V2Ausfuehrung.jsx) sous fix:v2_dossier_garde_1219 — AUS : les appels d'avant, mêmes
//      arguments ; AN : Mitarbeiter → aucun appel, Büro → l'appel
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { _freigabeLeserSetzen, zwillingBuero } from "../../../../zwillingRegler/freigabe1216.js";
import { SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER, MESSUNG_SCHALTER, ohneRecht,
  dossierSpeichern, entscheiden, verwerfen, dossierLesen, letzterDossierFuer, messungErfassen, messungenLesen, vorpruefen } from "../../../dossier/speicher.js";
import { ANLEGEN_SCHALTER } from "../schalter.js";
import { EntscheidungAnlegen, entscheidungDazu } from "../EntscheidungAnlegen.jsx";
import { V2Ausfuehrung } from "../../ausfuehrung/V2Ausfuehrung.jsx";
import { AUSFUEHRUNG_SCHALTER } from "../../ausfuehrung/schalter.js";
import { GARDE_SCHALTER, dossierGardeAn } from "../../../dossier/speicher.js";
import { grundText } from "../modell.js";

const ALLE = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER, MESSUNG_SCHALTER];
const karte = (k) => ALLE.includes(k);
const ID = "ent-0123456789abcdef";
const GESPEICHERT = { id: ID, objekt: "Baustelle A", phase: "gespeichert", optionen: [{ id: "var-a", name: "Erinnern", geste: "e.erinnern" }], diagnose: { versionen: { Wochenplan: "v1" } } };
const DOSSIER = { id: ID, mandat: { objekt: "Baustelle A", verantwortlich: "Büro" }, ausgang: { versionen: {}, quellen: {} }, varianten: [{ id: "var-a", name: "Erinnern" }] };
afterEach(() => { abbauen(); _freigabeLeserSetzen(null); });

/** Les huit appels de speicher.js, chacun avec ses services ; `buero` posé par le banc. */
const AUFRUFE = (rpc, handeln, buero) => ({
  dossierSpeichern: () => dossierSpeichern(DOSSIER, { gesten: { "var-a": { geste: "e.erinnern" } }, rpc, karte, buero }),
  entscheiden: () => entscheiden(GESPEICHERT, "var-a", { handeln, rpc, karte, buero, relesen: async () => ({ Wochenplan: "v1" }), nein: vi.fn() }),
  verwerfen: () => verwerfen(GESPEICHERT, "", { rpc, karte, buero }),
  dossierLesen: () => dossierLesen(null, { rpc, karte, buero }),
  letzterDossierFuer: () => letzterDossierFuer("Baustelle A", { rpc, karte, buero }),
  messungErfassen: () => messungErfassen({ ...GESPEICHERT, phase: "entschieden" }, { ergebnis: "1", population: "B", referenzzeit: "KW 51", quelle: "Q" }, { rpc, karte, buero }),
  messungenLesen: () => messungenLesen([ID], { rpc, karte, buero }),
  vorpruefen: () => vorpruefen(GESPEICHERT, { relesen: async () => ({ Wochenplan: "v1" }), rpc, karte, buero }),
});

describe("A44 · ① speicher.js : rien n'est appelé sans le droit", () => {
  for (const [wie, buero] of [["false (MA)", false], ["null (profil absent ou inconnu)", null], ["lecteur → false", () => false], ["lecteur → null", () => null], ["lecteur en panne", () => { throw new Error("x"); }]]) {
    it(`buero ${wie} : les huit appels rendent « kein_recht », aucun rpc, aucun ordre`, async () => {
      const rpc = vi.fn(async () => ({})); const handeln = vi.fn(async () => ({ lief: true, effekt: "nichts" }));
      for (const [name, f] of Object.entries(AUFRUFE(rpc, handeln, buero))) expect(await f(), name).toEqual({ lief: false, grund: "kein_recht" });
      expect(rpc).not.toHaveBeenCalled(); expect(handeln).not.toHaveBeenCalled();
    });
  }
  it("buero true (lecteur ou valeur) : chacun appelle le serveur", async () => {
    for (const buero of [true, () => true]) {
      const rpc = vi.fn(async () => ({ fehler: true, code: "42501" })); const handeln = vi.fn(async () => ({ lief: true, effekt: "nichts" }));
      for (const [name, f] of Object.entries(AUFRUFE(rpc, handeln, buero))) { rpc.mockClear(); await f(); expect(rpc.mock.calls.length, name).toBeGreaterThan(0); }
    }
  });
  it("non fourni : comme avant (le serveur garde) ; la clé AUS passe toujours avant", async () => {
    expect(ohneRecht(undefined)).toBe(false);
    const rpc = vi.fn(async () => []);
    expect((await dossierLesen(null, { rpc, karte })).lief).toBe(true);
    expect(await dossierLesen(null, { rpc, karte: () => false, buero: false })).toEqual({ lief: false, grund: "aus" });
  });
  it("le texte : « Nur für das Büro. »", () => { expect(grundText({ grund: "kein_recht" })).toBe("Nur für das Büro."); });
});

describe("A44 · ② le lecteur réel du compte (freigabe1216.js zwillingBuero)", () => {
  it("MA → false ; profil absent → null ; profil du bureau (drole ou droles) → true ; profil inconnu → false", () => {
    const fall = (a) => { _freigabeLeserSetzen(() => a); return zwillingBuero(); };
    expect(fall({ drole: "mitarbeiter", droles: ["chefin"] })).toBe(false);
    expect(fall(null)).toBe(null);
    expect(fall({ drole: "chefin" })).toBe(true);
    expect(fall({ drole: "x", droles: ["einsatzleiter"] })).toBe(true);
    expect(fall({ drole: "sakra" })).toBe(false);
    for (const a of [{ drole: "mitarbeiter" }, null, { drole: "sakra" }]) { _freigabeLeserSetzen(() => a); expect(ohneRecht(zwillingBuero)).toBe(true); }
    _freigabeLeserSetzen(() => ({ drole: "chefin" })); expect(ohneRecht(zwillingBuero)).toBe(false);
  });
});

describe("A44 · ③ l'écran A2", () => {
  it("entscheidungDazu : droit « ansicht.entscheidungen » ET compte du bureau ; MA, absent, inconnu → null", () => {
    const recht = () => true;
    for (const buero of [() => false, () => null, () => { throw new Error("x"); }]) expect(entscheidungDazu(karte, recht, buero)).toBe(null);
    expect(entscheidungDazu(karte, recht, () => true).type).toBe(EntscheidungAnlegen);
    _freigabeLeserSetzen(() => ({ drole: "mitarbeiter" })); expect(entscheidungDazu(karte, recht)).toBe(null);   // le lecteur réel par défaut
    _freigabeLeserSetzen(() => ({ drole: "chefin" })); expect(entscheidungDazu(karte, recht).type).toBe(EntscheidungAnlegen);
  });
  it("monté avec un lecteur qui dit non : aucun appel, ni lecture, ni ordre ; « Speichern » dit « Nur für das Büro. »", async () => {
    const rpc = vi.fn(async () => []); const handeln = vi.fn(); const lesung = vi.fn(async () => null);
    const dienste = { rpc, handeln, nein: vi.fn(), lesung, gesten: () => [], jetzt: () => Date.UTC(2026, 11, 19, 9, 30), buero: () => false };
    const el = createElement(EntscheidungAnlegen, { dienste, karte });
    zeichnen(el); await ruhe(); await ruhe(); let r = zeichnen(el);
    r.finde((x) => x.tag === "input" && x.props["data-feld"] === "objekt")[0].props.onChange({ target: { value: "Baustelle A" } }); r = zeichnen(el);
    r.finde((x) => x.tag === "input" && x.props["data-feld"] === "option-0")[0].props.onChange({ target: { value: "Abwarten" } }); r = zeichnen(el);
    await r.finde((x) => x.tag === "button" && x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Nur für das Büro.");
    expect(rpc).not.toHaveBeenCalled(); expect(handeln).not.toHaveBeenCalled();
  });
});

describe("A44-E · ④ l'écran du Lot E sous fix:v2_dossier_garde_1219", () => {
  const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER, MESSUNG_SCHALTER];
  const lauf = async (an, akteur) => {
    _freigabeLeserSetzen(() => akteur);
    const rpc = vi.fn(async (n) => (n === "zwilling_entscheidungen_lesen" ? [] : {}));
    const k = (x) => [...BASIS, ...(an ? [GARDE_SCHALTER] : [])].includes(x);
    const el = createElement(V2Ausfuehrung, { dienste: { rpc, gesteVon: () => null }, karte: k, adresse: "" });
    zeichnen(el); await ruhe(); await ruhe(); const r = zeichnen(el); abbauen();
    return { rpc, text: r.allesText() };
  };
  it("la clé : AUS par défaut, et seulement avec le dossier stocké", () => {
    expect(GARDE_SCHALTER).toBe("fix:v2_dossier_garde_1219");
    expect(dossierGardeAn(() => false)).toBe(false);
    expect(dossierGardeAn((x) => x === GARDE_SCHALTER)).toBe(false);
    expect(dossierGardeAn((x) => [GARDE_SCHALTER, SPEICHER_SCHALTER].includes(x))).toBe(true);
    expect(dossierGardeAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("AUS : un Mitarbeiter ou un Büro — les appels d'avant, mêmes arguments", async () => {
    const ma = await lauf(false, { drole: "mitarbeiter" }); const buero = await lauf(false, { drole: "chefin" });
    expect(ma.rpc.mock.calls).toEqual([["zwilling_entscheidungen_lesen", { p_id: null }]]);
    expect(buero.rpc.mock.calls).toEqual(ma.rpc.mock.calls);
    expect(ma.text).toBe(buero.text);
  });
  it("AN : Mitarbeiter, profil absent → aucun appel ; Büro → l'appel", async () => {
    for (const a of [{ drole: "mitarbeiter" }, null, { drole: "sakra" }]) {
      const r = await lauf(true, a);
      expect(r.rpc).not.toHaveBeenCalled(); expect(r.text).toContain("Entscheidungen nicht gelesen");
    }
    const b = await lauf(true, { drole: "chefin" });
    expect(b.rpc.mock.calls).toEqual([["zwilling_entscheidungen_lesen", { p_id: null }]]);
  });
});
