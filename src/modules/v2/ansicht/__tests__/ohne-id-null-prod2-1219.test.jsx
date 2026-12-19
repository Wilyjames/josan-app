// ============================================================
//  concept:v2_ohne_id_null_1219 — HOTFIX PROD, PARTIE 2 (K-OHNE-ID-NULL-PROD, ordre n°53, constat R2 de K-REVUE-2, 19.12.2026).
//  VerdiktBlock (Teile.jsx) écrivait la Kennung « v2·xxxx » (span.v2e-id) : clé AN → texte vide ; title={v.id} au survol reste (D14).
//  Banc sans sha, empreinte, fixture ni nombre figés. « Avant » = l'ARBRE MOINS UNE LISTE FERMÉE de 2 blocs de Teile.jsx, chacun
//  trouvé EXACTEMENT une fois (sinon « NON PROUVÉ »), écrit dans un fichier voisin temporaire, branché par vi.doMock, effacé à la fin.
//  Vues qui montent VerdiktBlock en prod, rendues ici avec leur clé d'écran AN : V2LageKopf (haut de la Lage), V2Dossier, V2Krise,
//  V2WochenplanBand, V2StadtSchicht, Mein Zwilling ; + VerdiktBlock seul.
//  ① AUS (absente, « aus », « AN », true, "", « ein ») × echte_daten AUS/AN : chaque vue == avant, à l'octet ; le haut de la Lage
//     d'avant MONTRE la Kennung (banc non vide).
//  ② AN : haut de la Lage : 0 « v2· », 0 id, 0 Kennung dans le texte visible ; chaque vue == avant moins le texte du span
//     .v2e-id de VerdiktBlock ; aucun span VerdiktBlock ne garde de texte ; le title au survol est inchangé.
//  ③ contre-épreuves ROUGES : l'avant en AN fuit ; mutant AN qui garde la Kennung ; mutant AUS qui l'efface ; bloc doublé/absent.
//  D1 (K-REVUE-2) : aussi V2Dossier l.32 et V2Krise l.35 (span .v2e-id hors VerdiktBlock) et V2WochenplanBand l.51 (« Dieselbe
//  Kennung wie in der Lage: … » : clé AN → la phrase entière disparaît). D2 : la fuite est contrôlée sur CHAQUE vue ; une vue
//  n'est déclarée couverte que si son AVANT montre au moins une Kennung. Wochenplan : ouvert par son état initial réel
//  (fallStart, le lien ?v2fall=) via un bouchon NEUTRE de warum/adresse.js (même bouchon avant/après). Stadt (useState(null),
//  ouverture au clic seulement, ni jsdom ni happy-dom dans le dépôt) et EchtAnsicht l.67/l.104 (données réelles) : NON PROUVÉ
//  par rendu, couverts par le seul composant VerdiktBlock (rendu seul ici).
//  ④ rendu statique (react-dom/server → fichier → file://, http(s) aborté) à 390 et 1280 du haut de la Lage : texte visible.
//  Données de la copie (inventées, du dépôt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_OHNE_ID_NULL } from "../ohneIdNull.js";

// CHAÎNE DE PAIE COUPÉE EN AMONT (aucun module de paie chargé, aucun bouchon de paie) : les mêmes 2 modules NEUTRES que la
// partie 1 (acceptés par K-REVUE-2) : lib/fixProfileSicht1216.js (meineProfile, non appelé : le banc passe `profile`) et
// zwillingRegler/leitstandPremium/modell.js (leitstandRechnen : V2LageKopf l.21 l'appelle DANS un try/catch → r = null, la
// branche « rien de mesuré » ; même bouchon pour « jetzt » et « vorher », la comparaison reste juste).
const NIE = (n) => () => { throw new Error(`bouchon neutre appelé : ${n}`); };
vi.mock("../../../../lib/fixProfileSicht1216.js", () => ({ meineProfile: NIE("meineProfile") }));
vi.mock("../../../zwillingRegler/leitstandPremium/modell.js", () => ({ leitstandRechnen: NIE("leitstandRechnen") }));

const ECHT = "concept:v2_echte_daten_1217";
const ECRANS = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_stadt_1217": "an", "concept:v2_ecran_mz_1217": "an" };
const ANSICHT = path.resolve(__dirname, "..");
const IMP = 'import { kennungText } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l\'octet) */ ';
const DATEIEN = { Teile: "Teile.jsx", V2Dossier: "V2Dossier.jsx", V2Krise: "V2Krise.jsx", V2WochenplanBand: "V2WochenplanBand.jsx" };
const QUELLE = (n) => path.join(ANSICHT, DATEIEN[n]);
const VORHER_DATEI = (n) => path.join(ANSICHT, `${n}.vorher-ohne-id-1219.jsx`);
const TEILE = QUELLE("Teile");

