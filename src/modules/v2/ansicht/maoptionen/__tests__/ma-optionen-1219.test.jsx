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
  it("hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées ; MaHeute.jsx et App.jsx à l'octet", () => {
    const p = "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
    // C2-ROUGES-POSE-N (méthode 1058-c, paires exactes) : les lignes que d'autres lots complètent ou ajoutent dans l'hôte —
    // C2-AUDIT-RESTE (ArbeitsstandMarke), QUELLEN (standOder, une ligne d'import à part), RECETTE-AN 18.12 (V2-TERRAIN) — reprennent leur
    // texte de base (null : ligne d'un autre lot, retirée). Restent les 2 lignes de ma-optionen, même règle, même limite.
    const FREMD = new Map([
      ["import { V2Stil, NeuMarke, KopieBand } from \"../Teile.jsx\"; import { ArbeitsstandMarke } from \"../ArbeitsstandMarke.jsx\";   /* C2-AUDIT-RESTE : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */", "import { V2Stil, NeuMarke, KopieBand } from \"../Teile.jsx\";"],
      ["import { standOder } from \"../../quellen/montage.jsx\";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */", null],
      ["  if (!sicht) return null; if (!Array.isArray(sicht.meldungen)) sicht = { ...sicht, zustand: \"nicht_gelesen\", meldungen: [], weitere: 0, leer: false };   // RECETTE-AN 18.12 : sans `meldungen` lues → « nicht gelesen », jamais un plantage", "  if (!sicht) return null;"],
      ["        <div className=\"v2t-kopf\"><h3>{tt(MA_TEXTE.titel)}</h3>{standOder(stand ? <span className=\"v2t-stand\">{tt(\"Stand\")} {stand}</span> : null, { quelle: \"Bestätigungen\", gelesen: sicht.zustand !== \"nicht_gelesen\", um: sicht.standMs != null ? Math.floor(sicht.standMs / 60000) : null, kopie })}</div>", "        <div className=\"v2t-kopf\"><h3>{tt(MA_TEXTE.titel)}</h3>{stand ? <span className=\"v2t-stand\">{tt(\"Stand\")} {stand}</span> : null}</div>"],
      ["        {kopie ? <KopieBand /> : null}<ArbeitsstandMarke stand={kopie ? \"kopie\" : \"real\"} />", "        {kopie ? <KopieBand /> : null}"],
      ["  }).daten, [w0, w1, b0, b1, name, meId, antraege, gelesen, online, lokal, standMs, zeit]);   // RECETTE-AN 18.12 : `.daten`, comme MaKopie (l'enveloppe de datenWahl faisait planter Heute)   // eslint-disable-line react-hooks/exhaustive-deps", "  }), [w0, w1, b0, b1, name, meId, antraege, gelesen, online, lokal, standMs, zeit]);   // eslint-disable-line react-hooks/exhaustive-deps"]
    ]);
    const a = basis(p).split("\n"), b = lies(p).split("\n").map((l) => (FREMD.has(l) ? FREMD.get(l) : l)).filter((l) => l !== null);
    expect(b.length).toBe(a.length);
    const diff = b.map((l, i) => (l === a[i] ? null : i)).filter((i) => i !== null);
    expect(diff).toHaveLength(2);
    expect(a[diff[0]]).toBe('import { V2T_CSS } from "./stil.js";');
    expect(b[diff[0]].startsWith(a[diff[0]] + ' import { maOptionenDazu } from "../maoptionen/MaOptionen.jsx";')).toBe(true);
    expect(a[diff[1]]).toBe("  return <>{el}<V2TerrainMa {...p} /></>;");
    expect(b[diff[1]].startsWith("  return <>{el}<V2TerrainMa {...p} />{maOptionenDazu(p)}</>;")).toBe(true);
    // MaHeute.jsx et App.jsx : le compte 1 les a changés depuis la pose l (pose m/n) ; ce banc garde ce qui est à NOUS : ma-optionen n'y
    // est pas monté (aucune mention), et le lot C2-MA-OPTIONEN (30e53ca546) ne les a pas touchés.
    const lot = execFileSync("git", ["show", "--name-only", "--format=", "30e53ca546"], { cwd: WURZEL, encoding: "utf8" }).split("\n");
    for (const q of ["src/modules/ma-design/MaHeute.jsx", "src/legacy/App.jsx"]) { expect(lies(q), q).not.toMatch(/maOptionen|maoptionen|MaOptionen/); expect(lot, q).not.toContain(q); }
  });
});
