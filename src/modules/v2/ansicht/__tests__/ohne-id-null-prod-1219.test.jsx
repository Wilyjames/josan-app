// ============================================================
//  concept:v2_ohne_id_null_1219 — HOTFIX PROD (K-OHNE-ID-NULL-PROD, ordre n°53, 19.12.2026). Partie « Kennung » seulement.
//  Banc sans sha, empreinte, fixture ni nombre figés. « Avant » = l'ARBRE MOINS UNE LISTE FERMÉE de blocs (mz/modell.js,
//  lage/modell.js, lage/V2LageVoll.jsx) : chaque bloc trouvé EXACTEMENT une fois (sinon « NON PROUVÉ »), écrit dans un fichier
//  voisin temporaire, branché par vi.doMock, effacé à la fin.
//  ① AUS (absente, « aus », « AN », true, "", « ein ») × echte_daten AUS/AN : Mein Zwilling (4 profils), Lage voll, le modèle
//     MZ et les objets de la Rechnung == avant, à l'octet ; l'écran d'avant MONTRE bien la Kennung (banc non vide).
//  ② AN : aucun « v2· », aucun id de verdict, aucune Kennung dans le TEXTE VISIBLE de MZ et de la Lage ; le balisage == avant
//     moins le texte des <span class="v2e-id"> ; objets de la Rechnung : « Baustelle X · Tag ».
//  ③ contre-épreuves ROUGES : mutant AN qui garde la Kennung ; mutant AUS qui l'efface ; bloc doublé/absent → NON PROUVÉ ;
//     l'écran d'avant en AN échoue au contrôle du texte visible.
//  ④ rendu statique (react-dom/server → fichier → file://, http(s) aborté) à 390 et 1280 : texte visible contrôlé.
//  ⑤ gardes : ohneIdNull.js pur ; épinglés et Teile.jsx hors de la liste des blocs.
//  Données de la copie (inventées, du dépôt).
//  ADAPTÉ AU TRAIN 5 (K-BANCS-PROD-T5, choix A, 19.12.2026) : le train porte le lot COMPLET (ohneIdNull.js : kennungText,
//  kennungTitel, ortStattKennung + la partie « null »). La liste fermée vise les blocs « Kennung » du TRAIN ; la partie « null »
//  (eigeneOhneProfil, dokumentUngelesen, postenOffenText) reste dans l'avant, des deux côtés : ce banc ne compare que la Kennung.
//  V2LageVoll (train) : kennungText(kennungTextOhne(v.kurz)) avec kennungText/kennungAttr de lagekomplett (autre clé, AUS ici).
//  ⑥ infobulle (D14 tranché par COORD3 pour le train) : clé AN → aucun title qui porte un id, une Kennung ou « v2· » ; SAUF
//     V2MeinZwilling.jsx (ÉPINGLÉ, 0 ligne) : son title={a.verdiktId} reste, déclaré, et le banc le constate (== avant, > 0).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_OHNE_ID_NULL, ohneIdNullAn, kennungText, ortStattKennung } from "../ohneIdNull.js";

// CHAÎNE DE PAIE COUPÉE EN AMONT (aucun module de paie chargé, aucun bouchon de paie) : seuls 2 modules NEUTRES des écrans
// mènent à la paie (graphe statique, fichiers neutres seulement lus) : lib/fixProfileSicht1216.js (V2MeinZwilling l.20,
// meineProfile : non appelé, le banc passe `profile`) et zwillingRegler/leitstandPremium/modell.js (V2LageVoll l.12,
// leitstandRechnen : appelé seulement par l'enveloppe V2LageVoll, jamais par LageVollAnsicht). Bouchons neutres qui LÈVENT
// s'ils sont appelés : ils ne changent donc pas le rendu ; même bouchon pour « jetzt » et « vorher ».
const NIE = (n) => () => { throw new Error(`bouchon neutre appelé : ${n}`); };
vi.mock("../../../../lib/fixProfileSicht1216.js", () => ({ meineProfile: NIE("meineProfile") }));
vi.mock("../../../zwillingRegler/leitstandPremium/modell.js", () => ({ leitstandRechnen: NIE("leitstandRechnen") }));

