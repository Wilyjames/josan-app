// ============================================================
//  C2-ECHT-13-19 (I158c) · §14.3 (validation juste avant application, G7) · §19.1 (G6, jamais le lieu de vie d'une
//  personne) — l'écran « Entscheidung anlegen » (ansicht/entscheidung/EntscheidungAnlegen.jsx) sur VRAIES données.
//  Le LECTEUR est le vrai : ECHTE_DIENSTE.lesung → anschluss/appStand.js → anschluss/echt.js echtLesen (aucun mock) ; seul
//  l'état de l'app est simulé (anschluss/__tests__/_echtWelt.js, inventé, aucune personne réelle) et déposé par le vrai
//  relais appStandMelden ; le serveur (RPC) est simulé.
//   ① echte_daten « an » (chaîne) : dossier créé sur la lecture réelle (versions fp-…), puis la disponibilité change dans
//      l'app → « Quellen neu prüfen » dit la VRAIE source changée (« geändert: Verfügbarkeit ») ; choisir l'option → aucun
//      ordre (« neu_pruefen ») ;
//   ② source manquante (relais vide) : « Quellen nicht gelesen … », 0 [data-v2-kopie], aucun ordre ;
//   ③ contre-épreuve : lecture forcée sur une copie figée → le juge ROUGIT (la vraie source changée n'est pas dite) ;
//   ④ §19.1 : un lieu de vie dans les Stammdaten réelles ne sort JAMAIS (ni écran, ni RPC) ; une lecture qui le porterait
//      est refusée par G6 avant tout appel ; G6 AUS → la contre-épreuve le laisse passer (rouge du juge).
//  Rejoué en UTC et Europe/Berlin.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gestenAlle, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";
import { stufeHandeln, neinSagen } from "../../lib/vernetzung/ausfuehren.js";
import { SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, WOHNORT_SCHALTER, vorpruefen } from "../../modules/v2/dossier/speicher.js";
import { ANLEGEN_SCHALTER } from "../../modules/v2/ansicht/entscheidung/schalter.js";
import { EntscheidungAnlegen, ECHTE_DIENSTE } from "../../modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { ECHTE_DATEN, echtPruefen, kopieImBaum } from "./_echt.js";

const ALLE = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, WOHNORT_SCHALTER];
const karte = (an = ALLE) => (k) => an.includes(k);
const ECHT_GEAENDERT = "geändert: Verfügbarkeit";
const KOPIE = { stand: [{ quelle: "Wochenplan", stand: "gelesen", version: "v1" }, { quelle: "Verfügbarkeit", stand: "gelesen", version: "v1" }] };

/** serveur simulé (même forme que le banc A2) : ordres de la Vernetzung + dossiers R6. */
function server() {
  const auftraege = new Map(); const dossiers = new Map();
  const porten = {
    anlegen: async (a) => { const z = { id: `auftrag-${auftraege.size + 1}`, schluessel: a.p_schluessel, geste: a.p_geste, stufe: a.p_stufe, status: "wartet_ja" }; auftraege.set(z.id, z); return { ...z, neu: true }; },
    nein: async ({ p_id }) => { const a = auftraege.get(p_id); if (!a) return { fehler: true, code: "22023" }; a.status = "abgelehnt"; return { ...a }; },
  };
  const zeile = (d) => ({ ...d, optionen: d.optionen.map((o) => ({ ...o })) });
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_entscheidung_speichern") { if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, mandat: a.p_mandat, optionen: a.p_optionen, phase: "gespeichert" }); return zeile(dossiers.get(a.p_id)); }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].map(zeile);
    const d = dossiers.get(a.p_id);
    if (!d) return { fehler: true, code: "22023" };
    if (name === "zwilling_entscheidung_vorpruefen") {
      const v = d.diagnose.versionen || {};
      const geaendert = Object.keys(v).filter((q) => v[q] != null && a.p_relesen[q] != null && a.p_relesen[q] !== v[q]).map((quelle) => ({ quelle }));
      const nichtGelesen = Object.keys(v).filter((q) => v[q] != null && a.p_relesen[q] == null);
      return { gueltig: !geaendert.length && !nichtGelesen.length && Object.keys(v).length > 0, geaendert, nicht_gelesen: nichtGelesen, ohne_quellen: !Object.keys(v).length };
    }
    if (name === "zwilling_entscheidung_entscheiden") { Object.assign(d, { phase: "entschieden" }); return zeile(d); }
    return { fehler: true, code: "42883" };
  });
  return { auftraege, dossiers, porten, rpc };
}
let S;
/** Les VRAIS services de l'écran (lesung = lecteur réel), seuls le serveur et la main de la Vernetzung sont simulés. */
const dienste = (extra = {}) => ({ ...ECHTE_DIENSTE, rpc: S.rpc, gesten: () => gestenAlle(),
  handeln: (a) => stufeHandeln(a, { ablauf: { "D9.e.zeuge": 3 } }, S.porten), nein: (a, g) => neinSagen(a, g, S.porten),
  jetzt: () => Date.UTC(2026, 11, 16, 9, 30), buero: () => true, ...extra });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:30:00Z"));
  S = server(); _bancGestenLeeren(); _appStandLeeren(); _laufLeeren();
  schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an" }));
  gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}) });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
});
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); vi.useRealTimers(); });

