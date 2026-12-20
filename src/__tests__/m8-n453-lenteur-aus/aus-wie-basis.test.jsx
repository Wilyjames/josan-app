// 22.11.2026 · M8, n°453 — « AUS = octet pour octet » pour les lots vitesse 2 à 7 recalés sur la prod fd93c08627.
// Pour chaque clé, clé ÉTEINTE (aucune carte, aucun lecteur posé : le chemin réel des clés), le comportement observable
// du code recalé est comparé à celui de la prod fd93c08627 sur les mêmes cas : appels comptés et ordonnés, écritures,
// valeur rendue, HTML rendu. Les fonctions de la prod sont les COPIES FIGÉES de ./_basis (chemins d'import seuls réécrits).
//   perf:sichtbar_ruhe            lib/versionsTout.js         ↔ _basis/versionsTout.basis.js
//   perf:smart_ruhe_lesen_1119    modules/smart/auftragRepository.js ↔ _basis/auftragRepository.basis.js
//   perf:ma_katalog_marke_sofort  lib/dokument/maKatalogSeit.js ↔ _basis/maKatalogSeit.basis.js
//   perf:koepfe_ganz_geraet       lib/dokument/kopfStand.js   ↔ _basis/kopfStand.basis.js
//   perf:stamm_ma_zeilen          StammMaZeile : le même HTML que le tableau sans l'enveloppe (la prod n'a pas l'enveloppe)
//   perf:datei_ansicht_merken     dateiFuerAnsicht ↔ getFile (ce que les six lignes du lot 2 appelaient en prod)
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const S = vi.hoisted(() => ({ konto: "konto-a", kopf: { da: true, v: 7, am: "2026-11-18T07:00:00.000Z" }, getFile: [] }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true, ausstehendeSchreibungen: () => [],
  kontoAktuell: () => S.konto, sKopf: async () => S.kopf, aufSchreiben: () => () => {}, aufFicheGeschrieben: () => () => {} }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()),
  getFile: async (id) => { S.getFile.push(id); if (id === "kaputt") throw new Error("lecture"); return id === "fehlt" ? null : { name: id, data: "data:x;base64,AA" + id }; } }));

import { schalterAn } from "../../data/backendFlag.js";
import { perfSchalterAn } from "../../lib/imLeerlauf.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
import * as vtNeu from "../../lib/versionsTout.js";
import * as vtAlt from "./_basis/versionsTout.basis.js";
import * as smNeu from "../../modules/smart/auftragRepository.js";
import * as smAlt from "./_basis/auftragRepository.basis.js";
import * as mkNeu from "../../lib/dokument/maKatalogSeit.js";
import * as mkAlt from "./_basis/maKatalogSeit.basis.js";
import * as ksNeu from "../../lib/dokument/kopfStand.js";
import * as ksAlt from "./_basis/kopfStand.basis.js";
import { _kopfBasisBackend } from "../../lib/dokument/kopfBasisGeraet.js";
import StammMaZeile from "../../modules/stammdaten/StammMaZeile.jsx";
import { stammMaZeileSofort, _stammMaZeileVergessen, stammMaZeilenAn } from "../../modules/stammdaten/stammMaZeilenSchalter.js";
import { dateiFuerAnsicht, dateiGemerktVergessen, _dateiGemerktStand } from "../../lib/dateiGemerkt.js";
import { getFile } from "../../lib/files.js";

const KLON = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));

describe("n°453 · sans carte, les six clés sont éteintes", () => {
  it("⓪ aucune des clés n'est allumée par défaut", () => {
    for (const k of ["perf:sichtbar_ruhe", "perf:smart_ruhe_lesen_1119"]) expect(schalterAn(k)).toBe(false);
    for (const k of ["perf:ma_katalog_marke_sofort", "perf:koepfe_ganz_geraet", "perf:stamm_ma_zeilen", "perf:datei_ansicht_merken"]) expect(perfSchalterAn(k)).toBe(false);
    expect(stammMaZeilenAn()).toBe(false);
  });
});

