// ============================================================
//  ZWILLING · « Funktion einstellen » (lot T7, M10-A8 04.12 ; clé zwilling:funktion_regler_1204, AUS) — LA CARTE.
//  Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
//   ① repliée : rien n'est lu, rien n'est calculé ; ouverte : UNE lecture (netz_funktion_last_lesen)
//   ② « Durchspielen » : 0 écriture (le verlauf lu UNE fois) ; « Übernehmen » : 1 appel (forme fermée, version lue, résumé) puis
//      relecture ; « Verwerfen » : 0 appel ; « Zurücksetzen » : 1 appel sur la version qui vaut
//   ③ illisible : « nicht gelesen », Durchspielen possible, Übernehmen non ; PT409 / 42501 : dits, rien de plus
//   ④ hypothèses de personnes (Hauptperson / Vertretung / Ausfall) : jamais envoyées au serveur
//   ⑤ la clé et le dépôt (client simulé : aucun appel réseau)
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import FunktionReglerKarte from "../components/FunktionReglerKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { FUNKTION_REGLER_SCHALTER, funktionReglerAn, funktionReglerHier, funktionLastRepository, _bancFunktionReglerClientSetzen } from "../zwillingFunktionRegler.js";
import { FREGLER_TEXT } from "../funktionRegler.js";

const HEUTE = "2026-12-07";
const F = [{ id: "einsatz", name: "Einsatzleitung" }, { id: "fuhrpark", name: "Fuhrpark" }, { id: "alt", name: "Alt", archiviert: true }];
const ZU = [{ id: "z1", profil_id: "PROFIL-GEHEIM-A", funktion_id: "einsatz", art: "haupt", gueltig_ab: "2026-01-01" },
  { id: "z2", profil_id: "PROFIL-GEHEIM-B", funktion_id: "einsatz", art: "vertretung", rang: 1, gueltig_ab: "2026-01-01" },
  { id: "z3", profil_id: "PROFIL-GEHEIM-C", funktion_id: "fuhrpark", art: "haupt", gueltig_ab: "2026-01-01" }];
const M = [{ id: "unfall", name: "Unfall melden", schritte: [{ nr: 1, titel: "Aufnehmen", funktion_id: "einsatz", frist_werktage: 1 }, { nr: 2, titel: "Fahrzeug prüfen", funktion_id: "fuhrpark", frist_werktage: 2 }] }];
const dossier = (i) => ({ kette: { id: `k${i}`, kontext: { folge: { modell: { id: "unfall", name: "Unfall melden" } } } },
  lage: [{ nr: 1, funktion_id: "einsatz", titel: "Aufnehmen", frist_werktage: 1, stand: "offen" }, { nr: 2, funktion_id: "fuhrpark", titel: "Fahrzeug prüfen", frist_werktage: 2, stand: "wartet" }] });
const LAUFEND = Array.from({ length: 4 }, (_, i) => dossier(i));
const LESEN = { max_wert: 50, last: [{ funktion: "fuhrpark", wert: 3, version: 2 }],
  liste: [{ version: 2, art: "anwenden", funktion: "fuhrpark", alt: 0, neu: 3, zurueck_auf: null, grund: "erste Probe", geaendert_am: "2026-12-04T10:00:00Z", von_ich: true, gilt: true },
    { version: 1, art: "anwenden", funktion: "einsatz", alt: 0, neu: 5, zurueck_auf: null, grund: "alt", von_ich: false, gilt: false }] };
const repo = (o = {}) => ({
  lesen: vi.fn(async () => (o.lesen === undefined ? LESEN : o.lesen)),
  anwenden: vi.fn(async () => o.anwenden || { version: 3, funktion: "einsatz", wert: 2 }),
  zurueck: vi.fn(async () => o.zurueck || { version: 4, funktion: "fuhrpark", wert: 0 }),
});
const rufe = (p) => p.lesen.mock.calls.length + p.anwenden.mock.calls.length + p.zurueck.mock.calls.length;
const schreiben = (p) => p.anwenden.mock.calls.length + p.zurueck.mock.calls.length;
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const geste = (r, g) => attr(r, "data-fregler-geste", g)[0];
const feld = (r, f) => attr(r, "data-fregler-feld", f)[0];
async function montiert(p, mehr = {}) {
  const steuerungRepo = { verlauf: vi.fn(async () => (mehr.verlauf === undefined ? { vorgaenge: [] } : mehr.verlauf)) };
  const el = createElement(FunktionReglerKarte, { modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: ZU, heute: HEUTE, steuerungRepo, repo: p, ...mehr.props });
  let r = zeichnen(el);
  return { el, steuerungRepo, get r() { return r; },
    neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); return r; },
    jetzt: () => { r = zeichnen(el); return r; } };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); _bancFunktionReglerClientSetzen(null); schalterLeserSetzen(null); });

