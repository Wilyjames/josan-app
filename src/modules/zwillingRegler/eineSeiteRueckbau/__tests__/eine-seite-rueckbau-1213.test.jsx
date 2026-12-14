// ============================================================
//  Z1 · E8 (13.12.2026) — clé zwilling:eine_seite_rueckbau_1213 : les réglages du Netz passent au Regler (Übersicht,
//  « Erweitert ») et quittent le Cockpit. RIEN N'EST SUPPRIMÉ SANS ÉQUIVALENT :
//   ① la clé : AUS par défaut ; il faut la page unique ; le Cockpit ne cache que pour qui ouvre le Regler (menu)
//   ② les gardes : erweitertKarten = exactement les gardes d'hier (Leitung, clés de chaque carte)
//   ③ JUMEAUX : chaque geste qui écrit, joué dans la carte montée au Regler ET dans la carte montée comme au Cockpit
//      (mêmes props), part vers le MÊME client : même RPC, mêmes arguments, dans le même ordre, mêmes relectures
//   ④ identité : les cinq éléments du Regler sont les composants du Cockpit, avec les dépôts par défaut (aucun dépôt neuf)
//   ⑤ AUS : rien n'est rendu ; repliée : rien n'est lu ; pas Leitung : rien
//   ⑥ le Cockpit et l'Expertenansicht : chaque garde d'hier intacte, précédée de !eineSeiteRueckbauAn(...) ; la phrase de
//      renvoi seulement sous la clé ; aucun fichier de carte supprimé ; trois réglages au plus par profil sur la page
//  Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen, steuerungRepository } from "../../../tagesbericht/netzVorschlaege.js";
import { _bancKanalClientSetzen } from "../../../tagesbericht/zwillingSignalKanal.js";
import { _bancPauseFragtClientSetzen, PAUSE_FRAGT_TEXT as PT } from "../../../tagesbericht/pauseFragt.js";
import { _bancFunktionReglerClientSetzen } from "../../../tagesbericht/zwillingFunktionRegler.js";
import NetzSteuerung from "../../../tagesbericht/components/NetzSteuerung.jsx";
import NetzVerbindungen from "../../../tagesbericht/components/NetzVerbindungen.jsx";
import FunktionReglerKarte from "../../../tagesbericht/components/FunktionReglerKarte.jsx";
import SignalKanalKarte from "../../../tagesbericht/components/SignalKanalKarte.jsx";
import NetzPauseFragtKarte from "../../../tagesbericht/components/NetzPauseFragtKarte.jsx";
import { EINE_SEITE_RUECKBAU_SCHALTER, erweitertAn, eineSeiteRueckbauAn, erweitertKarten, ERWEITERT_TEXT } from "../schalter.js";
import NetzErweitert from "../Erweitert.jsx";
import { ReglerPanel } from "../../etape7/ReglerSeite.jsx";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";

const ALLE = ["tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "zwilling:steuerung_1201", "netz:cockpit_1202", "zwilling:was_waere_1203",
  "zwilling:funktion_regler_1204", "netz:signal_kanal_1204", "netz:pause_fragt_1204", "zwilling:regler_1213", "zwilling:regler_eine_seite_1213", EINE_SEITE_RUECKBAU_SCHALTER];
const KARTE = { an: new Set() };
const setzen = (liste) => {
  KARTE.an = new Set(liste);
  const m = Object.fromEntries([...KARTE.an].map((k) => [k, "an"]));
  _readFromFuerBank(m); schalterLeserSetzen(() => m);
};

// ---- le client unique, partagé par les quatre dépôts (comme le vrai supabase) ----
const LOG = [];
let ANTWORT = {};
const client = { rpc: async (name, args) => { LOG.push([name, args === undefined ? null : JSON.parse(JSON.stringify(args))]); const a = ANTWORT[name]; const d = typeof a === "function" ? a(args) : a; return { data: d === undefined ? null : d, error: null }; } };
const clientAn = (c) => { _bancNetzClientSetzen(c); _bancKanalClientSetzen(c); _bancPauseFragtClientSetzen(c); _bancFunktionReglerClientSetzen(c); };

// ---- données inventées ----
const MODELLE = [{ id: "unfall", name: "Unfall melden", version: 1, archiviert: false, schritte: [{ nr: 1, funktion_id: "einsatz", titel: "Aufnehmen", frist_werktage: 1 }, { nr: 2, funktion_id: "fuhrpark", titel: "Fahrzeug prüfen", frist_werktage: 2 }] }];
const FUNKTIONEN = [{ id: "einsatz", name: "Einsatzleitung" }, { id: "fuhrpark", name: "Fuhrpark" }];
const START = { modelle: MODELLE, funktionen: FUNKTIONEN, zuordnungen: [], laufend: [] };
const g = (id, aktion, signal, iso) => ({ id, aktion, signal, erledigt_am: iso, erstellt_am: iso, durch_motor: true, zustand: "ausgefuehrt", empfaenger_n: 1 });
const VERLAUF = { stichtag: "2026-12-04", von: "2026-11-06", aktionen: [g("a1", "starten", "glocke:krank", "2026-12-01T22:30:00Z"), g("a2", "erinnern", "frist:tuev", "2026-12-02T09:00:00Z")] };
const KANAL = { kanaele: [{ signal: "*", kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false, version: 3 }],
  liste: [{ version: 3, art: "anwenden", signal: "*", alt: { kanal: "glocke", ruhe: "keine" }, neu: { kanal: "glocke", ruhe: "keine" }, zurueck_auf: null, grund: "erste", von_ich: true, gilt: true }],
  digest: { stunde: 7, bereit: true, offen: 0 }, grenzen: { max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10 } };