// ── perf:sichtbar_ruhe ─────────────────────────────────────────────────────────────────────────────
function vtLauf(mod, { gezielt, echtzeit, schritte }) {
  const w = { uhr: Date.parse("2026-11-18T07:00:00Z"), log: [] };
  const tick = mod.versionsTout({
    storage: { aenderungenSeit: async () => { w.log.push("relevé"); return w.uhr % 3 ? [] : [{ key: "app:k" + (w.uhr % 7), v: w.uhr }]; } },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => w.log.push(c && c.key ? "gezielt:" + c.key : "alles"),
    invalidieren: (r) => w.log.push("inv:" + r),
    bekannt: () => ({ da: true, v: 1 }), gefallen: () => false, echtzeitVerbunden: () => echtzeit,
    jetztMs: () => w.uhr, gezielt: () => gezielt,
    // AUCUNE option sichtbarRuhe : la clé se lit comme en vrai (carte absente = AUS)
  });
  return (async () => { for (const [dt, sichtbar] of schritte) { w.uhr += dt; w.log.push(["tick", await tick({ sichtbar })]); } return KLON(w.log); })();
}
describe("n°453 · perf:sichtbar_ruhe AUS = versionsTout de fd93c08627", () => {
  const SCHRITTE = [[0, false], [2000, true], [3000, true], [5000, true], [59000, true], [1000, false], [120000, false], [1000, true], [30 * 60 * 1000, true], [10, true], [70000, true]];
  for (const gezielt of [true, false]) for (const echtzeit of [true, false]) {
    it(`① gezielt=${gezielt}, echtzeit=${echtzeit} : même suite d'appels et de retours`, async () => {
      const alt = await vtLauf(vtAlt, { gezielt, echtzeit, schritte: SCHRITTE });
      const neu = await vtLauf(vtNeu, { gezielt, echtzeit, schritte: SCHRITTE });
      expect(alt.filter((x) => typeof x === "string" && x.startsWith("inv:")).length).toBeGreaterThan(0);
      expect(neu).toEqual(alt);
    });
  }
});

// ── perf:smart_ruhe_lesen_1119 ─────────────────────────────────────────────────────────────────────
async function smLauf(mod) {
  const m = new Map(); const log = []; const srv = { auftraege: { wert: [], stand: 0 }, aufschuebe: { wert: [], stand: 0 } };
  const lokal = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const rpc = async (name, a) => { log.push(name + ":" + a.p_art + ":" + (a.p_stand ?? ""));
    if (name === "smart_konto_lesen") return { wert: srv[a.p_art].wert, stand: srv[a.p_art].stand };
    if (a.p_stand !== srv[a.p_art].stand) { const e = new Error("konflikt"); e.code = "PT409"; throw e; }
    srv[a.p_art] = { wert: a.p_wert, stand: srv[a.p_art].stand + 1 }; return { stand: srv[a.p_art].stand }; };
  let konto = "konto-a";
  const sp = mod.kontoSpeicher({ lokal, rpc, konto: async () => konto, melden: () => log.push("melden") });   // AUCUNE option ruheLesen
  const [KEY_A] = Object.keys(mod.KONTO_LISTEN);
  const bild = (was) => log.push([was, KLON(srv), KLON([...m.entries()].sort())]);
  log.push(["laden", await sp.laden()]); bild("1");
  for (let i = 0; i < 3; i++) log.push(["laden", await sp.laden()]);
  bild("2");
  sp.setItem(KEY_A, JSON.stringify([...JSON.parse(sp.getItem(KEY_A) || "[]"), { id: "n453-1", text: "x", ts: 1 }])); await sp.warten(); bild("3");
  srv.auftraege = { wert: [...srv.auftraege.wert, { id: "ailleurs-1", text: "y", ts: 2 }], stand: srv.auftraege.stand + 1 };
  log.push(["laden", await sp.laden()]); bild("4");
  srv.aufschuebe = { wert: srv.aufschuebe.wert, stand: srv.aufschuebe.stand + 5 };
  log.push(["laden", await sp.laden()]); bild("5");
  konto = "konto-b"; log.push(["laden", await sp.laden()]); log.push(["laden", await sp.laden()]); bild("6");
  return log;
}
describe("n°453 · perf:smart_ruhe_lesen_1119 AUS = kontoSpeicher de fd93c08627", () => {
  it("② mêmes appels (lectures, écritures, `stand`), même appareil, mêmes annonces, mêmes retours", async () => {
    const alt = await smLauf(smAlt); const neu = await smLauf(smNeu);
    expect(alt.filter((x) => typeof x === "string" && x.startsWith("smart_konto_schreiben")).length).toBeGreaterThan(0);
    expect(neu).toEqual(alt);
  });
});

