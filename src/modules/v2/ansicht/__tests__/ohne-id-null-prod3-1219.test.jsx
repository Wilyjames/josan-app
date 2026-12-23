// ============================================================
//  concept:v2_ohne_id_null_1219 — HOTFIX PROD, PARTIE 3 (K-OHNE-ID-NULL-PROD, ordre n°58 de COORD2, 19.12.2026).
//  En prod concept:v2_warum_1218 et concept:v2_ecran_terrain_1217 sont AN : la Kennung « v2·xxxx » était visible dans
//  « Warum? » (warum/Warum.jsx l.79) et sur les cartes « Heute auf den Baustellen » (terrain/V2TerrainLeitung.jsx l.56).
//  Clé AN → texte vide ; le title au survol reste (D14). mz/modulWeg.js l.44 (title de ModulKnopf, écran Mein Zwilling seulement) :
//  pas dans ces écrans, non touché.
//  Banc sans sha, empreinte, fixture ni nombre figés. « Avant » = l'ARBRE MOINS UNE LISTE FERMÉE de 4 blocs (2 par fichier), chacun
//  trouvé EXACTEMENT une fois (sinon « NON PROUVÉ »), écrit dans un fichier voisin temporaire, branché par vi.doMock, effacé à la fin.
//  Vues : Warum OUVERT (arrivée par le vrai lien du cas : window.location.search = « ?v2fall=<fallLink(v)> », code réel, aucun
//  bouchon), Warum fermé, Terrain (V2TerrainLeitung, copie). Une vue est « couverte » si son AVANT montre ≥ 1 Kennung.
//  ① AUS (absente, « aus », « AN », true, "", « ein ») × echte_daten AUS/AN : chaque vue == avant, à l'octet.
//  ② AN : 0 « v2· », 0 id, 0 Kennung dans le texte visible de CHAQUE vue ; chaque vue == avant moins le texte de ses spans
//     .v2e-id ; title inchangé.
//  ③ contre-épreuves ROUGES : l'avant en AN fuit ; mutant kennungText = identité → fuite sur chaque vue couverte ; mutant AUS → ≠.
//  Données de la copie (inventées, du dépôt). Aucun module de paie dans la fermeture des 2 fichiers (graphe statique : 0) ; mêmes
//  bouchons neutres que les parties 1-2 par prudence (jamais appelés ici).
//  ADAPTÉ AU TRAIN (K-BANCS-PROD-T5, choix A, 19.12.2026) : liste fermée = blocs du TRAIN (import { kennungText, kennungTitel } ;
//  title={kennungTitel(…)}>{kennungText(…)}) ; mêmes assertions. D14 tranché par COORD3 pour le train : clé AN → l'infobulle PERD
//  l'id : « title inchangé » (prod) devient « title retiré » (②) ; ④ infobulle vue par vue + contre-épreuve kennungTitel = identité.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_OHNE_ID_NULL } from "../ohneIdNull.js";

const NIE = (n) => () => { throw new Error(`bouchon neutre appelé : ${n}`); };
vi.mock("../../../../lib/fixProfileSicht1216.js", () => ({ meineProfile: NIE("meineProfile") }));
vi.mock("../../../zwillingRegler/leitstandPremium/modell.js", () => ({ leitstandRechnen: NIE("leitstandRechnen") }));