describe("① repliée / ouverte", () => {
  it("repliée : titre, phrase, « Öffnen » — 0 lecture, 0 calcul ; ouverte : UNE lecture, le formulaire, la Lage, l'historique", async () => {
    const p = repo();
    const m = await montiert(p);
    let r = m.r;
    expect(attr(r, "data-cockpit", "funktion-regler").length).toBe(1);
    expect(r.allesText()).toContain(FREGLER_TEXT.titel);
    expect(attr(r, "data-fregler-form").length).toBe(0);
    expect(rufe(p)).toBe(0);
    expect(m.steuerungRepo.verlauf).not.toHaveBeenCalled();
    geste(r, "oeffnen").props.onClick();
    r = await m.neu();
    expect(p.lesen).toHaveBeenCalledTimes(1);
    expect(attr(r, "data-fregler-form").length).toBe(1);
    expect(feld(r, "funktion").kinder.filter((k) => k.tag === "option").map((k) => k.props.value)).toEqual(["einsatz", "fuhrpark"]);   // l'archivée n'est pas offerte
    expect(r.text(attr(r, "data-fregler-lage")[0])).toBe("Einsatzleitung: Offene Schritte heute: 4 · Höchstlast: keine Grenze");
    expect(attr(r, "data-fregler-version").length).toBe(2);
    expect(attr(r, "data-fregler-geste", "zurueck").length).toBe(1);   // seule la version qui vaut
    // fermer puis rouvrir : pas de seconde lecture
    geste(r, "oeffnen").props.onClick(); r = await m.neu();
    geste(r, "oeffnen").props.onClick(); await m.neu();
    expect(p.lesen).toHaveBeenCalledTimes(1);
    expect(schreiben(p)).toBe(0);
  });
});

describe("② Durchspielen, Übernehmen, Verwerfen, Zurücksetzen", () => {
  it("Durchspielen = 0 écriture (verlauf lu une fois) ; Übernehmen = 1 appel fermé puis relecture", async () => {
    const p = repo();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    feld(r, "last").props.onChange({ target: { value: "2" } }); r = m.jetzt();
    await geste(r, "rechnen").props.onClick(); r = await m.neu();
    expect(schreiben(p)).toBe(0);
    expect(m.steuerungRepo.verlauf).toHaveBeenCalledTimes(1);
    expect(attr(r, "data-fregler-ergebnis").length).toBe(1);
    expect(r.allesText()).toContain("2 beginnen wegen der Höchstlast später");
    expect(r.allesText()).toContain("Höchstlast von Einsatzleitung: keine Grenze → 2 pro Tag");
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);   // motif facultatif (24.12)
    // un 2e Durchspielen : le verlauf n'est pas relu
    await geste(r, "rechnen").props.onClick(); r = await m.neu();
    expect(m.steuerungRepo.verlauf).toHaveBeenCalledTimes(1);
    attr(r, "data-fregler-grund")[0].props.onChange({ target: { value: "Spitzen glätten" } }); r = m.jetzt();
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.anwenden.mock.calls[0][0];
    expect(arg.entwurf).toEqual({ art: "funktion_last", funktion: "einsatz", wert: 2 });
    expect(arg.stand).toBe(0);
    expect(arg.grund).toBe("Spitzen glätten");
    expect(arg.ergebnis).toMatchObject({ art: "funktion_last", funktion: "einsatz", wert: 2, alt: 0, von: HEUTE, stichtag: HEUTE, offen: 4, spaeter: 2 });
    expect(JSON.stringify(arg)).not.toMatch(/PROFIL-GEHEIM/);
    expect(p.lesen).toHaveBeenCalledTimes(2);   // relue après l'écriture
    expect(p.zurueck).not.toHaveBeenCalled();
    expect(attr(r, "data-fregler-meldung", "ok").length).toBe(1);
    expect(attr(r, "data-fregler-ergebnis").length).toBe(0);
  });
  it("Verwerfen = 0 appel ; Zurücksetzen = 1 appel sur la version qui vaut, puis relecture", async () => {
    const p = repo();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    feld(r, "last").props.onChange({ target: { value: "4" } }); r = m.jetzt();
    await geste(r, "rechnen").props.onClick(); r = await m.neu();
    const vor = rufe(p);
    geste(r, "verwerfen").props.onClick(); r = m.jetzt();
    expect(rufe(p)).toBe(vor);
    expect(attr(r, "data-fregler-ergebnis").length).toBe(0);
    expect(feld(r, "last").props.value).toBe("");
    await geste(r, "zurueck").props.onClick(); await m.neu();
    expect(p.zurueck).toHaveBeenCalledTimes(1);
    expect(p.zurueck.mock.calls[0][0]).toEqual({ version: 2, grund: "Zurückgesetzt (Version 2)" });
    expect(p.anwenden).not.toHaveBeenCalled();
    expect(p.lesen).toHaveBeenCalledTimes(2);
  });
  it("valeur inchangée : rien à reprendre, aucun bouton Übernehmen", async () => {
    const p = repo();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    await geste(r, "rechnen").props.onClick(); r = await m.neu();
    expect(attr(r, "data-fregler-ergebnis").length).toBe(1);
    expect(attr(r, "data-fregler-geste", "uebernehmen").length).toBe(0);
    expect(r.text(attr(r, "data-fregler-keine-uebernahme")[0])).toBe(FREGLER_TEXT.unveraendert);
  });
});