const ECHT = "concept:v2_echte_daten_1217";
const ANSICHT = path.resolve(__dirname, "..");
const WURZEL = path.resolve(ANSICHT, "../../../..");
const D = {
  mz: path.join(ANSICHT, "mz/modell.js"),
  lm: path.join(ANSICHT, "lage/modell.js"),
  lv: path.join(ANSICHT, "lage/V2LageVoll.jsx"),
};
const V = {
  mz: path.join(ANSICHT, "mz/.modell.vorher-ohne-id-1219.js"),
  lm: path.join(ANSICHT, "lage/.modell.vorher-ohne-id-1219.js"),
  lv: path.join(ANSICHT, "lage/.V2LageVoll.vorher-ohne-id-1219.jsx"),
};
const IMP_LV = 'import { kennungText as kennungTextOhne } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l\'octet) */ ';

// LISTE FERMÉE des blocs du lot (« nachher » = avec le lot, « vorher » = sans).
export const BLOECKE = Object.freeze({
  mz: [
    { nachher: 'import { ohneIdNullAn, eigeneOhneProfil, kennungText } from "../ohneIdNull.js";', vorher: 'import { ohneIdNullAn, eigeneOhneProfil } from "../ohneIdNull.js";' },
    { nachher: "verdiktId: v.id, kurz: kennungText(v.kurz), zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || \"\", team:", vorher: "verdiktId: v.id, kurz: v.kurz, zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || \"\", team:" },
    { nachher: "blick|${r.wer}`, verdiktId: v.id, kurz: kennungText(v.kurz),", vorher: "blick|${r.wer}`, verdiktId: v.id, kurz: v.kurz," },
  ],
  lm: [
    { nachher: 'import { ortStattKennung, dokumentUngelesen, postenOffenText } from "../ohneIdNull.js";', vorher: 'import { dokumentUngelesen, postenOffenText } from "../ohneIdNull.js";' },
    { nachher: ': ortStattKennung(v, `${v.kurz || v.id} · ${v.baustelle} · ${v.tag || ""}`.trim()))),', vorher: ': `${v.kurz || v.id} · ${v.baustelle} · ${v.tag || ""}`.trim())),' },
  ],
  lv: [
    { nachher: IMP_LV, vorher: "" },
    { nachher: '<span className="v2e-id" {...kennungAttr(v.id)}>{kennungText(kennungTextOhne(v.kurz))}</span>', vorher: '<span className="v2e-id" {...kennungAttr(v.id)}>{kennungText(v.kurz)}</span>' },
    { nachher: '<span className="v2e-id" {...kennungAttr(e.id)}>{kennungText(kennungTextOhne(e.kurz))}</span>', vorher: '<span className="v2e-id" {...kennungAttr(e.id)}>{kennungText(e.kurz)}</span>' },
  ],
});
// Ce que l'avant ne doit plus contenir, fichier par fichier (train : la partie « null » de ohneIdNull.js reste importée ;
// V2LageVoll garde kennungText de lagekomplett, l'autre clé).
const KENNUNG_REST = { mz: /kennungText|kennungTitel|ortStattKennung/, lm: /kennungText|kennungTitel|ortStattKennung/, lv: /ohneIdNull|kennungTextOhne|kennungTitel|ortStattKennung/ };
/** L'arbre moins la liste fermée : chaque bloc trouvé EXACTEMENT une fois, sinon NON PROUVÉ. */
export function ohneBloecke(quelle, bloecke) {
  let out = quelle;
  for (const b of bloecke) {
    const n = out.split(b.nachher).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${JSON.stringify(b.nachher.slice(0, 60))}`);
    out = out.replace(b.nachher, () => b.vorher);
  }
  return out;
}

beforeAll(() => {
  for (const k of Object.keys(D)) fs.writeFileSync(V[k], ohneBloecke(fs.readFileSync(D[k], "utf8"), BLOECKE[k]));
});
afterAll(() => { for (const k of Object.keys(V)) { try { fs.unlinkSync(V[k]); } catch { /* déjà effacé */ } } });
afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("../mz/modell.js"); vi.doUnmock("../lage/modell.js"); vi.doUnmock("../lage/V2LageVoll.jsx"); vi.doUnmock("../ohneIdNull.js"); vi.resetModules(); });

const PROFILE = [["chefin"], ["einsatzleiter", "fuhrpark", "unterkunft", "material"], ["statistiker"], ["fuhrpark"]];
const kartenSatz = (echt, wert) => ({ ...(echt ? { [ECHT]: "an" } : {}), ...(wert === undefined ? {} : { [V2_OHNE_ID_NULL]: wert }) });

/** Rend tout ce que le lot touche, avec la carte `k`, version « jetzt » (vrai arbre) ou « vorher » (arbre moins les blocs). */
async function alles(k, { vorher = false, mutant = null } = {}) {
  vi.resetModules();
  if (vorher) {
    vi.doMock("../mz/modell.js", () => import(/* @vite-ignore */ V.mz));
    vi.doMock("../lage/modell.js", () => import(/* @vite-ignore */ V.lm));
    vi.doMock("../lage/V2LageVoll.jsx", () => import(/* @vite-ignore */ V.lv));
  }
  if (mutant) vi.doMock("../ohneIdNull.js", mutant);
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
  const { V2MeinZwilling } = await import("../mz/V2MeinZwilling.jsx");
  const { LageVollAnsicht } = await import("../lage/V2LageVoll.jsx");
  const mzm = await import("../mz/modell.js");
  const lm = await import("../lage/modell.js");
  const { kopieVerdikte, KOPIE_JETZT } = await import("../lage/kopie.js");
  const quelle = { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "Mo 14.12.2026, 18:00", kopf: null, quellen: {} };
  const out = { verdikte: quelle.verdikte };
  out.mz = PROFILE.map((p) => r(h(V2MeinZwilling, { profile: p, jetzt: mzm.KOPIE_JETZT })));
  out.lage = r(h(LageVollAnsicht, { quelle, kette: null }));
  out.modell = PROFILE.map((p) => JSON.stringify(mzm.mzModell({ profile: p, verdikte: mzm.kopieVerdikte(), jetzt: mzm.KOPIE_JETZT, echt: true, gelesen: true })));
  out.objekte = JSON.stringify(lm.experte({ verdikte: quelle.verdikte, kopie: true, stand: "x" }).objekte);
  return out;
}

/** Le texte VISIBLE d'un balisage statique : sans <style>/<script>, sans attributs, entités décodées. */
export const sichtbar = (html) => html.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*>/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
/** Les fuites d'id dans un texte visible : « v2· », chaque id et chaque Kennung des verdicts. → liste (vide = propre). */
export function fuiten(text, verdikte) {
  const f = [];
  if (/v2·/.test(text)) f.push("v2·");
  for (const v of verdikte) {
    if (v.id && text.includes(String(v.id))) f.push(`id ${v.id}`);
    if (v.kurz && text.includes(String(v.kurz))) f.push(`kurz ${v.kurz}`);
  }
  return f;
}
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ohneIdSpans = (html) => html.replace(/(<span class="v2e-id"[^>]*>)[^<]*(<\/span>)/g, "$1$2");

const AUS_WERTE = [undefined, "aus", "AN", true, "", "ein"];

describe("0 · le « avant » : l'arbre moins la liste fermée", () => {
  it("chaque bloc est trouvé exactement une fois ; les fichiers « avant » ne parlent plus du lot", () => {
    for (const k of Object.keys(D)) {
      const q = fs.readFileSync(D[k], "utf8"); const alt = ohneBloecke(q, BLOECKE[k]);
      for (const b of BLOECKE[k]) expect(q.split(b.nachher).length - 1).toBe(1);
      expect(alt, k).not.toMatch(KENNUNG_REST[k]);
      expect(q.split("ohneIdNull.js").length - 1).toBe(1);
    }
  });
  it("contre-épreuve : un bloc DOUBLÉ ou ABSENT → NON PROUVÉ", () => {
    for (const k of Object.keys(D)) {
      const q = fs.readFileSync(D[k], "utf8");
      for (const b of BLOECKE[k]) {
        expect(() => ohneBloecke(q + b.nachher, BLOECKE[k])).toThrow(/NON PROUVÉ.*2 fois/);
        expect(() => ohneBloecke(q.replace(b.nachher, ""), BLOECKE[k])).toThrow(/NON PROUVÉ.*0 fois/);
      }
    }
  });
});

describe("① AUS : à l'octet (avant calculé à l'exécution)", () => {
  it("ohneIdNullAn faux pour toute valeur ≠ « an » ; fonctions = valeur reçue", () => {
    for (const w of AUS_WERTE) {
      schalterLeserSetzen(() => kartenSatz(false, w)); expect(ohneIdNullAn(), String(w)).toBe(false);
      expect(kennungText("v2·abcd")).toBe("v2·abcd"); expect(ortStattKennung({ baustelle: "Nord", tag: "Mo" }, "ALT")).toBe("ALT");
    }
    schalterLeserSetzen(() => ({ [V2_OHNE_ID_NULL]: "an" })); expect(ohneIdNullAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("carte illisible"); }); expect(ohneIdNullAn()).toBe(false);
  });
  for (const w of AUS_WERTE) {
    for (const echt of [false, true]) {
      it(`clé ${JSON.stringify(w) ?? "absente"} · echte_daten ${echt ? "AN" : "AUS"} : MZ ×4, Lage, modèle MZ, objets == avant`, async () => {
        const k = kartenSatz(echt, w);
        const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
        expect(jetzt.mz).toEqual(alt.mz); expect(jetzt.lage).toBe(alt.lage); expect(jetzt.modell).toEqual(alt.modell); expect(jetzt.objekte).toBe(alt.objekte);
        // banc non vide : l'écran d'avant montre la Kennung (copie, echte AUS) ; le modèle la porte (les deux)
        expect(jetzt.modell.join("")).toMatch(/v2·/);
        if (!echt) { expect(sichtbar(jetzt.lage)).toMatch(/v2·/); expect(jetzt.mz.some((x) => /v2·/.test(sichtbar(x)))).toBe(true); expect(jetzt.objekte).toMatch(/v2·/); }
      });
    }
  }
});

describe("② AN : aucune Kennung ni id technique dans le texte visible", () => {
  for (const echt of [false, true]) {
    it(`echte_daten ${echt ? "AN" : "AUS"} : MZ ×4 et Lage propres ; balisage == avant moins le texte des .v2e-id`, async () => {
      const k = kartenSatz(echt, "an");
      const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
      // vue par vue (soft : chaque vue rapporte son propre rouge ; train, K-BANCS-PROD-T5)
      jetzt.mz.forEach((html, i) => expect.soft(fuiten(sichtbar(html), jetzt.verdikte), `fuite mz ${PROFILE[i].join("+")}`).toEqual([]));
      expect.soft(fuiten(sichtbar(jetzt.lage), jetzt.verdikte), "fuite lage").toEqual([]);
      jetzt.mz.forEach((html, i) => expect(html).toBe(ohneIdSpans(alt.mz[i])));
      // Lage : == avant, moins le texte des .v2e-id, et (echte AUS) chaque objet de la Rechnung « Kennung · Baustelle · Tag » → « Baustelle X · Tag »
      let erwartet = ohneIdSpans(alt.lage); const ao = JSON.parse(alt.objekte), jo = JSON.parse(jetzt.objekte);
      ao.forEach((o, i) => { if (o === jo[i]) return; expect(erwartet.split(`<li>${esc(o)}</li>`).length - 1).toBe(1); erwartet = erwartet.replace(`<li>${esc(o)}</li>`, () => `<li>${esc(jo[i])}</li>`); });
      expect(jetzt.lage).toBe(erwartet);
      if (echt) expect(jo).toEqual(ao);
      for (const m of jetzt.modell) for (const a of [...JSON.parse(m).aufgaben || [], ...JSON.parse(m).imBlick || []]) expect(a.kurz).toBe("");
      if (!echt) {
        expect(JSON.parse(jetzt.objekte).every((o) => /^Baustelle /.test(o) && !/v2·/.test(o))).toBe(true);
        expect(fuiten(jetzt.objekte, jetzt.verdikte)).toEqual([]);
      }
    });
  }
});

describe("③ contre-épreuves ROUGES", () => {
  it("l'écran d'avant, clé AN : le contrôle du texte visible trouve la Kennung", async () => {
    const alt = await alles(kartenSatz(false, "an"), { vorher: true });
    expect(fuiten(sichtbar(alt.lage), alt.verdikte).length).toBeGreaterThan(0);
    expect(alt.mz.some((x) => fuiten(sichtbar(x), alt.verdikte).length > 0)).toBe(true);
  });
  it("mutant AN qui garde la Kennung → fuite vue", async () => {
    const mut = await alles(kartenSatz(false, "an"), { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: (k) => k, ortStattKennung: (_v, alt) => alt }) });
    expect(fuiten(sichtbar(mut.lage), mut.verdikte).length).toBeGreaterThan(0);
    expect(mut.mz.some((x) => fuiten(sichtbar(x), mut.verdikte).length > 0)).toBe(true);
  });
  it("mutant AUS qui efface la Kennung → différent de l'avant", async () => {
    const k = kartenSatz(false, undefined);
    const mut = await alles(k, { mutant: async () => ({ ...(await vi.importActual("../ohneIdNull.js")), kennungText: () => "" }) });
    const alt = await alles(k, { vorher: true });
    expect(mut.lage).not.toBe(alt.lage); expect(mut.mz).not.toEqual(alt.mz);
  });
});

describe("④ rendu statique 390 / 1280 (file://, http(s) aborté) : texte visible", () => {
  it("AN : 0 Kennung à 390 et 1280 ; AUS : la Kennung est visible (contre-épreuve)", async () => {
    const { chromium } = await import("playwright");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ohne-id-null-prod-"));
    const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));   // 23.12 : le Chromium de la machine d'abord
    const browser = await chromium.launch(PFAD ? { executablePath: PFAD } : {});
    try {
      const ergebnis = {};
      for (const [name, wert] of [["an", "an"], ["aus", undefined]]) {
        const a = await alles(kartenSatz(false, wert));
        const datei = path.join(dir, `${name}.html`);
        fs.writeFileSync(datei, `<!doctype html><meta charset="utf-8"><body>${a.mz.join("")}${a.lage}</body>`);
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
      if (process.env.OHNE_ID_BERICHT) fs.writeFileSync(process.env.OHNE_ID_BERICHT, JSON.stringify(ergebnis));   // compte rendu hors console (texte visible : seulement les fuites et la longueur)
    } finally {
      await browser.close();
      for (const f of ["an.html", "aus.html"]) { try { fs.unlinkSync(path.join(dir, f)); } catch { /* absent */ } }
      fs.rmdirSync(dir);
    }
  }, 60000);
});

describe("⑤ gardes", () => {
  it("ohneIdNull.js : pur (aucune écriture, aucun réseau, aucune paie), 0 px hors 1px, 0 lookbehind, 0 select", () => {
    const q = fs.readFileSync(path.join(ANSICHT, "ohneIdNull.js"), "utf8");
    expect(q).not.toMatch(/fetch\(|supabase|writeFile|localStorage|lohn/i);
    expect(q).not.toMatch(/\(\?<[=!]/); expect(q).not.toMatch(/<select/);
    expect(q.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    expect(q.match(/^import /gm)).toEqual(["import "]);
  });
  it("les blocs ne touchent ni un épinglé ni Teile.jsx", () => {
    const touche = Object.values(D).map((p) => path.relative(WURZEL, p));
    expect(touche).toEqual(["src/modules/v2/ansicht/mz/modell.js", "src/modules/v2/ansicht/lage/modell.js", "src/modules/v2/ansicht/lage/V2LageVoll.jsx"]);
    for (const p of touche) expect(p).not.toMatch(/V2MeinZwilling|MeinZwilling\.jsx|Teile\.jsx|App\.jsx|styles\.js/);
  });
});

// ⑥ INFOBULLE (D14, train 5, tranché par COORD3) : clé AN → aucun title qui porte un id, une Kennung ou « v2· » ; SAUF le fichier
// ÉPINGLÉ V2MeinZwilling.jsx (0 ligne permise) : ses spans .v2e-id gardent title={a.verdiktId} / title={b.verdiktId}. Déclaré.
const TITEL = /\btitle="([^"]*)"/g;
/** Les title (balisage statique) qui portent un id, une Kennung ou « v2· ». `ohnePin` : sans ceux des spans .v2e-id de l'épinglé. */
export function titelFuiten(html, verdikte, { ohnePin = false } = {}) {
  const quelle = ohnePin ? html.replace(/<span class="v2e-id" title="[^"]*">/g, '<span class="v2e-id">') : html;
  return [...quelle.matchAll(TITEL)].map((m) => m[1].replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&")).filter((t) => fuiten(t, verdikte).length);
}

describe("⑥ infobulle : clé AN, aucun title portant l'id (sauf V2MeinZwilling.jsx, épinglé, déclaré)", () => {
  for (const echt of [false, true]) {
    it(`echte_daten ${echt ? "AN" : "AUS"} : Lage 0 title d'id ; MZ hors épinglé 0 ; MZ épinglé == avant`, async () => {
      const k = kartenSatz(echt, "an");
      const jetzt = await alles(k); const alt = await alles(k, { vorher: true });
      expect(titelFuiten(jetzt.lage, jetzt.verdikte)).toEqual([]);
      jetzt.mz.forEach((html, i) => {
        expect(titelFuiten(html, jetzt.verdikte, { ohnePin: true }), `mz ${i}`).toEqual([]);
        expect(titelFuiten(html, jetzt.verdikte), `mz ${i} (épinglé)`).toEqual(titelFuiten(alt.mz[i], alt.verdikte));
      });
      if (!echt) expect(jetzt.mz.flatMap((html) => titelFuiten(html, jetzt.verdikte)).length, "épinglé : la déclaration porte sur des title réels").toBeGreaterThan(0);
    });
  }
  it("épinglé : V2MeinZwilling.jsx ne parle pas du lot (0 ligne) et garde ses 2 title={…verdiktId}", () => {
    const q = fs.readFileSync(path.join(ANSICHT, "mz/V2MeinZwilling.jsx"), "utf8");
    expect(q).not.toMatch(/ohneIdNull|kennungText|kennungTitel|K-OHNE-ID-NULL/);
    expect(q.match(/title=\{[ab]\.verdiktId\}/g)).toHaveLength(2);
  });
  it("contre-épreuve : kennungTitel = identité n'a pas de prise ici (Lage et MZ n'en appellent pas) — l'infobulle est prouvée dans prod2", () => {
    for (const k of Object.keys(D)) expect(fs.readFileSync(D[k], "utf8"), k).not.toMatch(/kennungTitel/);
  });
});