async function bildschirm(d = dienste(), k = karte()) {
  const el = createElement(EntscheidungAnlegen, { dienste: d, karte: k });
  zeichnen(el); await ruhe(); await ruhe();
  const r = { el, z: zeichnen(el) };
  r.neu = () => { r.z = zeichnen(el); return r.z; };
  r.knopf = (pred) => r.z.finde((x) => x.tag === "button" && pred(x, r.z.text(x)));
  r.feld = (name) => r.z.finde((x) => x.tag === "input" && x.props["data-feld"] === name)[0];
  r.bild = () => ({ text: r.z.allesText(), kopie: kopieImBaum(r.z) });
  return r;
}
async function anlegen(r) {
  r.feld("objekt").props.onChange({ target: { value: "Baustelle Ost: SAKRA fehlt" } }); r.neu();
  r.feld("option-0").props.onChange({ target: { value: "Erinnern" } }); r.neu();
  r.z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === "e.erinnern")[0].props.onClick(); r.neu();
  r.feld("option-1").props.onChange({ target: { value: "Abwarten" } }); r.neu();
  await r.knopf((x) => x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
}
const pruefen = async (r) => { await r.knopf((x) => x.props["data-v2a"] === "pruefen")[0].props.onClick(); await ruhe(); await ruhe(); r.neu(); };
/** L'app change : une personne n'est plus disponible le 16.12 (nouvel objet `verf`, comme le relais réel). */
const verfAendern = () => { const s = echtStand(); s.verf = { ...s.verf, e04: { ...s.verf.e04, "2026-12-16": "nein" } }; appStandMelden(s); };

describe("§14.3 — echte_daten « an » : la pré-vérification relit le VRAI lecteur", () => {
  it("la clé est la chaîne « an » ; le relais réel accepte l'état ; le dossier porte les versions réelles (fp-…)", async () => {
    expect(appStandMelden(echtStand())).toBe(true);
    const r = await bildschirm(); await anlegen(r);
    const d = [...S.dossiers.values()][0];
    expect(d.diagnose.versionen.Wochenplan).toMatch(/^fp-[0-9a-f]+$/);
    expect(d.diagnose.versionen["Verfügbarkeit"]).toMatch(/^fp-[0-9a-f]+$/);
    expect(r.z.allesText()).toContain("Dossier gespeichert.");
  });
  it("rien n'a changé dans l'app → « Quellen unverändert. » ; la disponibilité change → l'écran dit la vraie source changée", async () => {
    appStandMelden(echtStand());
    const r = await bildschirm(); await anlegen(r);
    await pruefen(r);
    expect(r.z.allesText()).toContain("Quellen unverändert.");
    verfAendern();
    await pruefen(r);
    expect(echtPruefen(r.bild(), { zeigt: [`Seit der Diagnose ${ECHT_GEAENDERT}. Neue Freigabe nötig.`] })).toEqual([]);
  });
  it("choisir l'option après le changement réel → refus « neu_pruefen », AUCUN ordre posé", async () => {
    appStandMelden(echtStand());
    const r = await bildschirm(); await anlegen(r);
    verfAendern();
    await r.knopf((x) => x.props["data-v2a"] === "waehlen")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
    expect(r.z.allesText()).toContain(ECHT_GEAENDERT);
    expect(S.auftraege.size).toBe(0);
    expect(S.rpc.mock.calls.map((c) => c[0])).not.toContain("zwilling_entscheidung_entscheiden");
  });
});

