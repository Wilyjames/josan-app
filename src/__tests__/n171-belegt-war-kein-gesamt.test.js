// ============================================================
//  16.08 · TEST 11 · DÉFAUT n°171 — « BELEGT (DATEIEN GESAMT) » N'ÉTAIT PAS
//  UN TOTAL.
//
//  Mesuré à l'écran, en production, le même jour et à deux endroits :
//     Speicher    → « 0 KB · BELEGT (DATEIEN GESAMT) », 0 LN, 0 AU, 0 Lohn
//     Datencenter → 1 document : « 📎 KRAFTSTOFF-ANFRAGEN · Anhang Anfrage ·
//                   Bahnhofstr. 5, 67346 Speyer · 14.08.26 · T4-MA-STORNO »
//
//  Un fichier existe, et l'écran qui prétend dire ce qui est stocké annonce
//  zéro. Le bouton « Alle empfangenen Uploads löschen » ne le voit pas
//  davantage : il est donc ni comptable, ni récupérable depuis cet écran.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `saveFile()` tient
//  DÉJÀ `state:fileindex` : la liste de tout ce qui a été stocké, alimentée
//  par la porte unique par où passent les SEIZE écrans qui déposent des
//  fichiers (matériel ×3, todo, verwaltung, demandes, carburant ×2, panneau
//  d'affichage, parc ×2, boîte de chantier, coordination, chat, LN, App).
//  Cet index a été posé le 23.07 pour la SAUVEGARDE, justement parce qu'il
//  n'existe aucune API de listage de clés. La vérité était là depuis trois
//  semaines ; l'inventaire regardait une liste écrite à la main de QUATRE
//  catégories.
//
//  RÉFÉRENCE : le Wortlaut du TEST 11 — « ce qui est stocké, où, et en quel
//  volume » et « les fichiers déposés (photos, PDF) sont comptés ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { saveFile, getFile } from "../lib/files.js";
import { sGet } from "../lib/storage.js";

/** L'ancien inventaire, tel qu'il vivait avant ce défaut : quatre listes
 *  écrites à la main. Rejoué pour prouver qu'il RATE bien un fichier. */
async function alterBestand(kategorien) {
  let tot = 0;
  for (const fid of kategorien) { const f = await getFile(fid); tot += f ? Math.round(f.data.length * 0.75) : 0; }
  return tot;
}
/** L'inventaire d'aujourd'hui : l'index de la porte unique, réuni avec ce
 *  que l'écran connaît déjà. Un id sans binaire ne compte pas. */
async function neuerBestand(kategorien) {
  const bekannt = new Set(kategorien.filter(Boolean));
  const index = await sGet("state:fileindex", []);
  let tot = 0, n = 0, sonstige = 0;
  for (const fid of [...new Set([...bekannt, ...(Array.isArray(index) ? index : [])])]) {
    const f = await getFile(fid); if (!f || !f.data) continue;
    tot += Math.round(f.data.length * 0.75); n++;
    if (!bekannt.has(fid)) sonstige++;
  }
  return { tot, n, sonstige };
}

const datei = (n) => ({ name: n, type: "image/jpeg", data: "x".repeat(4000) });

