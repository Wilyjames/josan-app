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
const TEILE = path.join(ANSICHT, "Teile.jsx");
const VORHER = path.join(ANSICHT, "Teile.vorher-ohne-id-1219.jsx");

// LISTE FERMÉE des blocs de la partie 2 dans Teile.jsx (« nachher » = avec le lot, « vorher » = sans).
export const BLOECKE = Object.freeze([
  { nachher: 'import { kennungText } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l\'octet) */ ', vorher: "" },
  { nachher: '<span className="v2e-id" title={v.id}>{kennungText(v.kurz)}</span>', vorher: '<span className="v2e-id" title={v.id}>{v.kurz}</span>' },
]);
export function ohneBloecke(quelle, bloecke = BLOECKE) {
  let out = quelle;
  for (const b of bloecke) {
    const n = out.split(b.nachher).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${JSON.stringify(b.nachher.slice(0, 60))}`);
    out = out.replace(b.nachher, () => b.vorher);
  }
  return out;
}

beforeAll(() => { fs.writeFileSync(VORHER, ohneBloecke(fs.readFileSync(TEILE, "utf8"))); });
afterAll(() => { try { fs.unlinkSync(VORHER); } catch { /* déjà effacé */ } });
afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("../Teile.jsx"); vi.doUnmock("../ohneIdNull.js"); vi.resetModules(); });

const kartenSatz = (echt, wert) => ({ ...ECRANS, ...(echt ? { [ECHT]: "an" } : {}), ...(wert === undefined ? {} : { [V2_OHNE_ID_NULL]: wert }) });
const VUES = ["lageKopf", "dossier", "krise", "wochenplan", "stadt", "mz", "block"];

async function alles(k, { vorher = false, mutant = null } = {}) {
  vi.resetModules();
  if (vorher) vi.doMock("../Teile.jsx", () => import(/* @vite-ignore */ VORHER));
  if (mutant) vi.doMock("../ohneIdNull.js", mutant);
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
  const T = vorher ? await import(/* @vite-ignore */ VORHER) : await import("../Teile.jsx");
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
// Le span de VerdiktBlock (Teile.jsx l.44) : « </b><span class="v2e-id" title="…">KENNUNG</span></div> ».
const BLOCK_SPAN = /(<\/b><span class="v2e-id" title="[^"]*">)([^<]*)(<\/span><\/div>)/g;
const ohneBlockText = (html) => html.replace(BLOCK_SPAN, "$1$3");
const blockTexte = (html) => [...html.matchAll(BLOCK_SPAN)].map((m) => m[2]);
const titel = (html) => [...html.matchAll(BLOCK_SPAN)].map((m) => m[1]);

const AUS_WERTE = [undefined, "aus", "AN", true, "", "ein"];

describe("0 · le « avant » : l'arbre moins la liste fermée", () => {
  it("chaque bloc trouvé exactement une fois ; l'avant ne parle plus du lot ; title={v.id} présent des deux côtés", () => {
    const q = fs.readFileSync(TEILE, "utf8"); const alt = ohneBloecke(q);
    for (const b of BLOECKE) expect(q.split(b.nachher).length - 1).toBe(1);
    expect(alt).not.toMatch(/ohneIdNull|kennungText/);
    expect(q.split("title={v.id}").length - 1).toBe(1); expect(alt.split("title={v.id}").length - 1).toBe(1);
  });
  it("contre-épreuve : un bloc DOUBLÉ ou ABSENT → NON PROUVÉ", () => {
    const q = fs.readFileSync(TEILE, "utf8");
    for (const b of BLOECKE) {
      expect(() => ohneBloecke(q + b.nachher)).toThrow(/NON PROUVÉ.*2 fois/);
      expect(() => ohneBloecke(q.replace(b.nachher, ""))).toThrow(/NON PROUVÉ.*0 fois/);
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
        if (!echt) expect(fuiten(sichtbar(jetzt.lageKopf), jetzt.verdikte).length).toBeGreaterThan(0);   // le haut de la Lage la montre
        if (process.env.OHNE_ID_ZAEHLUNG && w === undefined) {   // compte rendu : nombre de VerdiktBlock rendus par vue (noms et nombres seulement)
          const z = Object.fromEntries(VUES.map((v) => [v, blockTexte(jetzt[v]).length]));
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
      expect(fuiten(sichtbar(jetzt.lageKopf), jetzt.verdikte)).toEqual([]);
      expect(fuiten(sichtbar(jetzt.block), jetzt.verdikte)).toEqual([]);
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
    expect(fuiten(sichtbar(alt.lageKopf), alt.verdikte).length).toBeGreaterThan(0);
    expect(blockTexte(alt.block).filter(Boolean).length).toBeGreaterThan(0);
  });
  it("mutant AN qui garde la Kennung → fuite vue", async () => {
    const mut = await alles(kartenSatz(false, "an"), { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: (x) => x }) });
    expect(fuiten(sichtbar(mut.lageKopf), mut.verdikte).length).toBeGreaterThan(0);
  });
  it("mutant AUS qui efface la Kennung → différent de l'avant", async () => {
    const k = kartenSatz(false, undefined);
    const mut = await alles(k, { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: () => "" }) });
    const alt = await alles(k, { vorher: true });
    expect(mut.lageKopf).not.toBe(alt.lageKopf); expect(mut.block).not.toBe(alt.block);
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