// ── perf:ma_katalog_marke_sofort ───────────────────────────────────────────────────────────────────
const kopfF = ({ id, wurzel, version, zustand, vorlage }) => ({ id, wurzel, version, zustand, vorlage });
const dok = (id, extra) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", ...extra });
function mkServer({ verborgen = false, neu = true, seitFehler = false } = {}) {
  const st = { liste: [dok("d-1"), dok("d-2", { wurzel: "d-1", version: 2 }), dok("d-3")], version: 7, plan: 1, verborgen, neu, aufrufe: [] };
  const am = () => "2026-11-11T08:00:0" + (st.version % 10) + ".000000+00:00";
  const marke = () => (st.verborgen ? "m" : "w") + "|" + st.version + "|" + st.plan;
  const eigene = () => st.liste.filter((d) => (d.wurzel || d.id) !== "d-3");
  const fehlt = { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 };
  const kaputt = { data: null, error: { code: "57014", message: "statement timeout" }, status: 500 };
  const seit = (liste, p) => (p && p.p_marke === marke() ? { data: { unveraendert: true, version: st.version, am: am(), marke: marke() }, error: null }
    : { data: { liste: liste.map(kopfF), version: st.version, am: am(), marke: marke() }, error: null });
  const rpc = async (name, args) => {
    st.aufrufe.push(name + ":" + JSON.stringify(args || null));
    const w = new Set((args && (args.p_ids || args.p_wurzeln)) || []);
    switch (name) {
      case "dokumente_wahlkoepfe_lesen": return st.verborgen ? { data: null, error: null } : { data: { liste: st.liste.map(kopfF), version: st.version, am: am() }, error: null };
      case "dokumente_ma_koepfe_lesen": return st.verborgen ? { data: { liste: eigene().map(kopfF), version: st.version, am: am() }, error: null } : { data: null, error: null };
      case "dokumente_wahlkoepfe_seit": return !st.neu ? fehlt : seitFehler && !(args && args.p_marke) ? kaputt : st.verborgen ? { data: null, error: null } : seit(st.liste, args);
      case "dokumente_ma_koepfe_seit": return !st.neu ? fehlt : !st.verborgen ? { data: null, error: null } : seit(eigene(), args);
      case "dokumente_ketten_lesen": return st.verborgen ? { data: null, error: null } : { data: { liste: st.liste.filter((d) => w.has(d.wurzel || d.id)), version: st.version, am: am() }, error: null };
      case "dokumente_ketten_der_ids": return { data: { liste: (st.verborgen ? eigene() : st.liste).filter((d) => w.has(d.wurzel || d.id)), version: st.version, am: am() }, error: null };
      default: return fehlt;
    }
  };
  return { st, rpc };
}
async function mkLauf(mod, opts) {
  mod._seitVergessen(); S.konto = "konto-a";
  const srv = mkServer(opts); const out = [];
  for (let i = 0; i < 4; i++) {
    if (i === 2) { srv.st.liste.push(dok("d-4", { wurzel: "d-1", version: 3 })); srv.st.version = 8; }
    const kk = await mod.koepfeHolen(srv.rpc);
    const v = await mod.kettenHolen(srv.rpc, kk, ["d-1", "d-3"]);
    out.push(KLON({ kk, v }));
  }
  S.konto = "konto-b"; out.push(KLON(await mod.koepfeHolen(srv.rpc)));
  S.konto = "konto-a";
  return { out, rufe: srv.st.aufrufe };
}
describe("n°453 · perf:ma_katalog_marke_sofort AUS = maKatalogSeit de fd93c08627", () => {
  const FAELLE = [{}, { verborgen: true }, { neu: false }, { verborgen: true, neu: false }, { seitFehler: true }];
  for (const f of FAELLE) {
    it(`③ ${JSON.stringify(f)} : mêmes portes appelées dans le même ordre, mêmes réponses`, async () => {
      const alt = await mkLauf(mkAlt, f); const neu = await mkLauf(mkNeu, f);
      expect(alt.rufe.length).toBeGreaterThan(4);
      expect(neu).toEqual(alt);
    });
  }
});