const LAST = { max_wert: 50, last: [{ funktion: "fuhrpark", wert: 3, version: 2 }],
  liste: [{ version: 2, art: "anwenden", funktion: "fuhrpark", alt: 0, neu: 3, zurueck_auf: null, grund: "erste Probe", geaendert_am: "2026-12-04T10:00:00Z", von_ich: true, gilt: true }] };
const VERSIONEN = { version: 4, mit_momentaufnahme: true, liste: [
  { version: 4, art: "anwenden", grund: "neue Stufen", geaendert_am: "2026-12-03T10:00:00Z", von_ich: true, gilt: true, kannZurueck: false },
  { version: 3, art: "anwenden", grund: "vorher", geaendert_am: "2026-12-02T10:00:00Z", von_ich: true, gilt: false, kannZurueck: true }] };

// ---- les deux montages ----
const ICH = { name: "", drole: "chefin" };
const imRegler = () => createElement(NetzErweitert, { ich: ICH, startOffen: true, start: START });
const wieCockpit = { // les props de NetzVorschlaege.jsx:146-147 et NetzCockpit.jsx:495/503/514 (dépôts : les défauts, comme en prod)
  pause: () => createElement(NetzPauseFragtKarte, { onFertig: async () => {} }),
  verbindungen: () => createElement(NetzVerbindungen, { modelle: MODELLE, repo: undefined }),
  steuerung: () => createElement(NetzSteuerung, { modelle: MODELLE, funktionen: FUNKTIONEN, repo: undefined, startOffen: false, einstufungOffen: false, oeffnen: 0 }),
  funktion: () => createElement(FunktionReglerKarte, { modelle: MODELLE, funktionen: FUNKTIONEN, laufend: [], zuordnungen: [], heute: "2026-12-13", steuerungRepo: steuerungRepository }),
  kanal: () => createElement(SignalKanalKarte, {}),
};

/** Le sous-arbre d'une carte (sa racine trouvée par un attribut), aplati. */
function unter(r, pred) {
  const wurzel = r.finde(pred)[0];
  if (!wurzel) return null;
  const aus = [];
  const geh = (k) => { if (!k || !k.tag) return; aus.push(k); (k.kinder || []).forEach(geh); };
  geh(wurzel);
  return { alle: aus, finde: (f) => aus.filter(f), text: r.text };
}
/** Joue `skript` sur un montage, rend le journal des appels (lectures comprises). */
async function spielen(machEl, skript) {
  abbauen(); LOG.length = 0;
  const el = machEl();
  let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
  const neu = async () => { await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); return r; };
  await skript(() => r, neu);
  await neu();
  return LOG.map((x) => x);
}
const klick = (k, was) => { expect(k, was).toBeTruthy(); expect(k.props.disabled, `${was} : actif`).not.toBe(true); return k.props.onClick(); };
const tippe = (k, wert, was) => { expect(k, was).toBeTruthy(); k.props.onChange({ target: { value: wert, checked: wert } }); };

beforeEach(() => { setzen([]); clientAn(client); ANTWORT = {}; LOG.length = 0; globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => null, setItem() {} } }; });
afterEach(() => { abbauen(); clientAn(null); _readFromFuerBank({}); schalterLeserSetzen(null); delete globalThis.window; });

describe("① la clé", () => {
  it("AUS par défaut ; la page unique est requise ; le Cockpit ne cache que pour qui a l'entrée « Regler »", () => {
    expect(erweitertAn()).toBe(false);
    expect(eineSeiteRueckbauAn("chefin")).toBe(false);
    setzen([EINE_SEITE_RUECKBAU_SCHALTER, "zwilling:regler_1213"]);
    expect(erweitertAn()).toBe(false);                     // sans la page unique : rien
    setzen([EINE_SEITE_RUECKBAU_SCHALTER, "zwilling:regler_eine_seite_1213"]);
    expect(erweitertAn()).toBe(true);
    expect(eineSeiteRueckbauAn("chefin")).toBe(false);     // le Regler n'est pas ouvert : le Cockpit garde ses cartes
    setzen(ALLE);
    expect(eineSeiteRueckbauAn("chefin")).toBe(true);
    expect(eineSeiteRueckbauAn("master")).toBe(true);
    expect(eineSeiteRueckbauAn("einsatzleiter")).toBe(false);   // sans entrée « Regler » : rien ne disparaît pour lui
    expect(EINE_SEITE_RUECKBAU_SCHALTER).toBe("zwilling:eine_seite_rueckbau_1213");
  });
  it("la fiche docs/schalter existe et nomme la clé", () => {
    expect(fs.readFileSync("docs/schalter/zwilling-eine-seite-rueckbau-1213.md", "utf8")).toContain("zwilling:eine_seite_rueckbau_1213");
  });
});

