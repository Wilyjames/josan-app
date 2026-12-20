// ============================================================
//  HF-TEXTE cockpit5 (14.12.2026) — clé zwilling:cockpit_fuenf_offen_1214 : les 5 réglages du Netz, ouverts, au Cockpit.
//   ① la clé : AUS par défaut ; seul « an » allume ; carte illisible : éteinte
//   ② mêmes droits : la section montre exactement erweitertKarten(drole) (Leitung + clé de chaque carte), pour chaque profil
//   ③ ouverte sans clic : chaque carte montée avec startOffen, les lectures une fois ; pas Leitung : rien, rien lu
//   ④ pas de doublon, personne ne perd une carte : l'ancienne place se tait SEULEMENT pour la carte montrée en haut
//   ⑤ AUS : les gardes d'hier mot pour mot (enveloppées), FunktionReglerKarte et SignalKanalKarte fermées par défaut
//  Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../../tagesbericht/netzVorschlaege.js";
import { _bancKanalClientSetzen } from "../../../tagesbericht/zwillingSignalKanal.js";
import { _bancPauseFragtClientSetzen } from "../../../tagesbericht/pauseFragt.js";
import { _bancFunktionReglerClientSetzen } from "../../../tagesbericht/zwillingFunktionRegler.js";
import { erweitertKarten } from "../../eineSeiteRueckbau/schalter.js";
import { COCKPIT_FUENF_SCHALTER, cockpitFuenfAn, cockpitFuenfKarten, imCockpitOben, cockpitFuenfSichtbar, COCKPIT_FUENF_TEXT } from "../schalter.js";
import CockpitFuenf from "../CockpitFuenf.jsx";
import { DROLE_LABEL } from "../../../../lib/roles.js";

const BASIS = ["tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "zwilling:steuerung_1201", "netz:steuerung_1201", "netz:cockpit_1202", "zwilling:was_waere_1203",
  "zwilling:funktion_regler_1204", "netz:signal_kanal_1204", "netz:pause_fragt_1204", "zwilling:regler_1213"];
const setzen = (liste, extra = {}) => {
  const m = { ...Object.fromEntries(liste.map((k) => [k, "an"])), ...extra };
  _readFromFuerBank(m); schalterLeserSetzen(() => m);
};

const LOG = [];
let ANTWORT = {};
const client = { rpc: async (name, args) => { LOG.push([name, args === undefined ? null : args]); const a = ANTWORT[name]; return { data: a === undefined ? null : a, error: null }; } };
const MODELLE = [{ id: "unfall", name: "Unfall melden", version: 1, archiviert: false, schritte: [{ nr: 1, funktion_id: "einsatz", titel: "Aufnehmen", frist_werktage: 1 }] }];
const FUNKTIONEN = [{ id: "einsatz", name: "Einsatzleitung" }];
const quellenNeu = () => ({ modelle: vi.fn(async () => MODELLE), stamm: vi.fn(async () => ({ funktionen: FUNKTIONEN, zuordnungen: [] })), laufend: vi.fn(async () => ({ ketten: [] })) });
const DROLEN = [...Object.keys(DROLE_LABEL), "mitarbeiter", ""];

beforeEach(() => { LOG.length = 0; ANTWORT = { netz_pause_fragt_status: { aktiv: false, pausierbar: true } };
  _bancNetzClientSetzen(client); _bancKanalClientSetzen(client); _bancPauseFragtClientSetzen(client); _bancFunktionReglerClientSetzen(client); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); _readFromFuerBank({}); });

