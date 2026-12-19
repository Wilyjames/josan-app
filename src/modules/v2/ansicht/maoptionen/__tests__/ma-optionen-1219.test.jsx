// ============================================================
//  C2-MA-OPTIONEN (compte 2, lot F15, 19.12) — concept 10.5 (l. 804) : « Verhinderung melden » et « Rückfrage stellen »
//  comme options directes de la carte MA, chacune par son geste réel (Anträge : q.onTab("antr") ; Team-Chat : q.onChat()).
//  ① clé AUS (absente, « aus », « AN », « true », vide, « ein ») : relais null ; carte terrain rendue à l'octet comme avant.
//  ② clé AN : deux options, mot + icône, chacune appelle le geste réel ; geste absent → désactivée avec la raison.
//  ③ vue empruntée (nurLesen) : rien.
//  ④ gardes : aucun motif d'absence affiché, pas de <select>, pas de px hors 1px, cibles ≥ 2.75rem, aucune écriture ;
//    hôte V2TerrainMa.jsx sans ligne ajoutée (2 lignes complétées), MaHeute.jsx et App.jsx à l'octet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
// I170b (C2, 19.12.2026) : banc PROUVABLE sous scripts/paie-garde.wache.mjs — lib/roles.js importe kontoProfile de lib/lohnKontoProfile.js
// (paie, jamais lue) ; fabrique par nom, le vrai fichier n'est pas chargé. roles.js ne l'appelle que pour le domaine « lohn »
// (darfSchreiben, bereich === "lohn"), que ce banc n'interroge pas. data/backendFlag.js (via lib/frische.js) dépose deux sources de paie
// au chargement (lohnEntscheideQuelle, lohnGruppeQuelleSetzen) : fabriques vides, lohnEntscheidAn = AUS (le standard). Mêmes comptes
// qu'au bus (pilot-profil 27/27, ma-optionen 11/11), UTC et Berlin, « [wache] 0 paie ».
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (drole) => [drole] }));
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheideQuelle: () => {}, lohnEntscheidAn: () => false }));
vi.mock("../../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_MA_OPTIONEN, maOptionenAn } from "../schalter.js";
import { maOptionen, maOptionenDazu, MaOptionenKarte, ANTRAG_TAB, MAO_CSS } from "../MaOptionen.jsx";
import { V2_ECRAN_TERRAIN } from "../../terrain/schalter.js";
import { v2TerrainHeld, V2TerrainMa } from "../../terrain/V2TerrainMa.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "21031e1076";   // origin/reprise/pose-1217-l au départ de la fenêtre
// I107 ③ : épingles rebasées sur la tête de la pose n essai (5b7489ad20).
// I170 (19.12, compte 2) : épingle rebasée sur 553798cb01 (REPRISE, R-MA1/R-MA3) — seul commit depuis 5b7489ad20 qui touche
// MaHeute.jsx (App.jsx inchangé) : WocheKarte lit `ohneId`, posé par maHeute/logic.js seulement sous ma:sicht_nur_ich_1219 ;
// clé AUS → `ohneId` absent → même HTML (« n Schichten », « frei »). MaHeute.jsx et App.jsx de la tête f6a860c6f8 = 553798cb01.
const POSE_N = "553798cb01";
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const ZEIT = new Date("2026-12-16T06:00:00Z");

describe("concept 10.5 · ① clé AUS = app identique", () => {
  it("toute valeur ≠ « an » : clé éteinte, relais null", () => {
    for (const v of AUS_WERTE) {
      karte(v === undefined ? {} : { [V2_MA_OPTIONEN]: v });
      expect(maOptionenAn(), String(v)).toBe(false);
      expect(maOptionenDazu({ q: { onTab: () => {}, onChat: () => {} } }), String(v)).toBe(null);
    }
  });
  it("carte terrain AN, options AUS : rendu à l'octet comme le relais d'avant", () => {
    for (const v of AUS_WERTE) {
      karte({ [V2_ECRAN_TERRAIN]: "an", ...(v === undefined ? {} : { [V2_MA_OPTIONEN]: v }) });
      const el = h("p", null, "Kopf");
      const p = { q: { onTab: () => {}, onChat: () => {} }, name: "MA-T", zeit: ZEIT };
      expect(r(v2TerrainHeld(el, p))).toBe(r(h(Fragment, null, el, h(V2TerrainMa, p))));
    }
  });
  it("carte terrain AUS : l'hôte reçoit son élément, le MÊME objet, même avec les options AN", () => {
    karte({ [V2_MA_OPTIONEN]: "an" });
    const el = h("p", null, "Kopf");
    expect(v2TerrainHeld(el, { q: { onTab: () => {} } })).toBe(el);
  });
});

describe("concept 10.5 · ② clé AN : options directes par les gestes réels", () => {
  it("« Verhinderung melden » ouvre les Anträge (onTab(\"antr\")), « Rückfrage stellen » le Team-Chat (onChat())", () => {
    const q = { onTab: vi.fn(), onChat: vi.fn() };
    const [v, f] = maOptionen(q);
    expect([v.id, v.wort, f.id, f.wort]).toEqual(["verhinderung", "Verhinderung melden", "rueckfrage", "Rückfrage stellen"]);
    v.geste(); expect(q.onTab).toHaveBeenCalledTimes(1); expect(q.onTab).toHaveBeenCalledWith(ANTRAG_TAB); expect(ANTRAG_TAB).toBe("antr");
    f.geste(); expect(q.onChat).toHaveBeenCalledTimes(1); expect(q.onChat).toHaveBeenCalledWith();
    expect(q.onTab).toHaveBeenCalledTimes(1);
  });
  it("rendu AN sous la carte terrain : deux boutons, mot + icône, ancre v2.ma.optionen", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an", [V2_MA_OPTIONEN]: "an" });
    const html = r(v2TerrainHeld(h("p", null, "Kopf"), { q: { onTab: () => {}, onChat: () => {} }, name: "MA-T", zeit: ZEIT }));
    expect(html).toContain('data-anker="v2.ma.optionen"');
    expect(html.match(/data-geste="v2mao-/g)).toHaveLength(2);
    expect(html).toContain("Verhinderung melden"); expect(html).toContain("Rückfrage stellen");
    expect(html.match(/<svg viewBox="0 0 20 20" aria-hidden="true">/g).length).toBeGreaterThanOrEqual(2);
    expect(html.indexOf("v2.terrain.ma")).toBeLessThan(html.indexOf("v2.ma.optionen"));   // sous la carte : zone du pouce
  });
  it("geste absent → bouton désactivé avec la raison ; rien n'est appelé", () => {
    const html = r(h(MaOptionenKarte, { optionen: maOptionen({}) }));
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    expect(html).toContain('title="Gerade nicht möglich"');
    expect(maOptionen(null).every((o) => o.geste === null)).toBe(true);
  });
});

describe("concept 10.5 · ③ vue empruntée", () => {
  it("nurLesen (prop ou q) : rien", () => {
    karte({ [V2_MA_OPTIONEN]: "an" });
    expect(maOptionenDazu({ nurLesen: true, q: { onTab: () => {} } })).toBe(null);
    expect(maOptionenDazu({ q: { nurLesen: true, onTab: () => {} } })).toBe(null);
    karte({ [V2_ECRAN_TERRAIN]: "an", [V2_MA_OPTIONEN]: "an" });
    const el = h("p", null, "Kopf");
    expect(v2TerrainHeld(el, { nurLesen: true })).toBe(el);
  });
});

describe("concept 10.5 · ④ gardes", () => {
  const src = lies("src/modules/v2/ansicht/maoptionen/MaOptionen.jsx");
  it("aucun motif d'absence affiché (rendu AN)", () => {
    karte({ [V2_MA_OPTIONEN]: "an" });
    const html = r(maOptionenDazu({ q: { onTab: () => {}, onChat: () => {} } }));
    for (const w of ["krank", "Krank", "Urlaub", "Grund", "Arzt", "Kind", "privat"]) expect(html, w).not.toContain(w);
  });
  it("pas de <select>, pas de px hors 1px, cibles ≥ 2.75rem, « Std. » jamais « h »", () => {
    expect(src).not.toMatch(/<select/);
    expect(src.replace(/(^|[^0-9.])1px/g, "$1")).not.toMatch(/\d px|\dpx/);
    expect(MAO_CSS).toMatch(/\.v2mao-k\{[^}]*min-height:2\.75rem/);
  });
  it("aucune écriture ni envoi : ni supabase, ni fetch, ni storage, ni repository", () => {
    for (const w of ["supabase", "fetch(", "localStorage", "repository", "insert", "upsert", "rpc("]) expect(src, w).not.toContain(w);
  });
  it("hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées ; MaHeute.jsx et App.jsx sans trace du lot", () => {
    const p = "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
    // C2-CODIERT-GETESTET (I77) : la pose n a modifié l'hôte et les deux écrans d'avant par d'autres lots (MaEcht, quellen, pose n) — la
    // base figée 21031e1076 ne vaut plus. Preuve : nos deux compléments, une fois chacun ; l'hôte SANS eux n'a aucune trace du lot,
    // autant de lignes, deux lignes différentes seulement ; MaHeute.jsx et App.jsx ne nomment pas le lot.
    const b = lies(p);
    const NOS = [[' import { maOptionenDazu } from "../maoptionen/MaOptionen.jsx";   // C2-MA-OPTIONEN (19.12) : concept:v2_ma_optionen_1219 — AUS : null', ""],
      ["{maOptionenDazu(p)}</>;   // C2-MA-OPTIONEN : « Verhinderung melden » / « Rückfrage stellen » sous la carte (AUS : null)", "</>;"]];
    let a = b;
    for (const [x, y] of NOS) { expect(a.split(x).length - 1, x).toBe(1); a = a.replace(x, y); }
    expect(a).not.toMatch(/maOptionen|MaOptionen|v2_ma_optionen/);
    const al = a.split("\n"), bl = b.split("\n");
    expect(bl.length).toBe(al.length);
    // I107 ③ épingle rebasée sur la pose n 5b7489ad20 : 130 lignes (wc -l) = 129 de 21031e1076 + 1 ligne QUELLEN (standOder,
    // 940dd78014) ; le lot n'en ajoute aucune. MaHeute.jsx et App.jsx : à l'octet de la pose n (A59, RECETTE-AN les ont changés après 21031e1076).
    expect(bl.length).toBe(131);
    const diff = bl.map((l, i) => (l === al[i] ? null : i)).filter((i) => i !== null);
    expect(diff).toHaveLength(2);
    expect(al[diff[0]]).toBe('import { V2T_CSS } from "./stil.js";');
    for (const i of diff) expect(basis(p).split("\n"), al[i]).toContain(al[i]);   // les 2 lignes complétées existaient déjà à 21031e1076
    expect(al[diff[1]]).toMatch(/^ {2}return <>\{el\}<V2TerrainMa \{\.\.\.p\} \/><\/>;/);
    for (const q of ["src/modules/ma-design/MaHeute.jsx", "src/legacy/App.jsx"]) expect(lies(q), q).not.toMatch(/maOptionen|MaOptionen|v2_ma_optionen/);
    for (const q of ["src/modules/ma-design/MaHeute.jsx", "src/legacy/App.jsx"]) expect(lies(q), q).toBe(execFileSync("git", ["show", `${POSE_N}:${q}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8"));
  });
});