describe("② les gardes d'hier", () => {
  it("tout allumé, Leitung : les cinq ; pas Leitung : aucune", () => {
    setzen(ALLE);
    expect(erweitertKarten("chefin")).toEqual({ steuerung: true, verbindungen: true, funktion: true, kanal: true, pause: true });
    expect(erweitertKarten("ma")).toEqual({ steuerung: false, verbindungen: false, funktion: false, kanal: false, pause: false });
  });
  it("chaque clé de carte éteinte retire SA carte, comme au Cockpit", () => {
    const ohne = (k) => { setzen(ALLE.filter((x) => x !== k)); return erweitertKarten("chefin"); };
    expect(ohne("tagesbericht:netz")).toEqual({ steuerung: false, verbindungen: false, funktion: false, kanal: false, pause: false });
    expect(ohne("zwilling:steuerung_1201")).toEqual({ steuerung: false, verbindungen: true, funktion: false, kanal: false, pause: false });
    expect(ohne("netz:cockpit_1202")).toEqual({ steuerung: true, verbindungen: true, funktion: false, kanal: false, pause: false });
    expect(ohne("zwilling:was_waere_1203")).toMatchObject({ funktion: false, kanal: true, pause: true });
    expect(ohne("zwilling:funktion_regler_1204")).toMatchObject({ funktion: false, kanal: true });
    expect(ohne("netz:signal_kanal_1204")).toMatchObject({ kanal: false, pause: true });
    expect(ohne("netz:pause_fragt_1204")).toMatchObject({ pause: false, kanal: true });
  });
});