describe("§14.3 — source manquante : « nicht gelesen », 0 [data-v2-kopie], aucun ordre", () => {
  it("relais vidé après la création : chaque source du dossier est dite « nicht gelesen », rien n'est inventé", async () => {
    appStandMelden(echtStand());
    const r = await bildschirm(); await anlegen(r);
    _appStandLeeren(); _laufLeeren();
    await pruefen(r);
    expect(echtPruefen(r.bild(), { leer: "Seit der Diagnose nicht gelesen: Wochenplan", nie: ["Quellen unverändert."] })).toEqual([]);
    expect(r.z.allesText()).toContain("Neue Freigabe nötig.");
    await r.knopf((x) => x.props["data-v2a"] === "waehlen")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
    expect(S.auftraege.size).toBe(0);
  });
  it("echte_daten absente : le relais refuse l'état (rien lu) → la pré-vérification dit « nicht gelesen »", async () => {
    schalterLeserSetzen(() => ({}));
    expect(appStandMelden(echtStand())).toBe(false);
    const v = await vorpruefen({ id: "d1" }, { relesen: async () => ECHTE_DIENSTE.lesung().then((l) => (l ? {} : null)), rpc: S.rpc, karte: karte(), buero: () => true });
    expect(v).toEqual({ lief: false, grund: "nicht_gelesen" });
  });
});

describe("contre-épreuve — lecture forcée sur une copie figée → le juge rougit", () => {
  it("lesung = copie (versions « v1 ») : le changement réel de l'app n'est PAS vu", async () => {
    appStandMelden(echtStand());
    const r = await bildschirm(dienste({ lesung: async () => KOPIE })); await anlegen(r);
    verfAendern();
    await pruefen(r);
    const f = echtPruefen(r.bild(), { zeigt: [ECHT_GEAENDERT] });
    expect(f).toEqual([`valeur réelle absente : « ${ECHT_GEAENDERT} »`]);
  });
});

describe("§19.1 — G6 : le lieu de vie d'une personne ne sort jamais, même lu dans les vraies Stammdaten", () => {
  const MIT_WOHNORT = () => { const s = echtStand(); s.sd = { mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, wohnort: "Leipzig", anschrift: "Hauptstraße 1, Leipzig" })) }; return s; };
  it("Stammdaten réelles avec lieu de vie : ni l'écran ni aucun appel serveur ne le portent", async () => {
    appStandMelden(MIT_WOHNORT());
    const r = await bildschirm(); await anlegen(r); await pruefen(r);
    expect(echtPruefen(r.bild(), { zeigt: ["Quellen unverändert."], nie: ["Leipzig", "Hauptstraße"] })).toEqual([]);
    expect(JSON.stringify(S.rpc.mock.calls)).not.toMatch(/Leipzig|Hauptstraße|wohnort|anschrift/i);
  });
  it("une lecture qui porterait le lieu de vie (clé G6 « an » dans la carte) : refusée AVANT tout appel serveur", async () => {
    schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", [WOHNORT_SCHALTER]: "an" }));
    const v = await vorpruefen({ id: "d1" }, { relesen: async () => ({ Wochenplan: "fp-1", Wohnort: "Leipzig" }), rpc: S.rpc, karte: karte(), buero: () => true });
    expect(v).toEqual({ lief: false, grund: "ungueltig", fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" });
    expect(S.rpc).not.toHaveBeenCalled();
  });
  it("contre-épreuve : G6 AUS → la même lecture part au serveur (le juge rougit)", async () => {
    await vorpruefen({ id: "d1" }, { relesen: async () => ({ Wochenplan: "fp-1", Wohnort: "Leipzig" }), rpc: S.rpc, karte: karte([ANLEGEN_SCHALTER, SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER]), buero: () => true });
    expect(JSON.stringify(S.rpc.mock.calls)).toMatch(/Leipzig/);
  });
});