describe("n°171 · UNIT — l'index de la porte dit la vérité", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  afterEach(() => { setDemo(true); });

  it("① le défaut d'origine, REJOUÉ : la pièce jointe carburant échappe aux 4 catégories", async () => {
    await saveFile("ln-1", datei("nachweis.jpg"));        // catégorie connue
    await saveFile("kraft-1", datei("tankbeleg.jpg"));    // déposée par un AUTRE écran
    const kategorien = ["ln-1"];                          // ce que l'écran énumérait
    expect(await alterBestand(kategorien), "l'ancien inventaire ne voyait qu'un fichier")
      .toBe(3000);
    const neu = await neuerBestand(kategorien);
    expect(neu.n, "le nouvel inventaire compte les DEUX").toBe(2);
    expect(neu.tot).toBe(6000);
    expect(neu.sonstige, "et il sait dire combien viennent d'ailleurs").toBe(1);
  });

  it("② la porte unique inscrit CHAQUE fichier à l'index, quel que soit l'écran", async () => {
    for (const id of ["a", "b", "c"]) await saveFile(id, datei(id + ".pdf"));
    expect(await sGet("state:fileindex", [])).toEqual(["a", "b", "c"]);
  });

  it("③ un id dont le binaire n'existe plus ne se facture pas", async () => {
    await saveFile("da", datei("da.jpg"));
    // l'index n'est pas purgé quand un fichier est libéré : c'est voulu pour
    // la sauvegarde, mais l'inventaire ne doit pas compter un absent.
    MEM["state:fileindex"] = ["da", "verschwunden"];
    const neu = await neuerBestand([]);
    expect(neu.n).toBe(1);
    expect(neu.sonstige).toBe(1);
  });

  it("④ sans index du tout, l'inventaire ne casse pas — il retombe sur ce qu'il sait", async () => {
    await saveFile("ln-1", datei("x.jpg"));
    delete MEM["state:fileindex"];
    const neu = await neuerBestand(["ln-1"]);
    expect(neu.n).toBe(1);
    expect(neu.sonstige).toBe(0);
  });

  it("⑤ aucun fichier : zéro reste zéro, et personne n'invente un total", async () => {
    const neu = await neuerBestand([]);
    expect(neu).toEqual({ tot: 0, n: 0, sonstige: 0 });
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la porte, l'index et l'écran Speicher.
//  Sens 1 (porte -> écran) : ce que `saveFile` inscrit doit arriver dans le
//    total de l'écran, même venu d'un écran que l'inventaire ne connaît pas.
//  Sens 2 (écran -> porte) : le vrai App.jsx doit LIRE `state:fileindex`,
//    et ne plus se contenter de ses quatre listes.
//
//  ⚠ OUTIL (n°168) : sur App.jsx, retirer les commentaires de BLOC avale du
//  code — on ne retire donc que les commentaires de LIGNE.
// ------------------------------------------------------------
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");
const FILES = readFileSync(new URL("../lib/files.js", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

// TRAIN 41, 14.11.2026 — L'INVENTAIRE A DÉMÉNAGÉ. `messen` et `fmtB` vivaient dans App.jsx ;
// le commit bf3d9a1ad9 (« t41 5C-R1 · VERLAUF », bloc App.jsx l.14839–14976) a sorti SpeicherView
// vers src/modules/dateien/SpeicherView.jsx, et App.jsx n'en porte plus aucune occurrence. Le
// `toBeGreaterThan(-1)` ci-dessous a fait son travail : il a DIT que l'ancre avait disparu, au lieu
// de laisser passer une fenêtre vide. On le garde, on suit le code, et on borne aussi à droite.
const SPEICHER = readFileSync(new URL("../modules/dateien/SpeicherView.jsx", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

function messenKoerper() {
  const i = SPEICHER.indexOf("const messen=async()=>{");
  expect(i, "l'inventaire doit exister").toBeGreaterThan(-1);
  const f = SPEICHER.indexOf("const fmtB=", i);
  expect(f, "la borne droite de l'inventaire a disparu — la fenêtre irait jusqu'au bout du fichier")
    .toBeGreaterThan(i);
  return SPEICHER.slice(i, f);
}

describe("n°171 · KETTE — l'écran interroge la porte, plus une liste à la main", () => {
  it("⑥ l'inventaire lit l'index de tous les fichiers stockés", () => {
    const k = messenKoerper();
    expect(k, "l'index est la seule liste complète").toMatch(/sGet\("state:fileindex"/);
    expect(k, "un id sans binaire ne doit pas compter").toMatch(/if\(!f\|\|!f\.data\)continue/);
  });

  it("⑦ et il distingue ce qui vient des AUTRES écrans, au lieu de le taire", () => {
    const k = messenKoerper();
    expect(k).toMatch(/__sonstige/);
    expect(SPEICHER, "l'écran doit MONTRER ce compte").toMatch(/Dateien aus anderen Bereichen/);
    // et l'inventaire ne revient pas en double dans App.jsx, où il ne vit plus.
    expect(APP, "`messen` est revenu dans App.jsx — deux inventaires pour un seul écran")
      .not.toContain("const messen=async()=>{");
  });

  it("⑧ la porte unique tient bien l'index — c'est elle qui rend le compte possible", () => {
    expect(FILES).toMatch(/export async function saveFile\(/);
    // 03.09.2026, R21 (defauts ① et ②) : la clef n'est plus une chaine ecrite
    // en dur ici — elle vient de l'organe de l'invariant (`lib/fileindex.js`,
    // `FILEINDEX_KEY`), et l'ecriture passe par la porte serialisee
    // `sSeriell` au lieu d'un lire-modifier-ecrire dans un try/catch muet.
    // Ce que ce banc garde est INTACT : c'est bien `saveFile` qui tient
    // l'index, et un depot dont la ligne manque ne se dit plus « reussi ».
    expect(FILES).toMatch(/FILEINDEX_KEY/);
    expect(FILES).toMatch(/from "\.\/fileindex\.js"/);
    expect(FILES).toMatch(/sSeriell\(FILEINDEX_KEY/);
  });

  });