describe("③ jumeaux : même RPC, mêmes arguments, même ordre", () => {
  beforeEach(() => setzen(ALLE));
  // les RPC de chaque carte (lectures comprises) : au Regler, les quatre autres cartes lisent aussi — on compare la famille de la carte
  const FAMILIE = { pause: /^netz_pause_fragt_/, verbindungen: /^tagesbericht_draht/, kanal: /^netz_(signal_kanal_|zwilling_verlauf|schritt_ende_lesen)/,
    funktion: /^netz_(funktion_last_|zwilling_verlauf|schritt_ende_lesen)/, steuerung: /^netz_(steuerung_|zwilling_verlauf|schritt_ende_lesen|schutz_|schritt_steuerung_)/ };
  const jumeaux = async (karte, skript) => {
    const nur = (log) => log.filter(([n]) => FAMILIE[karte].test(n));
    const a = nur(await spielen(imRegler, skript));
    const b = nur(await spielen(wieCockpit[karte], skript));
    expect(a.length, "des appels").toBeGreaterThan(0);
    return { a, b };
  };
  const nurSchreiben = (log, namen) => log.filter(([n]) => namen.includes(n));

  it("Pause : « Automatik pausieren » → netz_pause_fragt_setzen", async () => {
    let n = 0;
    ANTWORT = { netz_pause_fragt_status: () => (n++ % 2 ? { aktiv: true, seit: "2026-12-04T08:30:00Z" } : { aktiv: false, pausierbar: true }), netz_pause_fragt_setzen: { pausiert: true, schon: false, version: 8 } };
    const skript = async (r, neu) => {
      const k = unter(r(), (x) => x.props["data-cockpit"] === "pause_fragt");
      klick(k.finde((x) => x.tag === "button" && x.props["data-pause-fragt-geste"] === "pause")[0], "pause");
      const r2 = await neu();
      await klick(r2.finde((x) => x.tag === "button" && r2.text(x).includes(PT.frage_pause_ok))[0], "ok");
    };
    const nur = (log) => log.filter(([x]) => /^netz_pause_fragt_/.test(x));
    n = 0; const a = nur(await spielen(imRegler, skript));
    n = 0; const b = nur(await spielen(wieCockpit.pause, skript));
    expect(a).toEqual(b);
    expect(nurSchreiben(a, ["netz_pause_fragt_setzen"])).toEqual([["netz_pause_fragt_setzen", {}]]);
    expect(nurSchreiben(a, ["netz_pause_fragt_setzen", "netz_pause_fragt_status"])).toEqual(nurSchreiben(b, ["netz_pause_fragt_setzen", "netz_pause_fragt_status"]));
  });

  it("Pause : « Automatik fortsetzen » → netz_pause_fragt_fortsetzen", async () => {
    ANTWORT = { netz_pause_fragt_status: { aktiv: true, seit: "2026-12-04T08:30:00Z" }, netz_pause_fragt_fortsetzen: { fortgesetzt: true, identisch: true } };
    const { a, b } = await jumeaux("pause", async (r, neu) => {
      const k = unter(r(), (x) => x.props["data-cockpit"] === "pause_fragt");
      klick(k.finde((x) => x.tag === "button" && x.props["data-pause-fragt-geste"] === "weiter")[0], "weiter");
      const r2 = await neu();
      await klick(r2.finde((x) => x.tag === "button" && r2.text(x).includes(PT.frage_weiter_ok))[0], "ok");
    });
    expect(nurSchreiben(a, ["netz_pause_fragt_fortsetzen"])).toEqual([["netz_pause_fragt_fortsetzen", {}]]);
    expect(nurSchreiben(a, ["netz_pause_fragt_fortsetzen", "netz_pause_fragt_status"])).toEqual(nurSchreiben(b, ["netz_pause_fragt_fortsetzen", "netz_pause_fragt_status"]));
  });

  const verbindung = (geste, bestaetigen = false) => async (r, neu) => {
    const wurzel = (rr) => unter(rr, (x) => x.props["data-anker"] === "tagesbericht.netz.verbindungen");
    klick(wurzel(r()).finde((x) => x.tag === "button" && r().text(x) === "Verbindungen (Stufe)")[0], "kopf");
    let rr = await neu();
    const gruppe = wurzel(rr).finde((x) => x.props["data-verbindung-gruppe"] === "S")[0];
    klick((gruppe.kinder || []).flatMap((k) => [k, ...(k.kinder || [])]).find((x) => x.tag === "button"), "gruppe S");
    rr = await neu();
    const knopf = (r3, gg) => wurzel(r3).finde((x) => x.tag === "button" && x.props["data-verbindung-geste"] === gg)[0];
    await klick(knopf(rr, geste), geste);
    if (bestaetigen) { rr = await neu(); await klick(knopf(rr, "bestaetigen"), "bestaetigen"); }
  };
  const DRAHT = ["tagesbericht_draht_entscheiden"];
  it("Verbindungen : « Ja » (nach Bestätigung) → tagesbericht_draht_entscheiden(ja, 1)", async () => {
    ANTWORT = { tagesbericht_draehte_lesen: [], tagesbericht_draht_entscheiden: (a) => ({ draht_id: a.p_draht_id, entscheidung: a.p_entscheidung, stufe: a.p_stufe, version: 1 }) };
    const { a, b } = await jumeaux("verbindungen", verbindung("ja", true));
    const s = nurSchreiben(a, DRAHT);
    expect(s).toHaveLength(1);
    expect(s[0][1]).toMatchObject({ p_entscheidung: "ja", p_stufe: 1, p_version: null });
    expect(a).toEqual(b);
  });
  it("Verbindungen : « Nein » → tagesbericht_draht_entscheiden(nein, 0)", async () => {
    ANTWORT = { tagesbericht_draehte_lesen: [], tagesbericht_draht_entscheiden: (a) => ({ draht_id: a.p_draht_id, entscheidung: a.p_entscheidung, stufe: a.p_stufe, version: 1 }) };
    const { a, b } = await jumeaux("verbindungen", verbindung("nein"));
    expect(nurSchreiben(a, DRAHT)[0][1]).toMatchObject({ p_entscheidung: "nein", p_stufe: 0 });
    expect(a).toEqual(b);
  });
  it("Verbindungen : « Zurücknehmen » → tagesbericht_draht_entscheiden(offen, 0, version)", async () => {
    ANTWORT = { tagesbericht_draehte_lesen: [{ draht_id: "S08", entscheidung: "ja", stufe: 1, version: 2, geaendert_am: "2026-11-30T08:00:00Z" }],
      tagesbericht_draht_entscheiden: (a) => ({ draht_id: a.p_draht_id, entscheidung: a.p_entscheidung, stufe: a.p_stufe, version: 3 }) };
    const { a, b } = await jumeaux("verbindungen", verbindung("zuruecknehmen"));
    expect(nurSchreiben(a, DRAHT)).toEqual([["tagesbericht_draht_entscheiden", { p_draht_id: "S08", p_entscheidung: "offen", p_stufe: 0, p_version: 2 }]]);
    expect(a).toEqual(b);
  });

  it("Kanal und Ruhezeiten : « Zurücksetzen » → netz_signal_kanal_zurueck", async () => {
    ANTWORT = { netz_zwilling_verlauf: VERLAUF, netz_signal_kanal_lesen: KANAL, netz_signal_kanal_zurueck: { version: 4 } };
    const { a, b } = await jumeaux("kanal", async (r, neu) => {
      const w = (rr) => unter(rr, (x) => x.props["data-cockpit"] === "signal-kanal");
      klick(w(r()).finde((x) => x.tag === "button" && x.props["data-kanal-geste"] === "oeffnen")[0], "öffnen");
      const rr = await neu();
      await klick(w(rr).finde((x) => x.tag === "button" && x.props["data-kanal-geste"] === "zuruecksetzen")[0], "zurücksetzen");
    });
    expect(nurSchreiben(a, ["netz_signal_kanal_zurueck"])).toEqual([["netz_signal_kanal_zurueck", { p_version: 3, p_grund: "Zurückgesetzt (Version 3)" }]]);
    expect(a).toEqual(b);
  });

  it("Funktion einstellen : « Zurücksetzen » → netz_funktion_last_zurueck", async () => {
    ANTWORT = { netz_funktion_last_lesen: LAST, netz_zwilling_verlauf: VERLAUF, netz_funktion_last_zurueck: { version: 3 } };
    const { a, b } = await jumeaux("funktion", async (r, neu) => {
      const w = (rr) => unter(rr, (x) => x.props["data-cockpit"] === "funktion-regler");
      klick(w(r()).finde((x) => x.tag === "button" && x.props["data-fregler-geste"] === "oeffnen")[0], "öffnen");
      const rr = await neu();
      await klick(w(rr).finde((x) => x.tag === "button" && x.props["data-fregler-geste"] === "zurueck")[0], "zurück");
    });
    expect(nurSchreiben(a, ["netz_funktion_last_zurueck"])).toEqual([["netz_funktion_last_zurueck", { p_version: 2, p_grund: "Zurückgesetzt (Version 2)" }]]);
    expect(a).toEqual(b);
  });

  it("Steuerung des Netzes : « Zurücksetzen » (Grund Pflicht) → netz_steuerung_zurueck", async () => {
    ANTWORT = { netz_zwilling_verlauf: VERLAUF, netz_steuerung_versionen: VERSIONEN, netz_steuerung_zurueck: { version: 5 } };
    const { a, b } = await jumeaux("steuerung", async (r, neu) => {
      const w = (rr) => unter(rr, (x) => x.props["data-anker"] === "tagesbericht.netz.steuerung");
      klick(w(r()).finde((x) => x.tag === "button" && r().text(x) === "Steuerung des Netzes")[0], "öffnen");
      let rr = await neu();
      tippe(w(rr).finde((x) => x.props["data-steuerung-feld"] === "grund")[0], "Probe zurück", "grund");
      rr = await neu();
      await klick(w(rr).finde((x) => x.tag === "button" && x.props["data-steuerung-geste"] === "zuruecksetzen")[0], "zurücksetzen");
    });
    expect(nurSchreiben(a, ["netz_steuerung_zurueck"])).toEqual([["netz_steuerung_zurueck", { p_version: 3, p_grund: "Probe zurück" }]]);
    expect(a).toEqual(b);
  });
});

