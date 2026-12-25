// ============================================================
//  C2-MA-OPTIONEN (compte 2, lot F15, 19.12) — concept 10.5 (l. 804) : « Verhinderung melden » et « Rückfrage stellen »
//  comme options directes de la carte MA, chacune par son geste réel (Anträge : q.onTab("antr") ; Team-Chat : q.onChat()).
//  ① clé AUS (absente, « aus », « AN », « true », vide, « ein ») : relais null ; carte terrain rendue à l'octet comme avant.
//  ② clé AN : deux options, mot + icône, chacune appelle le geste réel ; geste absent → désactivée avec la raison.
//  ③ vue empruntée (nurLesen) : rien.
//  ④ gardes : aucun motif d'absence affiché, pas de <select>, pas de px hors 1px, cibles ≥ 2.75rem, aucune écriture ;
//    hôte V2TerrainMa.jsx sans ligne ajoutée (2 lignes complétées), MaHeute.jsx et App.jsx : aucun commit du lot ne les touche (base calculée).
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
import { vorParcours } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js";    // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)
      // Z2 (23.12, AUS) : un commit d'avant n'a pas ses paires

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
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
  it("hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées ; MaHeute.jsx et App.jsx sans trace du lot", async () => {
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
    // R3 (C3-BANCS-R1) : plus de nombre de lignes écrit (131) — il rougissait dès qu'un autre lot ajoutait une ligne à l'hôte. Le lot
    // n'ajoute aucune ligne : bl.length === al.length ci-dessus, l'hôte sans les deux blocs ayant le même nombre de lignes que l'hôte testé.
    const diff = bl.map((l, i) => (l === al[i] ? null : i)).filter((i) => i !== null);
    expect(diff).toHaveLength(2);
    expect(al[diff[0]]).toBe('import { V2T_CSS } from "./stil.js";');
    // Plus de sha figé (C3-BANCS-R1) : l'ancienne assertion « les 2 lignes complétées existaient à 21031e1076 » faisait double emploi
    // avec la preuve ci-dessus (l'hôte SANS les deux blocs du lot, chacun trouvé exactement 1 fois sinon échec, a 0 trace et autant
    // de lignes). Ici : les deux lignes complétées, une fois les blocs retirés, sont EXACTEMENT les lignes d'avant le lot — la
    // première (import du CSS) est testée plus haut, la seconde est le retour d'origine ; toute autre modification est rouge.
    expect(al[diff[1]]).toBe("  return <>{el}<V2TerrainMa {...p} /></>;");
    expect(al[diff[1]]).toMatch(/^ {2}return <>\{el\}<V2TerrainMa \{\.\.\.p\} \/><\/>;/);
    const EPINGLES = ["src/modules/ma-design/MaHeute.jsx", "src/legacy/App.jsx"];
    for (const q of EPINGLES) expect(lies(q), q).not.toMatch(/maOptionen|MaOptionen|v2_ma_optionen/);
    // BASE CALCULÉE (C3-BANCS-R1, D2 de K-REVUE-4) — aucun sha figé. Ce que le banc prouve :
    //  ① histoire complète exigée : clone superficiel → NON PROUVÉ ; aucune modification non commitée de ces fichiers → NON PROUVÉ sinon ;
    //  ② LOT = commits non-fusion qui touchent maoptionen/ : pour chacun, MaHeute.jsx et App.jsx sont inchangés (parent → commit) et l'hôte
    //    V2TerrainMa.jsx garde autant de lignes (ajoutées = retirées) ;
    //  ③ FUSIONS qui changent maoptionen/ contre un parent PORTEUR du lot : le même diff ne touche ni MaHeute.jsx ni App.jsx ;
    //  ④ aucune trace du lot par son nom (plus haut), dans aucun des deux fichiers.
    // 25.12 (COORD : « 594 secondes, rends-le court ») : le banc relisait chaque commit de TOUS les autres lots qui touchait App.jsx ou MaHeute.jsx (3209 dans la
    // fenêtre, 3 à 6 appels git chacun, plus une liste à compléter à chaque train). Ces commits ne touchent pas le lot : ils ne peuvent rien dire de lui.
    // Il ne lit donc plus que l'histoire de maoptionen/ ; ce que les autres lots écrivent dans App.jsx est gardé par leurs propres listes fermées (vorParcours).
    const git = (...a) => execFileSync("git", a, { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
    const LOT_DIR = "src/modules/v2/ansicht/maoptionen";
    if (git("rev-parse", "--is-shallow-repository").trim() !== "false") throw new Error("NON PROUVÉ : clone superficiel (histoire incomplète)");
    expect(git("diff", "--name-only", "HEAD", "--", ...EPINGLES, p).trim(), "MaHeute.jsx / App.jsx / hôte non commités : lignes inattribuables (NON PROUVÉ)").toBe("");
    const lot = git("log", "--no-merges", "--format=%H", "--", LOT_DIR, `:(exclude)${LOT_DIR}/__tests__`).split("\n").filter(Boolean);
    // P7-LOHN 23.12 : le CODE du lot, comme pour les fusions plus bas — un commit qui ne complète que ce banc n'est pas un commit du lot ;
    // s'il touche App.jsx, la règle ④ (fenêtre) le juge.
    if (lot.length === 0) throw new Error("NON PROUVÉ : aucun commit du lot trouvé dans l'histoire");
    for (const c of lot) {
      let eltern;
      try { eltern = git("rev-parse", `${c}^`).trim(); } catch { throw new Error(`NON PROUVÉ : le commit ${c} du lot n'a pas de parent lisible`); }
      expect(git("diff", "--name-only", eltern, c, "--", ...EPINGLES).trim(), `commit ${c} du lot : MaHeute.jsx / App.jsx inchangés`).toBe("");
      // R3 : le lot n'ajoute aucune LIGNE à l'hôte (il en complète 2 : autant d'ajoutées que de retirées), calculé commit par commit
      for (const z of git("diff", "--numstat", eltern, c, "--", p).split("\n").filter(Boolean)) { const [plus, minus] = z.split("\t"); expect(plus, `commit ${c} du lot : lignes ajoutées à l'hôte = lignes retirées`).toBe(minus); }
    }
    const traegt = (rev) => { try { execFileSync("git", ["cat-file", "-e", `${rev}:${LOT_DIR}/MaOptionen.jsx`], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } };
    const fusionen = git("log", "--merges", "-m", "--format=%H", "--", LOT_DIR, `:(exclude)${LOT_DIR}/__tests__`).split("\n").filter(Boolean);
    for (const c of new Set(fusionen)) for (const par of git("rev-list", "--parents", "-n", "1", c).trim().split(" ").slice(1)) {
      if (!traegt(par) || !git("diff", "--name-only", par, c, "--", LOT_DIR, `:(exclude)${LOT_DIR}/__tests__`).trim()) continue;   // un parent sans le lot ne dit rien
      expect(git("diff", "--name-only", par, c, "--", ...EPINGLES).trim(), `NON PROUVÉ : la fusion ${c} (parent ${par}) touche MaHeute.jsx / App.jsx ET le lot dans le même diff`).toBe("");
    }
  }, 120000);
});