describe("① la clé", () => {
  it("AUS par défaut ; seul « an » allume ; illisible : éteinte", () => {
    setzen(BASIS);
    expect(cockpitFuenfAn()).toBe(false);
    for (const v of ["aus", "AN", "ein", true, 1]) { setzen(BASIS, { [COCKPIT_FUENF_SCHALTER]: v }); expect(cockpitFuenfAn(), String(v)).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _readFromFuerBank({});
    expect(cockpitFuenfAn()).toBe(false);
    setzen([...BASIS, COCKPIT_FUENF_SCHALTER]);
    expect(cockpitFuenfAn()).toBe(true);
    expect(fs.readFileSync("docs/schalter/zwilling-cockpit-fuenf-offen-1214.md", "utf8")).toContain(COCKPIT_FUENF_SCHALTER);
  });
  it("AUS : aucune carte en haut, aucune ancienne place ne se tait", () => {
    setzen(BASIS);
    for (const d of DROLEN) {
      expect(Object.values(cockpitFuenfKarten(d)).some(Boolean), d).toBe(false);
      for (const k of ["steuerung", "verbindungen", "funktion", "kanal", "pause"]) expect(imCockpitOben(d, k)).toBe(false);
      expect(cockpitFuenfSichtbar(d)).toBe(false);
    }
  });
});

describe("② mêmes droits que le Cockpit d'hier", () => {
  it("pour chaque profil, la section = erweitertKarten (Leitung + clé de chaque carte), clés de carte éteintes tour à tour", () => {
    const KARTEN_KEYS = ["netz:steuerung_1201", "zwilling:funktion_regler_1204", "netz:signal_kanal_1204", "netz:pause_fragt_1204", "netz:cockpit_1202"];
    for (const ohne of [null, ...KARTEN_KEYS]) {
      setzen([...BASIS.filter((k) => k !== ohne), COCKPIT_FUENF_SCHALTER]);
      for (const d of DROLEN) {
        const e = erweitertKarten(d);
        expect(cockpitFuenfKarten(d), `${ohne} ${d}`).toEqual({ steuerung: !!e.steuerung, verbindungen: !!e.verbindungen, funktion: !!e.funktion, kanal: !!e.kanal, pause: !!e.pause });
      }
    }
    setzen([...BASIS, COCKPIT_FUENF_SCHALTER]);
    expect(cockpitFuenfSichtbar("chefin")).toBe(true);
    expect(cockpitFuenfSichtbar("mitarbeiter")).toBe(false);
  });
});

describe("③ ouverte sans clic", () => {
  it("les cinq cartes, montées ouvertes, lectures une fois ; aucun bouton à déplier dans la section", async () => {
    setzen([...BASIS, COCKPIT_FUENF_SCHALTER]);
    const quellen = quellenNeu();
    const el = createElement(CockpitFuenf, { ich: { drole: "chefin" }, quellen });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.anker("netz.cockpit.einstellungen")).toHaveLength(1);
    expect(r.allesText()).toContain(COCKPIT_FUENF_TEXT.titel);
    expect(quellen.modelle).toHaveBeenCalledTimes(1);
    expect(quellen.stamm).toHaveBeenCalledTimes(1);
    expect(r.anker("tagesbericht.netz.steuerung")).toHaveLength(1);
    expect(r.anker("tagesbericht.netz.verbindungen")).toHaveLength(1);
    for (const c of ["funktion-regler", "signal-kanal", "pause_fragt"]) expect(r.finde((k) => k.props && k.props["data-cockpit"] === c).length, c).toBeGreaterThan(0);
    // ouvertes : aucune CARTE n'annonce « repliée » (aria-expanded=false). Restent repliés, par conception : les sous-groupes
    // de Verbindungen (leur présence prouve que la carte est ouverte) et les listes de choix JosanWahl (jw-knopf).
    const zu = r.finde((k) => k.props && k.props["aria-expanded"] === false);
    expect(zu.filter((k) => !String(k.props["aria-controls"] || "").includes("-gruppe-") && k.props.className !== "jw-knopf").map((k) => JSON.stringify({ c: k.props["aria-controls"], cls: k.props.className }))).toEqual([]);
    expect(zu.filter((k) => String(k.props["aria-controls"] || "").includes("NetzVerbindungen")).length).toBeGreaterThan(0);
    const q = fs.readFileSync("src/modules/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx", "utf8");
    for (const c of ["<NetzSteuerung", "<NetzVerbindungen", "<SignalKanalKarte", "<FunktionReglerKarte"]) expect(q.split(c)[1].split("/>")[0], c).toContain("startOffen");
    expect(r.finde((k) => k.props && k.props["data-geste"] === "erweitert-umschalten")).toHaveLength(0);
  });
  it("lecture en échec : phrase allemande, « Erneut laden » relit ; Pause et Kanal restent", async () => {
    setzen([...BASIS, COCKPIT_FUENF_SCHALTER]);
    let n = 0;
    const quellen = { modelle: vi.fn(async () => (n++ ? MODELLE : { fehler: "x", code: "XX000" })), stamm: vi.fn(async () => ({ funktionen: FUNKTIONEN })), laufend: vi.fn(async () => ({ ketten: [] })) };
    const el = createElement(CockpitFuenf, { ich: { drole: "chefin" }, quellen });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain(COCKPIT_FUENF_TEXT.fehler);
    expect(r.allesText()).not.toMatch(/XX000|fehler:/);
    r.finde((k) => k.props && k.props["data-geste"] === "cockpit-fuenf-erneut")[0].props.onClick();
    r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(quellen.modelle).toHaveBeenCalledTimes(2);
  });
  it("pas Leitung, ou clé éteinte : rien n'est rendu, rien n'est lu", async () => {
    setzen([...BASIS, COCKPIT_FUENF_SCHALTER]);
    let quellen = quellenNeu();
    let r = zeichnen(createElement(CockpitFuenf, { ich: { drole: "mitarbeiter" }, quellen })); await ruhe();
    expect(r.alle).toHaveLength(0); expect(quellen.modelle).not.toHaveBeenCalled();
    setzen(BASIS); quellen = quellenNeu();
    r = zeichnen(createElement(CockpitFuenf, { ich: { drole: "chefin" }, quellen })); await ruhe();
    expect(r.alle).toHaveLength(0); expect(quellen.modelle).not.toHaveBeenCalled();
    expect(LOG).toEqual([]);
  });
});