describe("④ identité : mêmes composants, dépôts par défaut", () => {
  it("le Regler monte les cinq composants du Cockpit, sans dépôt de remplacement", () => {
    setzen(ALLE);
    const q = fs.readFileSync("src/modules/zwillingRegler/eineSeiteRueckbau/Erweitert.jsx", "utf8");
    for (const [name, pfad] of [["NetzSteuerung", "NetzSteuerung"], ["NetzVerbindungen", "NetzVerbindungen"], ["FunktionReglerKarte", "FunktionReglerKarte"], ["SignalKanalKarte", "SignalKanalKarte"], ["NetzPauseFragtKarte", "NetzPauseFragtKarte"]])
      expect(q).toContain(`import ${name} from "../../tagesbericht/components/${pfad}.jsx";`);
    expect(q).not.toMatch(/\brepo=|verlaufRepo=|onFertig=/);           // aucun dépôt remplacé : les défauts de chaque carte, comme au Cockpit
    expect(q).toContain("steuerungRepo={steuerungRepository}");         // FunktionReglerKarte : le même dépôt que NetzCockpit (défaut steuerungRepository)
    expect(fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8")).toContain("steuerungRepo = steuerungRepository,");
    expect(q).not.toMatch(/supabase|\.rpc\(|migrations/);               // aucune porte neuve
  });
});

describe("⑤ AUS, repliée, pas Leitung", () => {
  it("AUS (la clé éteinte, le reste allumé) : le Regler ne monte pas la section", () => {
    setzen(ALLE.filter((k) => k !== EINE_SEITE_RUECKBAU_SCHALTER));
    const q = fs.readFileSync("src/modules/zwillingRegler/etape7/ReglerSeite.jsx", "utf8");
    expect(q).toContain('{ok && tab === "uebersicht" && erweitertAn() ? <NetzErweitert /> : null}');
    expect(erweitertAn()).toBe(false);
  });
  it("repliée : aucune lecture, aucune carte ; ouverte : les cartes, puis leurs propres lectures", async () => {
    setzen(ALLE);
    const quellen = { modelle: vi.fn(async () => MODELLE), stamm: vi.fn(async () => ({ funktionen: FUNKTIONEN, zuordnungen: [] })), laufend: vi.fn(async () => ({ ketten: [] })) };
    ANTWORT = { netz_pause_fragt_status: { aktiv: false, pausierbar: true } };
    const el = createElement(NetzErweitert, { ich: ICH, quellen });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.anker("zwilling.regler.erweitert")).toHaveLength(1);
    expect(r.allesText()).toContain(ERWEITERT_TEXT.titel);
    expect(quellen.modelle).not.toHaveBeenCalled();
    expect(LOG).toEqual([]);
    const knopf = r.finde((k) => k.props["data-geste"] === "erweitert-umschalten")[0];
    expect(knopf.props["aria-expanded"]).toBe(false);
    knopf.props.onClick();
    r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(quellen.modelle).toHaveBeenCalledTimes(1);
    expect(quellen.laufend).toHaveBeenCalledTimes(1);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(1);
    expect(r.anker("tagesbericht.netz.verbindungen")).toHaveLength(1);
    expect(r.finde((k) => k.props["data-cockpit"] === "funktion-regler").length).toBeGreaterThan(0);
    expect(r.finde((k) => k.props["data-cockpit"] === "signal-kanal").length).toBeGreaterThan(0);
    expect(r.finde((k) => k.props["data-cockpit"] === "pause_fragt").length).toBeGreaterThan(0);
  });
  it("lecture des Abläufe en échec : phrase allemande, « Erneut laden » relit ; Pause et Kanal restent", async () => {
    setzen(ALLE);
    let n = 0;
    const quellen = { modelle: vi.fn(async () => (n++ ? MODELLE : { fehler: "x", code: "XX000" })), stamm: vi.fn(async () => ({ funktionen: FUNKTIONEN })), laufend: vi.fn(async () => ({ ketten: [] })) };
    ANTWORT = { netz_pause_fragt_status: { aktiv: false, pausierbar: true } };
    const el = createElement(NetzErweitert, { ich: ICH, quellen, startOffen: true });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain(ERWEITERT_TEXT.fehler);
    expect(r.allesText()).not.toMatch(/XX000|fehler:/);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(0);
    expect(r.finde((k) => k.props["data-cockpit"] === "signal-kanal").length).toBeGreaterThan(0);
    r.finde((k) => k.props["data-geste"] === "erweitert-erneut")[0].props.onClick();
    r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(quellen.modelle).toHaveBeenCalledTimes(2);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(1);
  });
  it("pas Leitung : rien n'est rendu, rien n'est lu", async () => {
    setzen(ALLE);
    const quellen = { modelle: vi.fn(), stamm: vi.fn(), laufend: vi.fn() };
    const r = zeichnen(createElement(NetzErweitert, { ich: { drole: "ma" }, quellen, startOffen: true })); await ruhe();
    expect(r.alle).toHaveLength(0);
    expect(quellen.modelle).not.toHaveBeenCalled();
    expect(LOG).toEqual([]);
  });
});

describe("⑥ le Cockpit et l'Expertenansicht", () => {
  const C = fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8");
  const V = fs.readFileSync("src/modules/tagesbericht/components/NetzVorschlaege.jsx", "utf8");
  const E8 = "!eineSeiteRueckbauAn(ich && ich.drole) && ";
  it("chaque garde d'hier est intacte, précédée de la clé", () => {
    expect(C).toContain(`{${E8}!expertenZu && funktionReglerHier(an, ich && ich.drole) ? <FunktionReglerKarte modelle={modelle} funktionen={funktionen} laufend={laufendFehler ? null : laufend} zuordnungen={zuordnungen} heute={heute} steuerungRepo={steuerungRepo} /> : null}`);
    expect(C).toContain(`{${E8}!expertenZu && an.steuerung === true && rejeuReglageDarf(ich && ich.drole) && signalKanalAn() ? <SignalKanalKarte /> : null}`);
    expect(C).toContain(`{${E8}an.steuerung === true && pauseFragtAn() ? <NetzPauseFragtKarte onFertig={laden} /> : null}`);
    expect(V).toContain("{darfEntscheiden && !eineSeiteRueckbauAn(ich && ich.drole) ? <NetzVerbindungen modelle={modelle} repo={verbindungenRepo} /> : null}");
    expect(V).toContain("{darfEntscheiden && !eineSeiteRueckbauAn(ich && ich.drole) && netzSteuerungAn() ? <NetzSteuerung modelle={modelle} funktionen={funktionen} repo={steuerungRepo}");
  });
  it("les vues restent : Messung, Lernen, Was wäre, Entlastung, Ablauf und Kette sans la clé", () => {
    for (const k of ["<MessungKarte", "<LernKarte", "<WasWaereKarte", "<EntlastungKarte", "<KetteFusionKarte"]) {
      const z = C.split("\n").find((x) => x.includes(`? ${k}`) || x.includes(`(${k}`) || x.includes(` ${k} `));
      expect(z, k).toBeTruthy();
      expect(z, k).not.toContain("eineSeiteRueckbauAn");
    }
  });
  it("la phrase de renvoi : sous la clé seulement, en allemand", () => {
    expect(C).toContain("{an.steuerung === true && eineSeiteRueckbauAn(ich && ich.drole) ? <p className=\"tb-hinweis\"");
    expect(V).toContain("{darfEntscheiden && eineSeiteRueckbauAn(ich && ich.drole) ? <p className=\"tb-hinweis\" data-netz-erweitert=\"\">{tt(ERWEITERT_TEXT.hinweis)}</p> : null}");
    expect(ERWEITERT_TEXT.hinweis).toMatch(/Regler/);
  });
  it("aucun fichier de carte supprimé", () => {
    for (const f of ["NetzSteuerung", "NetzVerbindungen", "FunktionReglerKarte", "SignalKanalKarte", "NetzPauseFragtKarte", "LernKarte", "EntlastungKarte", "KetteFusionKarte"])
      expect(fs.existsSync(`src/modules/tagesbericht/components/${f}.jsx`), f).toBe(true);
  });
  it("trois réglages au plus par profil sur la page : Träger, Vertretung, Soll (Stufen = un renvoi) ; le reste dans « Erweitert »", () => {
    const q = fs.readFileSync("src/modules/zwillingRegler/eineSeite/EineSeite.jsx", "utf8");
    const speichern = [...q.matchAll(/data-geste="(es-[a-z-]+-speichern)"/g)].map((m) => m[1]);
    expect([...new Set(speichern)].sort()).toEqual(["es-soll-speichern", "es-traeger-speichern", "es-vertretung-speichern"]);
    expect(fs.readFileSync("src/modules/zwillingRegler/eineSeiteRueckbau/Erweitert.jsx", "utf8")).not.toMatch(/profil/i);   // « Erweitert » : réglages du Netz, aucun par profil
  });
});

describe("⑦ le vrai panneau du Regler (Übersicht)", () => {
  const D = { darf_regeln: true, matrix: [{ profil: "chefin", konten: 1, abwesend: false, vertretung: null, fristen: 0, zeilen: 2, stufen: { 1: 2 } }], ziele: [], fristen: [], szenarien: [], verlauf: [] };
  const P = { lesen: async () => D, sollSetzen: async () => ({}) };
  const panel = () => createElement(ReglerPanel, { porten: P, start: D, tabStart: "uebersicht", seite: true });
  afterEach(() => setVerlaufAkteur(null));
  it("sans acteur Leitung (hors session) : la section ne se montre pas", async () => {
    setzen(ALLE); setVerlaufAkteur(null);
    const r = zeichnen(panel()); await ruhe();
    expect(r.anker("zwilling.regler.eine-seite")).toHaveLength(1);
    expect(r.anker("zwilling.regler.erweitert")).toHaveLength(0);
  });
  it("clé AN, acteur chefin : « Erweitert » sous la page unique, repliée ; clé AUS : l'Übersicht d'hier, sans elle", async () => {
    setzen(ALLE); setVerlaufAkteur({ name: "Probe", drole: "chefin" });
    let r = zeichnen(panel()); await ruhe(); r = zeichnen(panel());
    expect(r.anker("zwilling.regler.eine-seite")).toHaveLength(1);
    expect(r.anker("zwilling.regler.erweitert")).toHaveLength(1);
    const i = r.alle.findIndex((k) => k.props["data-anker"] === "zwilling.regler.eine-seite");
    const j = r.alle.findIndex((k) => k.props["data-anker"] === "zwilling.regler.erweitert");
    expect(j).toBeGreaterThan(i);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(0);   // repliée
    abbauen();
    setzen(ALLE.filter((k) => k !== EINE_SEITE_RUECKBAU_SCHALTER));
    r = zeichnen(panel()); await ruhe(); r = zeichnen(panel());
    expect(r.anker("zwilling.regler.eine-seite")).toHaveLength(1);
    expect(r.anker("zwilling.regler.erweitert")).toHaveLength(0);
    expect(r.allesText()).not.toContain(ERWEITERT_TEXT.titel);
  });
});

// ---- ⑧ demande de Z1 (21:26Z) : MÊMES DROITS, profil par profil ----
import { istProfil, istAdmin, DROLE_LABEL } from "../../../../lib/roles.js";
import { setRechteZeilen, ROLLE_ZU_DROLE } from "../../../../lib/rechteSpeicher.js";
import { tagesberichtNetzAn, netzSteuerungAn, netzCockpitAn, wasWaereAn, wasWaereDarf } from "../../../tagesbericht/schalter.js";
import { funktionReglerHier } from "../../../tagesbericht/zwillingFunktionRegler.js";
import { rejeuReglageDarf } from "../../../tagesbericht/rejeuReglageDienst.js";
import { signalKanalAn } from "../../../tagesbericht/zwillingSignalKanal.js";
import { pauseFragtAn } from "../../../tagesbericht/pauseFragt.js";

describe("⑧ mêmes droits : qui voyait la carte au Cockpit la voit dans « Erweitert », qui ne la voyait pas ne la voit pas", () => {
  const PROFILE = [...Object.keys(DROLE_LABEL), "mitarbeiter", ""];
  /** Ce que le Cockpit montrait HIER (clé AUS), réécrit d'après les points de montage d'hier :
   *  la vue Team (tagesbericht.schalter.js:tagesberichtMenue : istProfil + istLeitung = istAdmin, App.jsx:4037),
   *  AblaufVerwaltung.jsx:346/353, NetzVorschlaege.jsx:146-147, NetzCockpit.jsx:495/503/514. */
  const hier = (d) => {
    const leitung = istProfil(d) && istAdmin(d) === true;
    const netz = tagesberichtNetzAn(); const cockpit = netzCockpitAn();
    const steuerung = netz && netzSteuerungAn();
    const an = { steuerung, ...(netz && leitung && wasWaereAn() && wasWaereDarf(d) ? { wasWaere: true } : {}) };
    return {
      steuerung: leitung && steuerung,
      verbindungen: leitung && netz,
      funktion: leitung && cockpit && funktionReglerHier(an, d) === true,
      kanal: leitung && cockpit && steuerung && rejeuReglageDarf(d) === true && signalKanalAn(),
      pause: leitung && cockpit && steuerung && pauseFragtAn(),
    };
  };
  /** Ce que montre RÉELLEMENT la section rendue pour ce profil. */
  const gerendert = async (d) => {
    abbauen();
    ANTWORT = { netz_pause_fragt_status: { aktiv: false, pausierbar: true } };
    const el = createElement(NetzErweitert, { ich: { drole: d }, startOffen: true, start: START });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const da = (p) => r.finde(p).length > 0;
    return {
      steuerung: da((k) => k.props["data-anker"] === "tagesbericht.netz.steuerung"),
      verbindungen: da((k) => k.props["data-anker"] === "tagesbericht.netz.verbindungen"),
      funktion: da((k) => k.props["data-cockpit"] === "funktion-regler"),
      kanal: da((k) => k.props["data-cockpit"] === "signal-kanal"),
      pause: da((k) => k.props["data-cockpit"] === "pause_fragt"),
    };
  };
  const pruefen = async (welt) => {
    let gesehen = 0;
    for (const d of PROFILE) {
      setzen(welt.filter((k) => k !== EINE_SEITE_RUECKBAU_SCHALTER));
      const vorher = hier(d);
      setzen(welt);
      const nachher = await gerendert(d);
      expect(nachher, `profil « ${d} »`).toEqual(vorher);
      gesehen += Object.values(vorher).filter(Boolean).length;
    }
    return gesehen;
  };
  afterEach(() => setRechteZeilen(null));

  it("droits par défaut, toutes les clés : chaque profil, chaque carte", async () => {
    expect(await pruefen(ALLE)).toBe(10);   // chefin et master : les cinq ; personne d'autre
    setzen(ALLE);
    for (const d of PROFILE) if (!["chefin", "master"].includes(d)) expect(Object.values(await gerendert(d)).some(Boolean), d).toBe(false);
  });
  it("droits réglés par la propriétaire (sonder.vollzugriff donné à l'Einsatzleitung, retiré à la Geschäftsführung) : la section suit", async () => {
    const rolle = Object.fromEntries(Object.entries(ROLLE_ZU_DROLE).map(([r, d]) => [d, r]));
    setRechteZeilen([{ rolle: rolle.einsatzleiter, permission: "sonder.vollzugriff" }, { rolle: rolle.master, permission: "sonder.vollzugriff" }]);
    expect(istAdmin("einsatzleiter")).toBe(true);
    expect(istAdmin("chefin")).toBe(false);
    expect(await pruefen(ALLE)).toBe(10);   // einsatzleiter et master
    setzen(ALLE);
    expect(Object.values(await gerendert("chefin")).some(Boolean)).toBe(false);
    expect(await gerendert("einsatzleiter")).toEqual({ steuerung: true, verbindungen: true, funktion: true, kanal: true, pause: true });
  });
  it("une clé de carte éteinte : la carte manque au Cockpit d'hier ET dans la section, pour chaque profil", async () => {
    for (const aus of ["zwilling:steuerung_1201", "netz:cockpit_1202", "zwilling:was_waere_1203", "zwilling:funktion_regler_1204", "netz:signal_kanal_1204", "netz:pause_fragt_1204"])
      await pruefen(ALLE.filter((k) => k !== aus));
  });
  it("le Cockpit ne retire une carte qu'à qui la retrouve au Regler ; les autres la gardent au Cockpit", async () => {
    setzen(ALLE);
    for (const d of PROFILE) {
      if (!eineSeiteRueckbauAn(d)) continue;                       // carte retirée du Cockpit pour ce profil
      const vorher = (setzen(ALLE.filter((k) => k !== EINE_SEITE_RUECKBAU_SCHALTER)), hier(d));
      setzen(ALLE);
      const nachher = await gerendert(d);
      for (const k of Object.keys(vorher)) if (vorher[k]) expect(nachher[k], `${d} · ${k}`).toBe(true);
    }
    const rolle = Object.fromEntries(Object.entries(ROLLE_ZU_DROLE).map(([r, d]) => [d, r]));
    setRechteZeilen([{ rolle: rolle.einsatzleiter, permission: "sonder.vollzugriff" }]);
    expect(eineSeiteRueckbauAn("einsatzleiter")).toBe(false);       // sans entrée « Regler » : il garde ses cartes au Cockpit
  });
});