// LISTE FERMÉE des blocs de la partie 2 dans Teile.jsx (« nachher » = avec le lot, « vorher » = sans).
export const ALLE_BLOECKE = Object.freeze({
  Teile: [
    { nachher: IMP, vorher: "" },
    { nachher: '<span className="v2e-id" title={v.id}>{kennungText(v.kurz)}</span>', vorher: '<span className="v2e-id" title={v.id}>{v.kurz}</span>' },
  ],
  V2Dossier: [
    { nachher: IMP, vorher: "" },
    { nachher: '<span className="v2e-id" title={v.id}>{kennungText(v.kurz)}</span></span>)}</p>', vorher: '<span className="v2e-id" title={v.id}>{v.kurz}</span></span>)}</p>' },
  ],
  V2Krise: [
    { nachher: IMP, vorher: "" },
    { nachher: '<span className="v2e-id" title={b.id}>{kennungText(b.kurz)}</span>', vorher: '<span className="v2e-id" title={b.id}>{b.kurz}</span>' },
  ],
  V2WochenplanBand: [
    { nachher: 'import { ohneIdNullAn } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l\'octet) */ ', vorher: "" },
    { nachher: '{ohneIdNullAn() ? null : <p className="v2e-leise">{tt("Dieselbe Kennung wie in der Lage")}: <span className="v2e-id">{v.kurz}</span></p>}', vorher: '<p className="v2e-leise">{tt("Dieselbe Kennung wie in der Lage")}: <span className="v2e-id">{v.kurz}</span></p>' },
  ],
});
export const BLOECKE = ALLE_BLOECKE.Teile;
export function ohneBloecke(quelle, bloecke = BLOECKE) {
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
afterEach(() => { schalterLeserSetzen(null); for (const n of Object.keys(DATEIEN)) vi.doUnmock(`../${DATEIEN[n]}`); vi.doUnmock("../ohneIdNull.js"); vi.doUnmock("../warum/adresse.js"); vi.resetModules(); });

const kartenSatz = (echt, wert) => ({ ...ECRANS, ...(echt ? { [ECHT]: "an" } : {}), ...(wert === undefined ? {} : { [V2_OHNE_ID_NULL]: wert }) });
const VUES = ["lageKopf", "dossier", "krise", "wochenplan", "wochenplanOffen", "stadt", "mz", "block"];
// Vues COUVERTES par rendu : leur avant (clé AUS, copie) montre au moins une Kennung. NON PROUVÉ par rendu : stadt (voir en-tête).
const GEDECKT = ["lageKopf", "dossier", "krise", "wochenplanOffen", "mz", "block"];
// MZ : sa Kennung est déjà filtrée par la partie 1 (mz/modell.js, qui n'est PAS dans l'avant de ce banc) → hors des 2 contre-épreuves
// « avant AN fuit » et « mutant AUS » ici ; prouvé par le banc de la partie 1 (ohne-id-null-prod-1219).
const GEDECKT_P2 = GEDECKT.filter((v) => v !== "mz");

async function alles(k, { vorher = false, mutant = null } = {}) {
  vi.resetModules();
  if (vorher) for (const n of Object.keys(DATEIEN)) vi.doMock(`../${DATEIEN[n]}`, () => import(/* @vite-ignore */ VORHER_DATEI(n)));
  if (mutant) vi.doMock("../ohneIdNull.js", mutant);
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
  const T = await import("../Teile.jsx");
  const { referenzVerdikte } = await import("../tranche172.js");
  const verdikte = referenzVerdikte();
  const out = { verdikte };
  out.lageKopf = r(h((await import("../V2LageKopf.jsx")).V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
  out.dossier = r(h((await import("../V2Dossier.jsx")).V2Dossier, {}));
  out.krise = r(h((await import("../V2Krise.jsx")).V2Krise));
  out.wochenplan = r(h((await import("../V2WochenplanBand.jsx")).V2WochenplanBand));
  out.stadt = r(h((await import("../stadt/V2StadtSchicht.jsx")).V2StadtSchicht));
  const mzm = await import("../mz/modell.js");
  out.mz = r(h((await import("../mz/V2MeinZwilling.jsx")).V2MeinZwilling, { profile: ["chefin"], jetzt: mzm.KOPIE_JETZT }));
  out.block = r(h("div", null, verdikte.map((v) => h(T.VerdiktBlock, { key: v.id, v }))));
  out.wochenplanOffen = await wochenplanOffen(k, { vorher, mutant });
  return out;
}
/** Le Wochenplan ouvert sur son 1er verdict : l'état initial réel (`fallStart`, le lien ?v2fall=) rendu par un bouchon NEUTRE
 *  de warum/adresse.js (le reste du module tel quel) ; même bouchon pour « jetzt » et « vorher ». */
async function wochenplanOffen(k, { vorher = false, mutant = null } = {}) {
  vi.resetModules();
  if (vorher) for (const n of Object.keys(DATEIEN)) vi.doMock(`../${DATEIEN[n]}`, () => import(/* @vite-ignore */ VORHER_DATEI(n)));
  if (mutant) vi.doMock("../ohneIdNull.js", mutant);
  vi.doMock("../warum/adresse.js", async () => ({ ...(await vi.importActual("../warum/adresse.js")), fallStart: (paare) => (Array.isArray(paare) && paare[0] ? paare[0][0] : null) }));
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
  const html = r(h((await import("../V2WochenplanBand.jsx")).V2WochenplanBand));
  vi.doUnmock("../warum/adresse.js");
  return html;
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
// Le span de VerdiktBlock (Teile.jsx l.44) : « </b><span class="v2e-id" title="…">KENNUNG</span></div> ».
const BLOCK_SPAN = /(<\/b><span class="v2e-id" title="[^"]*">)([^<]*)(<\/span><\/div>)/g;
// D1 : Dossier l.32 « <span class="v2e-id" title="…">K</span></span> », Krise l.35 « …</span></p> », Wochenplan l.51 (phrase entière).
const DOSSIER_SPAN = /(<span class="v2e-id" title="[^"]*">)([^<]*)(<\/span><\/span>)/g;
const KRISE_SPAN = /(<p class="v2e-reihe"><span class="v2e-vd"[^>]*>(?:(?!<\/span>)[\s\S])*<\/span><span class="v2e-id" title="[^"]*">)([^<]*)(<\/span><\/p>)/g;
const WOCHE_SATZ = /<p class="v2e-leise">Dieselbe Kennung wie in der Lage: <span class="v2e-id">[^<]*<\/span><\/p>/g;
const ohneBlockText = (html) => html.replace(BLOCK_SPAN, "$1$3").replace(DOSSIER_SPAN, "$1$3").replace(KRISE_SPAN, "$1$3").replace(WOCHE_SATZ, "");
const blockTexte = (html) => [...html.matchAll(BLOCK_SPAN)].map((m) => m[2]);
const titel = (html) => [...html.matchAll(BLOCK_SPAN)].map((m) => m[1]);

const AUS_WERTE = [undefined, "aus", "AN", true, "", "ein"];

describe("0 · le « avant » : l'arbre moins la liste fermée", () => {
  it("chaque bloc trouvé exactement une fois ; l'avant ne parle plus du lot ; title={v.id} présent des deux côtés", () => {
    for (const n of Object.keys(DATEIEN)) {
      const q = fs.readFileSync(QUELLE(n), "utf8"); const alt = ohneBloecke(q, ALLE_BLOECKE[n]);
      for (const b of ALLE_BLOECKE[n]) expect(q.split(b.nachher).length - 1, n).toBe(1);
      expect(alt, n).not.toMatch(/ohneIdNull|kennungText/);
      expect(q.split("ohneIdNull.js").length - 1, n).toBe(1);
    }
    const q = fs.readFileSync(TEILE, "utf8");
    expect(q.split("title={v.id}").length - 1).toBe(1); expect(ohneBloecke(q).split("title={v.id}").length - 1).toBe(1);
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
        expect(blockTexte(jetzt.block).length).toBe(jetzt.verdikte.length);
        expect(blockTexte(jetzt.block).every((t) => /^v2·/.test(t))).toBe(true);   // banc non vide : VerdiktBlock écrit la Kennung
        if (!echt) for (const v of GEDECKT) expect(fuiten(sichtbar(jetzt[v]), jetzt.verdikte).length, v).toBeGreaterThan(0);   // D2 : chaque vue couverte MONTRE la Kennung avant
        if (process.env.OHNE_ID_ZAEHLUNG && w === undefined) {   // compte rendu : VerdiktBlock rendus et fuites visibles par vue (noms et nombres seulement)
          const z = Object.fromEntries(VUES.map((v) => [v, { bloecke: blockTexte(jetzt[v]).length, fuiten: fuiten(sichtbar(jetzt[v]), jetzt.verdikte).length }]));
          fs.appendFileSync(process.env.OHNE_ID_ZAEHLUNG, `echte ${echt ? "AN" : "AUS"} ${JSON.stringify(z)}\n`);
        }
      });
    }
  }
});

describe("② AN : plus de Kennung dans VerdiktBlock", () => {
  for (const echt of [false, true]) {
    it(`echte_daten ${echt ? "AN" : "AUS"} : haut de la Lage propre ; chaque vue == avant moins le texte du span VerdiktBlock ; title inchangé`, async () => {
      const k = kartenSatz(echt, "an");
      const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
      for (const v of VUES) expect.soft(fuiten(sichtbar(jetzt[v]), jetzt.verdikte), `fuite ${v}`).toEqual([]);   // D2 : TOUTES les vues (soft : chaque vue rapporte son propre rouge)
      if (!echt) expect(alt.wochenplanOffen).toMatch(/Dieselbe Kennung wie in der Lage: /);
      expect(jetzt.wochenplanOffen).not.toMatch(/Dieselbe Kennung wie in der Lage:/);   // D1 : pas de phrase qui finit sur « Lage: »
      for (const v of VUES) {
        expect(jetzt[v], v).toBe(ohneBlockText(alt[v]));
        expect(blockTexte(jetzt[v]).filter(Boolean), v).toEqual([]);
        expect(titel(jetzt[v]), v).toEqual(titel(alt[v]));   // D14 : le title au survol reste
      }
      expect(blockTexte(jetzt.block).length).toBe(jetzt.verdikte.length);
    });
  }
});

describe("③ contre-épreuves ROUGES", () => {
  it("l'avant, clé AN : le haut de la Lage montre la Kennung", async () => {
    const alt = await alles(kartenSatz(false, "an"), { vorher: true });
    for (const v of GEDECKT_P2) expect(fuiten(sichtbar(alt[v]), alt.verdikte).length, v).toBeGreaterThan(0);
    expect(blockTexte(alt.block).filter(Boolean).length).toBeGreaterThan(0);
  });
  it("mutant AN qui garde la Kennung (kennungText = identité) → fuite vue sur CHAQUE vue couverte", async () => {
    const mut = await alles(kartenSatz(false, "an"), { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: (x) => x }) });
    for (const v of GEDECKT) expect(fuiten(sichtbar(mut[v]), mut.verdikte).length, v).toBeGreaterThan(0);
  });
  it("mutant AN de Wochenplan (ohneIdNullAn = faux, kennungText intact) → la phrase « …Lage: » revient", async () => {
    const mut = await wochenplanOffen(kartenSatz(false, "an"), { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), ohneIdNullAn: () => false }) });
    expect(mut).toMatch(/Dieselbe Kennung wie in der Lage: <span class="v2e-id">v2·/);
  });
  it("mutant AUS qui efface la Kennung → différent de l'avant", async () => {
    const k = kartenSatz(false, undefined);
    const mut = await alles(k, { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: () => "" }) });
    const alt = await alles(k, { vorher: true });
    for (const v of GEDECKT_P2) expect(mut[v], v).not.toBe(alt[v]);
  });
});