describe("④ pas de doublon, personne ne perd une carte", () => {
  const C = fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8").split("\n");
  const V = fs.readFileSync("src/modules/tagesbericht/components/NetzVorschlaege.jsx", "utf8").split("\n");
  it("chaque ancienne place se tait seulement pour SA carte, montrée en haut", () => {
    expect(C[495]).toContain('{imCockpitOben(ich && ich.drole, "funktion") ? null : <>{!eineSeiteRueckbauAn(ich && ich.drole) && !expertenZu && funktionReglerHier(');
    expect(C[502]).toContain('{imCockpitOben(ich && ich.drole, "kanal") ? null : <>{!eineSeiteRueckbauAn(ich && ich.drole) && !expertenZu && an.steuerung === true && rejeuReglageDarf(');
    expect(C[513]).toContain('{imCockpitOben(ich && ich.drole, "pause") ? null : <>{!eineSeiteRueckbauAn(ich && ich.drole) && an.steuerung === true && pauseFragtAn() ? <NetzPauseFragtKarte onFertig={laden} /> : null}</>}');
    expect(C[513]).toContain('{cockpitFuenfSichtbar(ich && ich.drole) ? <CockpitFuenf ich={ich} onFertig={laden} /> : null}');
    expect(C[513]).toContain('{cockpitFuenfSichtbar(ich && ich.drole) ? null : <>{an.steuerung === true && eineSeiteRueckbauAn(ich && ich.drole) ? <p');
    expect(V[145]).toContain('{imCockpitOben(ich && ich.drole, "verbindungen") ? null : <>{darfEntscheiden && !eineSeiteRueckbauAn(ich && ich.drole) ? <NetzVerbindungen modelle={modelle} repo={verbindungenRepo} /> : null}</>}');
    expect(V[146]).toContain('{imCockpitOben(ich && ich.drole, "steuerung") ? null : <>{darfEntscheiden && !eineSeiteRueckbauAn(ich && ich.drole) && netzSteuerungAn() ? <NetzSteuerung');
    expect(V[146]).toContain('{cockpitFuenfSichtbar(ich && ich.drole) ? null : <>{darfEntscheiden && eineSeiteRueckbauAn(ich && ich.drole) ? <p className="tb-hinweis" data-netz-erweitert="">{tt(ERWEITERT_TEXT.hinweis)}</p> : null}</>}');
  });
  it("une carte que la section ne montre pas garde sa place (ex. Pause sans Leitung : imCockpitOben faux)", () => {
    setzen([...BASIS, COCKPIT_FUENF_SCHALTER]);
    for (const d of DROLEN) for (const k of ["steuerung", "verbindungen", "funktion", "kanal", "pause"])
      expect(imCockpitOben(d, k), `${d} ${k}`).toBe(cockpitFuenfKarten(d)[k] === true);
  });
});

describe("⑤ AUS : l'écran d'hier", () => {
  it("les deux cartes qui reçoivent startOffen restent fermées par défaut", () => {
    const F = fs.readFileSync("src/modules/tagesbericht/components/FunktionReglerKarte.jsx", "utf8");
    const K = fs.readFileSync("src/modules/tagesbericht/components/SignalKanalKarte.jsx", "utf8");
    expect(F).toContain("startOffen = false,");
    expect(F).toContain("const [offen, setOffen] = useState(startOffen === true);");
    expect(K).toContain("start = null, startOffen = false } = {})");
    expect(K).toContain("const [offen, setOffen] = useState(() => !!start || startOffen === true);");
  });
  it("aucun <select>, aucun champ date, aucun px sauf 1px, aucun #000 dans la section", () => {
    const q = fs.readFileSync("src/modules/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx", "utf8");
    expect(q).not.toMatch(/<select|type="date"|type="time"|#000\b/);
    expect((q.match(/\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});