describe("③ illisible, PT409, 42501", () => {
  it("Höchstlast illisible : « nicht gelesen », Durchspielen tourne, Übernehmen impossible ; verlauf illisible : dit et relu au clic suivant", async () => {
    for (const lesen of [null, { fehler: "Die Höchstlast konnte nicht geladen werden.", code: "55000" }]) {
      zuruecksetzen();
      const p = repo({ lesen });
      const m = await montiert(p, { verlauf: { fehler: "x", code: "42501" } });
      geste(m.r, "oeffnen").props.onClick();
      let r = await m.neu();
      expect(attr(r, "data-fregler-nicht-gelesen", "last").length).toBe(1);
      feld(r, "last").props.onChange({ target: { value: "2" } }); r = m.jetzt();
      await geste(r, "rechnen").props.onClick(); r = await m.neu();
      expect(attr(r, "data-fregler-ergebnis").length).toBe(1);
      expect(attr(r, "data-fregler-geste", "uebernehmen").length).toBe(0);
      expect(r.allesText()).toContain("Übernehmen ist nicht möglich.");
      expect(r.text(attr(r, "data-fregler-nicht-gelesen", "ergebnis")[0])).toContain("vom Netz verfolgte Schritte");
      await geste(r, "rechnen").props.onClick(); await m.neu();
      expect(m.steuerungRepo.verlauf).toHaveBeenCalledTimes(2);   // non lu : relu au clic suivant
      expect(schreiben(p)).toBe(0);
      abbauen();
    }
  });
  it("PT409 : le résultat tombe, message ; 42501 : message, rien d'autre", async () => {
    for (const [code, text] of [["PT409", "Die Höchstlast wurde inzwischen geändert — bitte erneut durchspielen"], ["42501", "Keine Berechtigung"]]) {
      zuruecksetzen();
      const p = repo({ anwenden: { fehler: text, code } });
      const m = await montiert(p);
      geste(m.r, "oeffnen").props.onClick();
      let r = await m.neu();
      feld(r, "last").props.onChange({ target: { value: "2" } }); r = m.jetzt();
      await geste(r, "rechnen").props.onClick(); r = await m.neu();
      attr(r, "data-fregler-grund")[0].props.onChange({ target: { value: "Probe" } }); r = m.jetzt();
      await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
      expect(p.anwenden).toHaveBeenCalledTimes(1);
      expect(r.text(attr(r, "data-fregler-meldung", "fehler")[0])).toBe(text);
      expect(attr(r, "data-fregler-ergebnis").length, code).toBe(code === "PT409" ? 0 : 1);
      abbauen();
    }
  });
});