const ECHT = "concept:v2_echte_daten_1217";
const ECRANS = { "concept:v2_warum_1218": "an", "concept:v2_ecran_terrain_1217": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
const ANSICHT = path.resolve(__dirname, "..");
const IMP = 'import { kennungText, kennungTitel } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l\'octet) */ ';
const DATEIEN = { Warum: "warum/Warum.jsx", V2TerrainLeitung: "terrain/V2TerrainLeitung.jsx" };
const QUELLE = (n) => path.join(ANSICHT, DATEIEN[n]);
const VORHER_DATEI = (n) => path.join(ANSICHT, DATEIEN[n].replace(/([^/]+)\.jsx$/, ".$1.vorher-ohne-id-1219.jsx"));   // 23.12 : nom avec un point devant — les bancs qui balaient src à ce moment-là (gate-sweep, flex-zeilen) ne lisent pas une copie provisoire

export const ALLE_BLOECKE = Object.freeze({
  Warum: [
    { nachher: IMP, vorher: "" },
    { nachher: '<span className="v2e-id" title={kennungTitel(v.id)}>{kennungText(baum.kurz)}</span>', vorher: '<span className="v2e-id" title={v.id}>{baum.kurz}</span>' },
  ],
  V2TerrainLeitung: [
    { nachher: IMP, vorher: "" },
    { nachher: '<span className="v2e-id" title={kennungTitel(k.id)}>{kennungText(k.kurz)}</span>', vorher: '<span className="v2e-id" title={k.id}>{k.kurz}</span>' },
  ],
});
export function ohneBloecke(quelle, bloecke) {
  let out = quelle;
  for (const b of bloecke) {
    const n = out.split(b.nachher).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${JSON.stringify(b.nachher.slice(0, 60))}`);
    out = out.replace(b.nachher, () => b.vorher);
  }
  return out;
}

beforeAll(() => { for (const n of Object.keys(DATEIEN)) fs.writeFileSync(VORHER_DATEI(n), ohneBloecke(fs.readFileSync(QUELLE(n), "utf8"), ALLE_BLOECKE[n])); });
afterAll(() => { for (const n of Object.keys(DATEIEN)) { try { fs.unlinkSync(VORHER_DATEI(n)); } catch { /* déjà effacé */ } } });
afterEach(() => { schalterLeserSetzen(null); for (const n of Object.keys(DATEIEN)) vi.doUnmock(`../${DATEIEN[n]}`); vi.doUnmock("../ohneIdNull.js"); vi.resetModules(); delete globalThis.window; });

const kartenSatz = (echt, wert) => ({ ...ECRANS, ...(echt ? { [ECHT]: "an" } : {}), ...(wert === undefined ? {} : { [V2_OHNE_ID_NULL]: wert }) });
const VUES = ["warumOffen", "warumZu", "terrain"];
const GEDECKT = ["warumOffen", "terrain"];

async function alles(k, { vorher = false, mutant = null } = {}) {
  vi.resetModules();
  if (vorher) for (const n of Object.keys(DATEIEN)) vi.doMock(`../${DATEIEN[n]}`, () => import(/* @vite-ignore */ VORHER_DATEI(n)));
  if (mutant) vi.doMock("../ohneIdNull.js", mutant);
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
  const { referenzVerdikte } = await import("../tranche172.js");
  const { fallLink } = await import("../warum/modell.js");
  const verdikte = referenzVerdikte(); const v = verdikte[0];
  const W = await import("../warum/Warum.jsx");
  const out = { verdikte };
  out.warumZu = r(h("div", null, W.warumDazu(v)));
  // arrivée par le vrai lien du cas (adresse.js lit window.location.search) : le « Warum? » s'ouvre sur ce verdict
  globalThis.window = { location: { search: `?v2fall=${encodeURIComponent(fallLink(v))}` } };
  try { out.warumOffen = r(h("div", null, W.warumDazu(v))); } finally { delete globalThis.window; }
  out.terrain = r(h((await import("../terrain/V2TerrainLeitung.jsx")).V2TerrainLeitung, {}));
  return out;
}

export const sichtbar = (html) => html.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*>/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
export function fuiten(text, verdikte) {
  const f = [];
  if (/v2·/.test(text)) f.push("v2·");
  for (const v of verdikte) {
    if (v.id && text.includes(String(v.id))) f.push(`id ${v.id}`);
    if (v.kurz && text.includes(String(v.kurz))) f.push(`kurz ${v.kurz}`);
  }
  return f;
}
// train (D14) : clé AN → le span perd son texte ET son title ; « $1$3$5 » = le span sans title ni texte.
const ID_SPAN = /(<span class="v2e-id")((?: title="[^"]*")?)(>)([^<]*)(<\/span>)/g;
const ohneIdText = (html) => html.replace(ID_SPAN, "$1$3$5");
const titel = (html) => [...html.matchAll(ID_SPAN)].map((m) => m[2]);
const TITEL = /\btitle="([^"]*)"/g;
const ID_MUSTER = /\bv2[-·.:][0-9a-z]/i;
/** Les title (balisage statique) qui portent un id, une Kennung ou « v2· » (verdicts de la copie, ou tout id « v2-… »). */
export const titelFuiten = (html, verdikte) => [...html.matchAll(TITEL)].map((m) => m[1].replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&")).filter((t) => fuiten(t, verdikte).length || ID_MUSTER.test(t));
const AUS_WERTE = [undefined, "aus", "AN", true, "", "ein"];

describe("0 · le « avant » : l'arbre moins la liste fermée", () => {
  it("chaque bloc trouvé exactement une fois ; l'avant ne parle plus du lot", () => {
    for (const n of Object.keys(DATEIEN)) {
      const q = fs.readFileSync(QUELLE(n), "utf8"); const alt = ohneBloecke(q, ALLE_BLOECKE[n]);
      for (const b of ALLE_BLOECKE[n]) expect(q.split(b.nachher).length - 1, n).toBe(1);
      expect(alt, n).not.toMatch(/ohneIdNull|kennungText|kennungTitel/);
      expect(q.split("ohneIdNull.js").length - 1, n).toBe(1);
    }
  });
  it("contre-épreuve : un bloc DOUBLÉ ou ABSENT → NON PROUVÉ", () => {
    for (const n of Object.keys(DATEIEN)) {
      const q = fs.readFileSync(QUELLE(n), "utf8");
      for (const b of ALLE_BLOECKE[n]) {
        expect(() => ohneBloecke(q + b.nachher, ALLE_BLOECKE[n])).toThrow(/NON PROUVÉ.*2 fois/);
        expect(() => ohneBloecke(q.replace(b.nachher, ""), ALLE_BLOECKE[n])).toThrow(/NON PROUVÉ.*0 fois/);
      }
    }
  });
});

describe("① AUS : à l'octet (avant calculé à l'exécution)", () => {
  for (const w of AUS_WERTE) {
    for (const echt of [false, true]) {
      it(`clé ${JSON.stringify(w) ?? "absente"} · echte_daten ${echt ? "AN" : "AUS"} : ${VUES.join(", ")} == avant`, async () => {
        const k = kartenSatz(echt, w);
        const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
        for (const v of VUES) expect(jetzt[v], v).toBe(alt[v]);
        if (!echt) for (const v of GEDECKT) expect(fuiten(sichtbar(jetzt[v]), jetzt.verdikte).length, v).toBeGreaterThan(0);   // chaque vue couverte MONTRE la Kennung avant
        if (process.env.OHNE_ID_ZAEHLUNG && w === undefined) {
          const z = Object.fromEntries(VUES.map((v) => [v, { spans: [...jetzt[v].matchAll(ID_SPAN)].length, fuiten: fuiten(sichtbar(jetzt[v]), jetzt.verdikte).length }]));
          fs.appendFileSync(process.env.OHNE_ID_ZAEHLUNG, `echte ${echt ? "AN" : "AUS"} ${JSON.stringify(z)}\n`);
        }
      });
    }
  }
});

describe("② AN : plus de Kennung dans Warum et Terrain", () => {
  for (const echt of [false, true]) {
    it(`echte_daten ${echt ? "AN" : "AUS"} : 0 fuite sur chaque vue ; == avant moins le texte des .v2e-id ; title retiré (D14 train)`, async () => {
      const k = kartenSatz(echt, "an");
      const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
      for (const v of VUES) expect.soft(fuiten(sichtbar(jetzt[v]), jetzt.verdikte), `fuite ${v}`).toEqual([]);
      for (const v of VUES) {
        expect(jetzt[v], v).toBe(ohneIdText(alt[v]));
        expect(titel(jetzt[v]).filter(Boolean), v).toEqual([]);   // D14 (train, COORD3) : clé AN → plus de title sur les .v2e-id
      }
    });
  }
});

describe("③ contre-épreuves ROUGES", () => {
  it("l'avant, clé AN : chaque vue couverte montre la Kennung", async () => {
    const alt = await alles(kartenSatz(false, "an"), { vorher: true });
    for (const v of GEDECKT) expect(fuiten(sichtbar(alt[v]), alt.verdikte).length, v).toBeGreaterThan(0);
  });
  it("mutant AN (kennungText = identité) → fuite sur CHAQUE vue couverte", async () => {
    const mut = await alles(kartenSatz(false, "an"), { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: (x) => x }) });
    for (const v of GEDECKT) expect(fuiten(sichtbar(mut[v]), mut.verdikte).length, v).toBeGreaterThan(0);
  });
  it("mutant AUS (kennungText = \"\") → différent de l'avant sur chaque vue couverte", async () => {
    const k = kartenSatz(false, undefined);
    const mut = await alles(k, { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: () => "" }) });
    const alt = await alles(k, { vorher: true });
    for (const v of GEDECKT) expect(mut[v], v).not.toBe(alt[v]);
  });
});

describe("④ infobulle (D14 train) : clé AN, aucun title portant l'id", () => {
  for (const echt of [false, true]) {
    it(`echte_daten ${echt ? "AN" : "AUS"} : chaque vue 0 title d'id ; chaque vue couverte en montrait avant`, async () => {
      const k = kartenSatz(echt, "an");
      const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
      for (const v of VUES) expect.soft(titelFuiten(jetzt[v], jetzt.verdikte), `title ${v}`).toEqual([]);
      if (!echt) for (const v of GEDECKT) expect(titelFuiten(alt[v], alt.verdikte).length, `couverture title ${v}`).toBeGreaterThan(0);
    });
  }
  it("AUS : le title porte l'id comme avant (octet : ①)", async () => {
    const jetzt = await alles(kartenSatz(false, undefined));
    for (const v of GEDECKT) expect(titelFuiten(jetzt[v], jetzt.verdikte).length, v).toBeGreaterThan(0);
  });
  it("contre-épreuve : mutant AN kennungTitel = identité → un title d'id revient sur CHAQUE vue couverte", async () => {
    const mut = await alles(kartenSatz(false, "an"), { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungTitel: (x) => x }) });
    for (const v of GEDECKT) expect(titelFuiten(mut[v], mut.verdikte).length, v).toBeGreaterThan(0);
  });
});