describe("④ rendu statique 390 / 1280 du haut de la Lage (file://, http(s) aborté)", () => {
  it("AN : 0 Kennung ; AUS : la Kennung est visible (contre-épreuve)", async () => {
    const { chromium } = await import("playwright");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ohne-id-null-prod2-"));
    const browser = await chromium.launch();
    try {
      const ergebnis = {};
      for (const [name, wert] of [["an", "an"], ["aus", undefined]]) {
        const a = await alles(kartenSatz(false, wert));
        const datei = path.join(dir, `${name}.html`);
        // <details> ouvert : les VerdiktBlock du haut de la Lage sont dans le texte visible
        fs.writeFileSync(datei, `<!doctype html><meta charset="utf-8"><body>${a.lageKopf.replace(/<details data-v2-verdikte=""/g, '<details open="" data-v2-verdikte=""')}</body>`);
        for (const breite of [390, 1280]) {
          const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
          const page = await ctx.newPage(); let abgebrochen = 0;
          await page.route(/^https?:/, (route) => { abgebrochen++; return route.abort(); });
          await page.goto("file://" + datei);
          const text = await page.evaluate(() => document.body.innerText);
          ergebnis[`${name}-${breite}`] = { fuiten: fuiten(text, a.verdikte), laenge: text.length, abgebrochen };
          await ctx.close();
        }
      }
      for (const b of [390, 1280]) {
        expect(ergebnis[`an-${b}`].fuiten).toEqual([]); expect(ergebnis[`an-${b}`].laenge).toBeGreaterThan(200);
        expect(ergebnis[`aus-${b}`].fuiten.length).toBeGreaterThan(0);
      }
      if (process.env.OHNE_ID_BERICHT) fs.writeFileSync(process.env.OHNE_ID_BERICHT, JSON.stringify(ergebnis));
    } finally {
      await browser.close();
      for (const f of ["an.html", "aus.html"]) { try { fs.unlinkSync(path.join(dir, f)); } catch { /* absent */ } }
      fs.rmdirSync(dir);
    }
  }, 60000);
});