describe("④ les hypothèses de personnes ne partent jamais", () => {
  it("Vertretung « keine » + Ausfall : calculés, montrés en fonctions ; aucune donnée de personne ni hypothèse dans l'appel", async () => {
    const p = repo();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    expect(feld(r, "vertretung").kinder.filter((k) => k.tag === "option").map((k) => k.props.value)).toEqual(["wie", "keine", "von:fuhrpark"]);
    feld(r, "vertretung").props.onChange({ target: { value: "keine" } }); r = m.jetzt();
    feld(r, "ausfall").props.onChange({ target: { value: "ja" } }); r = m.jetzt();
    feld(r, "tage").props.onChange({ target: { value: "5" } }); r = m.jetzt();
    feld(r, "last").props.onChange({ target: { value: "3" } }); r = m.jetzt();
    await geste(r, "rechnen").props.onClick(); r = await m.neu();
    expect(r.allesText()).toContain("ohne Träger: keine Vertretung ist anwesend");
    expect(r.allesText()).not.toMatch(/PROFIL-GEHEIM/);
    attr(r, "data-fregler-grund")[0].props.onChange({ target: { value: "Probe" } }); r = m.jetzt();
    await geste(r, "uebernehmen").props.onClick(); await m.neu();
    const arg = p.anwenden.mock.calls[0][0];
    expect(Object.keys(arg.entwurf).sort()).toEqual(["art", "funktion", "wert"]);
    expect(arg.ergebnis).toMatchObject({ vertretung: "keine", ausfall_tage: 5 });
    expect(JSON.stringify(arg)).not.toMatch(/PROFIL-GEHEIM|profil|zuordnung/i);
  });
  it("entrée fausse : « Bitte die Angaben prüfen. », rien n'est appelé", async () => {
    const p = repo();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    feld(r, "last").props.onChange({ target: { value: "51" } }); r = m.jetzt();
    await geste(r, "rechnen").props.onClick(); r = await m.neu();
    expect(attr(r, "data-fregler-fehler").length).toBe(1);
    expect(schreiben(p)).toBe(0);
  });
});

describe("⑤ la clé et le dépôt", () => {
  it("seul « an » allume ; il faut aussi tagesbericht:netz, « Was wäre », la Steuerung et la Leitung", () => {
    const an = { wasWaere: true, steuerung: true };
    const NETZ = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      schalterLeserSetzen(() => ({ ...NETZ, ...(w === undefined ? {} : { [FUNKTION_REGLER_SCHALTER]: w }) }));
      expect(funktionReglerAn(), String(w)).toBe(false);
      expect(funktionReglerHier(an, "chefin"), String(w)).toBe(false);
    }
    schalterLeserSetzen(() => ({ ...NETZ, "tagesbericht:netz": "aus", [FUNKTION_REGLER_SCHALTER]: "an" }));
    expect(funktionReglerAn()).toBe(false);
    schalterLeserSetzen(() => ({ ...NETZ, [FUNKTION_REGLER_SCHALTER]: "an" }));
    expect(funktionReglerAn()).toBe(true);
    expect(funktionReglerHier(an, "chefin")).toBe(true);
    expect(funktionReglerHier(an, "ma")).toBe(false);   // hors Leitung
    expect(funktionReglerHier({ wasWaere: false, steuerung: true }, "chefin")).toBe(false);
    expect(funktionReglerHier({ wasWaere: true, steuerung: false }, "chefin")).toBe(false);
    expect(funktionReglerHier(null, "chefin")).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(funktionReglerAn()).toBe(false);
  });
  it("le dépôt : 3 RPC, arguments fermés ; 55000 « Simulation » distingué ; erreur réseau = fehler", async () => {
    const rufeL = [];
    _bancFunktionReglerClientSetzen({ rpc: async (n, a) => {
      rufeL.push([n, a]);
      if (n === "netz_funktion_last_anwenden" && !a.p_ergebnis) return { data: null, error: { code: "55000", message: "Ohne aktuelle Simulation keine Übernahme" } };
      if (n === "netz_funktion_last_zurueck") throw new Error("netz");
      return { data: { ok: true }, error: null };
    } });
    expect(await funktionLastRepository.lesen()).toEqual({ ok: true });
    const s = await funktionLastRepository.anwenden({ entwurf: { art: "funktion_last", funktion: "einsatz", wert: 2 }, grund: "Probe", stand: 0 });
    expect(s.simulation).toBe(true);
    expect(s.fehler).toBeTruthy();
    const z = await funktionLastRepository.zurueck({ version: 2, grund: "x" });
    expect(z.fehler).toBeTruthy();
    expect(rufeL.map((x) => x[0])).toEqual(["netz_funktion_last_lesen", "netz_funktion_last_anwenden", "netz_funktion_last_zurueck"]);
    expect(Object.keys(rufeL[1][1]).sort()).toEqual(["p_entwurf", "p_ergebnis", "p_grund", "p_stand"]);
    expect(rufeL[2][1]).toEqual({ p_version: 2, p_grund: "x" });
  });
});