// ── perf:koepfe_ganz_geraet ────────────────────────────────────────────────────────────────────────
async function ksLauf(mod, { ganz }) {
  vi.useFakeTimers();
  try {
    S.konto = "konto-a"; S.kopf = { da: true, v: 7, am: "2026-11-18T07:00:00.000Z" };
    const lager = { basis: undefined, ganz: undefined }; const log = [];
    _kopfBasisBackend({ lesen: async () => { log.push("b-lesen"); return lager.basis; }, schreiben: async (w) => { log.push("b-schreiben"); lager.basis = KLON(w); },
      leeren: async () => { log.push("b-leeren"); lager.basis = undefined; lager.ganz = undefined; },
      lesenGanz: async () => { log.push("g-lesen"); return lager.ganz; }, schreibenGanz: async (w) => { log.push("g-schreiben"); lager.ganz = KLON(w); } });
    mod._kopfStandVergessen();
    const LISTE = Array.from({ length: 20 }, (_, i) => ({ id: "d-" + i, vorlage: "ln", version: 1 }));
    const antwort = () => ({ liste: LISTE, n: 3, version: S.kopf.v, am: S.kopf.am });
    const rpc = async (name, args) => { log.push("rpc:" + name + ":" + JSON.stringify(args || null));
      return name === ksNeu.KOPF_SEIT_RPC ? { data: ganz ? { ...antwort(), ganz: true, zug: null } : { ...antwort(), zug: "z1" }, error: null } : { data: antwort(), error: null }; };
    const lesen = async () => { const a = await mod.kopfStandLesen({ rpc }); await vi.advanceTimersByTimeAsync(3000); log.push(["antwort", KLON(a)]); };
    await lesen(); log.push(["lager", KLON(lager)]);
    mod._kopfStandVergessen(); await lesen(); log.push(["lager", KLON(lager)]);
    S.kopf = { da: true, v: 8, am: "2026-11-18T08:00:00.000Z" };
    mod._kopfStandVergessen(); await lesen(); log.push(["lager", KLON(lager)]);
    S.konto = "konto-b"; mod._kopfStandVergessen(); await lesen(); log.push(["lager", KLON(lager)]);
    return log;
  } finally { _kopfBasisBackend(undefined); vi.useRealTimers(); S.konto = "konto-a"; }
}
describe("n°453 · perf:koepfe_ganz_geraet AUS = kopfStand de fd93c08627", () => {
  for (const ganz of [true, false]) {
    it(`④ serveur ${ganz ? "sans zug (liste entière)" : "avec zug"} : mêmes portes, mêmes lectures et écritures de l'appareil, mêmes réponses`, async () => {
      const alt = await ksLauf(ksAlt, { ganz }); const neu = await ksLauf(ksNeu, { ganz });
      expect(alt.some((x) => typeof x === "string" && x.startsWith("rpc:"))).toBe(true);
      expect(neu).toEqual(alt);
      expect(neu.filter((x) => x === "g-schreiben").length).toBe(0);   // aucune copie entière écrite sur l'appareil
    });
  }
});

// ── perf:stamm_ma_zeilen ───────────────────────────────────────────────────────────────────────────
describe("n°453 · perf:stamm_ma_zeilen AUS = le tableau Mitarbeiter de fd93c08627 (sans l'enveloppe)", () => {
  let echtIO;
  beforeEach(() => { _stammMaZeileVergessen(); echtIO = globalThis.IntersectionObserver; globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} }; });
  afterEach(() => { globalThis.IntersectionObserver = echtIO; _stammMaZeileVergessen(); });
  const zeile = (m) => [<tr key={m.id} data-ma={m.name} data-ma-id={m.id}><td data-lbl="Name"><input className="inp cell" defaultValue={m.name} /></td></tr>,
    m.offen ? <tr key={m.id + ":verbunden"} className="edp-verbunden"><td colSpan={99}>x</td></tr> : null];
  for (const n of [0, 1, 19, 20, 21, 120]) {
    it(`⑤ ${n} fiches, clé lue sur la carte (aucune option) : le même HTML, octet pour octet`, () => {
      const leute = Array.from({ length: n }, (_, i) => ({ id: i % 7 === 3 ? "" : "m" + i, name: "Person " + i, offen: i % 5 === 0 }));
      const alt = renderToStaticMarkup(<table><tbody>{leute.map((m, i) => zeile(m, i))}</tbody></table>);
      stammMaZeileSofort("m" + (n - 1));   // l'annonce d'une fiche neuve ne change rien sous AUS
      const neu = renderToStaticMarkup(<table><tbody>{leute.map((m, i) => <StammMaZeile key={m.id || i} rang={i} id={m.id}>{zeile(m, i)}</StammMaZeile>)}</tbody></table>);
      expect(neu).toBe(alt);
    });
  }
});

// ── perf:datei_ansicht_merken (extension du lot 2) ─────────────────────────────────────────────────
describe("n°453 · perf:datei_ansicht_merken AUS : dateiFuerAnsicht = getFile, appel pour appel", () => {
  beforeEach(() => { dateiGemerktVergessen(); S.getFile.length = 0; });
  it("⑥ mêmes lectures (une par appel, mêmes ids), même valeur rendue, même échec, rien de gardé", async () => {
    const IDS = ["a", "a", "b", "fehlt", "a", "", null, undefined, 7];
    const alt = []; for (const id of IDS) alt.push(KLON(await getFile(id)));
    const altRufe = S.getFile.splice(0);
    const neu = []; for (const id of IDS) neu.push(KLON(await dateiFuerAnsicht(id)));
    expect(S.getFile.splice(0)).toEqual(altRufe);
    expect(neu).toEqual(alt);
    expect(_dateiGemerktStand().n).toBe(0);
    await expect(getFile("kaputt")).rejects.toThrow("lecture");
    await expect(dateiFuerAnsicht("kaputt")).rejects.toThrow("lecture");
    expect(S.getFile).toEqual(["kaputt", "kaputt"]);
  });
});
