// ============================================================
//  PERF 05.11.2026 · DIAGNOSE — LES REGISTRES SERVIS SANS CE QUE L'APP
//  NE LIT JAMAIS (scripts/lib/register-projektion.mjs, plugin de build).
//
//  Mesuré (Chromium, CPU ×4, Fast 3G, zstd niveau 3 = ce que sert
//  Cloudflare, les deux morceaux en parallèle, médiane de 5) :
//  transfert 415 552 → 392 379 o, ouverture à froid 2 720 → 2 590 ms.
//  Bruts : gate-sweep 2 469 908 → 2 380 966 o, seiten-abdeckung
//  1 678 110 → 1 440 702 o.
//
//  « Servi » = ce que le plugin rend pour le TEXTE de chaque fichier (son
//  transform), relu en JSON.
//  ① le module que le BUILD sert pour chaque registre chargé par
//    registerLaden ne porte plus les champs de la liste noire ;
//  ② l'écran rend, octet pour octet, le même HTML avec le registre complet
//    et avec le registre servi :
//    · la Tafel entière, chargée par registerLaden ;
//    · GateSweep dans chaque vue de ces familles : contrôle × colonne × état,
//      sans module ; chaque module seul ; module × colonne × état ; module ×
//      contrôle ;
//    · SeitenAbdeckung : colonne × état ; chaque profil, chaque résultat,
//      chaque paire (profil, résultat) présente ; et chacun de ces filtres ×
//      colonne × état ;
//    · le détail de CHAQUE porte et de CHAQUE fonction ;
//    · la vue combinée (le tableau d'un module, ou d'une paire, et le détail
//      ouvert de sa première ligne), une par module et une par paire.
//    Les familles, et chaque compte qu'en tire un test, se calculent sur le
//    registre au moment du test : rien n'y est écrit en dur, et la chaîne
//    peut régénérer le Gate Sweep ou la Seiten-Abdeckung (une porte, une
//    fonction de plus ou de moins) sans que ce banc rougisse pour un compte.
//    Chaque paire de dimensions du filtre y est jouée, la troisième à sa
//    valeur d'ouverture. Et chaque ligne s'y montre dans chaque MODE où elle
//    se dessine — une porte selon la colonne (code, banc, écran) ou, un
//    contrôle choisi, selon ce contrôle (ses trois colonnes) ; une fonction
//    selon la colonne de ses suites (banc, écran) : le banc le calcule par
//    le filtre de l'app, et vérifie sur chaque rendu que le tableau montre
//    ces lignes-là, dans cet ordre (les MAX_ZEILEN premières, lues à leur
//    cellule en gras : la porte, la fonction). Vérifié : chaque porte se
//    montre dans chacun de ses modes (un module tient sous MAX_ZEILEN ; s'il
//    la dépassait, ce test le dirait) ; et une fonction que les vues
//    comparées ne montrent pas dans un mode, AUCUN état du filtre de l'app ne
//    l'y montre (le banc les parcourt tous) — ce sont exactement celles qui
//    viennent après les MAX_ZEILEN premières de leur état le plus étroit
//    (leur profil, leur résultat, la colonne, leur état dans la colonne),
//    calculées sur le registre (au 06.11 : 25 fonctions, en colonne écran).
//    Comment, sans payer deux fois : un détail se rend sous un filtre
//    qu'aucune ligne ne remplit — le détail entier, sans tableau. Dans le
//    code d'aujourd'hui, le tableau ne lit le détail ouvert que dans un
//    onClick, que le rendu n'écrit pas, et le détail ne dépend pas du filtre
//    (`offen` se cherche dans TOUTES les lignes) : la vue combinée de
//    l'ancienne boucle (le tableau d'un module ou d'une paire ET le détail
//    d'une de ses lignes) est la vue de son tableau (comparée) où s'insère,
//    avant le tableau, le bloc du détail (comparé). Ce test le VÉRIFIE sur
//    une vue combinée par module et par paire (le détail ouvert sur leur
//    première ligne), pas sur chaque ligne : un code qui ferait dépendre une
//    rangée du détail ouvert ne serait vu ici que dans ces vues-là (le banc
//    des lecteurs le déclare dans « Non couvert, à dessein »).
//    Le React du rendu est celui que le build sert, de PRODUCTION (le
//    premier test le vérifie) : celui de développement, que vitest chargeait,
//    crée une pile (une Error) par élément rendu, et coûtait ici 6 à 7 fois
//    plus (mesuré le 05.11). Le HTML est le même ; seul le coût change.
//  ③ la diagnose ⑥ (le chemin de DiagnoseView) rend la même chose ;
//  ④ les fichiers sources restent entiers, et les bancs (vitest) les lisent
//    entiers : la projection ne s'applique qu'au build.
//  Ce que ② ne voit pas : ce qui ne change pas le HTML rendu — p. ex. une
//  lecture dans un rappel que React n'appelle qu'au client (un gestionnaire
//  comme onClick ou onChange, un effet, le comparateur d'un memo, une ref),
//  une écriture dans le registre faite depuis l'un d'eux, une lecture dans
//  une branche que les données d'aujourd'hui ne jouent pas — et ce qui ne
//  change que la vue combinée d'une ligne autre que la première de son
//  module ou de sa paire. Il ne rend que les registres du jour : une règle
//  du plugin qui dépend d'une valeur qu'ils ne portent pas n'y change rien.
//  Les lecteurs eux-mêmes (ce que l'app lit survit-il à la projection ?),
//  et les évasions connues, nommées dans « NON COUVERT, À DESSEIN » :
//  src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx.
//
//  MESURÉ le 06.11 (tour 4 ; le code des tests n'a pas changé depuis), joué
//  seul (--maxWorkers=1), sur 4 cœurs partagés avec d'autres sessions
//  (charge notée avant chaque passage). « tests » = la somme que vitest
//  compte pour les tests ; « mur » = la commande npx vitest entière. Même
//  série que le message du commit, qui y ajoute deux passages du tour 5 ;
//  chaque test, ms, dans ce message.
//  · Normal, charge 9,5 puis 9,1. 0da0cce40 (l'ancien ② : React de
//    développement, chaque détail sous le tableau de son module ou de sa
//    paire) : ② GateSweep 13,5 / 11,6 s, ② SeitenAbdeckung 13,0 / 13,8 s ;
//    tests 27,5 / 26,3 s, mur 35,5 / 31,7 s. Ce banc : le plus long test
//    1,6 / 1,5 s (② GateSweep · module × colonne × état) ; ② GateSweep en
//    six tests 6,6 / 6,7 s, ② SeitenAbdeckung en deux 1,9 / 1,9 s ; tests
//    9,5 / 9,5 s, mur 15,2 / 14,9 s.
//  · Quota CPU (cgroup) de 38 % d'un cœur, celui des tours 3 et des revues,
//    charge 9,4 puis 12,2. 0da0cce40 : ② GateSweep 46,5 s,
//    ② SeitenAbdeckung 56,1 s, mur 119,7 s. Ce banc : le plus long test
//    4,0 / 4,1 s ; ② GateSweep 17,1 / 16,7 s, ② SeitenAbdeckung
//    5,2 / 6,1 s ; tests 24,7 / 25,2 s, mur 38,9 / 39,2 s.
//  · Quota de 17 % d'un cœur, charge 6,4 puis 3,8 : là, l'ancien ② dépasse
//    son délai de 120 s, comme chez la coordinatrice (revue du train 18) —
//    0da0cce40 : ② GateSweep 220,5 s, ② SeitenAbdeckung 292,3 s, rouges
//    tous deux. Ce banc : le plus long test 10,0 s ; ② GateSweep 42,2 s en
//    tout, ② SeitenAbdeckung 13,5 s ; tests 61,6 s, mur 96,2 s.
//  Sous 30 s dans les deux quotas : CHAQUE TEST pris seul, et
//  ② SeitenAbdeckung entier (ses deux tests). Pas le fichier (mur 39 s,
//  puis 96 s), ni, à 17 %, ② GateSweep entier (42 s). Chez la
//  coordinatrice, on ne l'a pas mesuré : le quota de 17 % l'estime.
// ============================================================
import { describe, it, expect, vi } from "vitest";

// ------------------------------------------------------------
//  LE REACT DE PRODUCTION. NODE_ENV vaut « production » le temps que React
//  se charge (imports statiques ci-dessous), puis reprend sa valeur AVANT
//  le premier module de l'app : ils sont tous chargés par import() plus
//  bas. Le runtime JSX de développement, que vitest compile dans les .jsx
//  de l'app, est redirigé vers celui de production.
// ------------------------------------------------------------
const PROD = vi.hoisted(() => {
  const env = globalThis.process.env.NODE_ENV;
  globalThis.process.env.NODE_ENV = "production";
  return { env, jsx: null, aufrufe: 0 };
});
vi.mock("react/jsx-dev-runtime", () => ({
  Fragment: Symbol.for("react.fragment"),
  jsxDEV: (type, props, key) => { PROD.aufrufe++; return PROD.jsx(type, props, key); },
}));
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as JSX_PROD from "react/jsx-runtime";
import "react-dom";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import process from "node:process";
import GATE from "../../diagnose/gate-sweep.json";
import ABDECKUNG from "../../diagnose/seiten-abdeckung.json";
import {
  registerProjektionPlugin, gateProjektion, abdeckungProjektion,
  GATE_WURZEL_WEG, GATE_TOR_WEG, ZELLE_WEG, ABDECKUNG_WURZEL_WEG, ZEILE_WEG, FOLGE_ZELLE_WEG, QUELLE_WEG,
} from "../../../scripts/lib/register-projektion.mjs";
PROD.jsx = JSX_PROD.jsx;
process.env.NODE_ENV = PROD.env;
const { GateSweep, SeitenAbdeckung } = await import("../../modules/diagnose/components/GateSweepTafel.jsx");
const { staendeFuer, toreFiltern, funktionenFiltern, funktionZustand } = await import("../../modules/diagnose/registerSpalten.js");
const { diagnoseDaten, aktionenFuerDiagnose, aktionenQuelleFuerDiagnose } = await import("../../modules/diagnose/sammler.js");
const { diagnose } = await import("../../lib/diagnose.js");

const ROOT = process.cwd();
const LOADER = readFileSync(join(ROOT, "src/modules/diagnose/registerLaden.js"), "utf8");
/** Les fichiers que registerLaden charge, lus dans son propre texte. */
const geladen = [...LOADER.matchAll(/import\("\.\.\/\.\.\/(diagnose\/[\w-]+\.json)"\)/g)].map((m) => join(ROOT, "src", m[1]));
const GATE_DATEI = join(ROOT, "src/diagnose/gate-sweep.json");
const ABDECKUNG_DATEI = join(ROOT, "src/diagnose/seiten-abdeckung.json");

/** Ce que le build sert pour un fichier : le plugin, appliqué à son texte. */
function gebaut(datei) {
  const p = registerProjektionPlugin();
  expect(p.apply, "le build seulement : les bancs lisent les fichiers entiers").toBe("build");
  const r = p.transform(readFileSync(datei, "utf8"), datei);
  expect(r, `le plugin projette ${datei}`).toBeTruthy();
  return JSON.parse(r.code);
}
/** Les deux registres servis, construits au premier test qui les demande (`-t` compris). */
let SERVI = null;
const servi = () => SERVI || (SERVI = { gate: gebaut(GATE_DATEI), abdeckung: gebaut(ABDECKUNG_DATEI) });

const html = (el) => renderToStaticMarkup(el);
const keineSchluessel = (o, weg) => weg.filter((k) => o && typeof o === "object" && k in o);
/** Les fichiers de React EXÉCUTÉS. Le chargeur ESM de Node inscrit aussi au cache, sans les exécuter
 *  (loaded = false), les deux branches de `react/index.js` pour en lire les noms d'export. */
const reactDateien = () => {
  const req = createRequire(import.meta.url);
  return Object.keys(req.cache).filter((k) => /node_modules[\\/]react(-dom)?[\\/]cjs[\\/]/.test(k) && req.cache[k].loaded)
    .map((k) => k.split(/node_modules[\\/]/).pop().replace(/\\/g, "/"));
};

// ------------------------------------------------------------
//  ② LES VUES. Chaque famille est une liste de `start` (l'état d'ouverture
//  du composant) ; chaque vue se rend deux fois, registre complet puis
//  servi, et le HTML doit être le même.
// ------------------------------------------------------------
/** Un filtre qu'aucune ligne ne remplit : le détail seul, sans tableau. */
const NIEMAND = "\u0000niemand";
const SEP = "\u0001";
/** MAX_ZEILEN de GateSweepTafel.jsx (non exporté ; épinglé sur son texte plus bas). */
const MAX_ZEILEN = 120;
const TABELLE = `<div class="tbl-wrap"`;
/** Le bloc du détail dans un rendu : de son ouverture au mot qui dit que le filtre ne retient rien. */
const detailBlock = (h, auf, leer) => {
  const a = h.indexOf(auf);
  const b = h.indexOf(leer, a);
  expect(a, auf).toBeGreaterThan(0);
  expect(b, leer).toBeGreaterThan(a);
  expect(h.indexOf(auf, a + 1), "un seul détail").toBe(-1);
  return h.slice(a, b);
};
/** La vue d'un tableau où s'insère, juste avant le tableau, le bloc d'un détail. */
const mitDetail = (ansicht, block) => {
  const i = ansicht.indexOf(TABELLE);
  expect(i, "la vue a un tableau").toBeGreaterThan(0);
  expect(ansicht.indexOf(TABELLE, i + 1), "un seul tableau").toBe(-1);
  return ansicht.slice(0, i) + block + ansicht.slice(i);
};

const spaltenStaende = (spalten) => spalten.flatMap((spalte) => ["", ...staendeFuer(spalte)].map((stand) => ({ spalte, stand })));
/** Les vues des portes, par familles : chaque paire de dimensions du filtre (module, contrôle, colonne × état). */
function gateVues() {
  const sp = spaltenStaende(["code", "banc", "ecran"]);
  const module = [...new Set(GATE.tore.map((t) => t.modul))];
  return {
    sp, module,
    ohneModul: ["", ...GATE.kontrollen].flatMap((kontrolle) => sp.map((s) => ({ ...s, kontrolle }))),
    modul: module.map((modul) => ({ modul })),
    modulSpalte: module.flatMap((modul) => sp.map((s) => ({ modul, ...s }))),
    modulKontrolle: module.flatMap((modul) => GATE.kontrollen.map((kontrolle) => ({ modul, kontrolle }))),
  };
}
/** Les vues des fonctions : colonne × état ; chaque profil, résultat, paire présente ; chacun de ces filtres × colonne × état. */
function abdeckungVues() {
  const sp = spaltenStaende(["banc", "ecran"]);
  const profile = [...new Set(ABDECKUNG.zeilen.map((z) => z.profil))];
  const ergebnisse = [...new Set(ABDECKUNG.zeilen.map((z) => z.result))];
  const paare = [...new Map(ABDECKUNG.zeilen.map((z) => [`${z.profil}${SEP}${z.result}`, { profil: z.profil, ergebnis: z.result }])).values()];
  const filter = [...profile.map((profil) => ({ profil })), ...ergebnisse.map((ergebnis) => ({ ergebnis })), ...paare];
  return { sp, profile, ergebnisse, paare, spalte: sp, filter, filterSpalte: filter.flatMap((f) => sp.map((s) => ({ ...f, ...s }))) };
}
/** Le filtre de l'app (registerSpalten.js), tel que le composant l'appelle. */
const torFilter = (st) => toreFiltern(GATE.tore, GATE.kontrollen, st);
const funktionFilter = (st) => funktionenFiltern(ABDECKUNG.zeilen, st);

/** Le texte tel que React l'écrit dans le HTML. */
const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
/** La cellule en gras d'une ligne du tableau : la porte (GateSweep), la fonction (SeitenAbdeckung). */
const ZEILENKOPF = /<td><b>([^<]*)<\/b><\/td>/g;
/** Une vue rendue avec le registre complet, puis avec le registre servi : le même HTML. Et le tableau montre,
 *  dans l'ordre, les lignes que le filtre de l'app retient, les MAX_ZEILEN premières. Rend le HTML. */
function vergleiche(Komp, prop, voll, servis, start, gefiltert, kopf) {
  const was = JSON.stringify(start);
  const a = html(createElement(Komp, { [prop]: voll, start }));
  expect(html(createElement(Komp, { [prop]: servis, start })), was).toBe(a);
  const gezeigt = gefiltert.slice(0, MAX_ZEILEN);
  expect((a.match(/<tr>/g) || []).length, `${was} : les lignes montrées`).toBe(gezeigt.length ? gezeigt.length + 1 : 0);
  expect([...a.matchAll(ZEILENKOPF)].map((m) => m[1]), `${was} : ces lignes-là`).toEqual(gezeigt.map((x) => esc(kopf(x))));
  if (gefiltert.length > MAX_ZEILEN) expect(a, was).toContain(`… ${gefiltert.length - MAX_ZEILEN} weitere`);
  return a;
}
const gateVergleich = (start) => vergleiche(GateSweep, "gate", GATE, servi().gate, start, torFilter(start), (t) => t.porte);
const abdeckungVergleich = (start) => vergleiche(SeitenAbdeckung, "abdeckung", ABDECKUNG, servi().abdeckung, start, funktionFilter(start), (z) => z.funktion);

/** Les (mode, ligne) qu'une famille de vues montre : les MAX_ZEILEN premières lignes de chaque filtre. */
function gezeigt(vues, filter, modus, id) {
  const aus = new Set();
  for (const st of vues) for (const x of filter(st).slice(0, MAX_ZEILEN)) aus.add(`${modus(st)}${SEP}${id(x)}`);
  return aus;
}
/** Le mode où une ligne se dessine. Une porte : sans contrôle, selon la colonne choisie (zellZustand) ; un
 *  contrôle choisi, selon ce contrôle (KontrollZellen, ses trois colonnes). Une fonction : selon la colonne
 *  de ses suites (folgeZustand ; ses deux cellules banc et écran sont toujours là). */
const torModus = (st) => (st.kontrolle ? `contrôle ${st.kontrolle}` : `colonne ${st.spalte || "code"}`);
const funktionModus = (st) => `colonne ${st.spalte || "banc"}`;

describe("PERF 05.11 · Diagnose — registres projetés au build", () => {
  it("le rendu passe par le React que le build sert : fichiers de production, aucun de développement", () => {
    const vor = PROD.aufrufe;
    expect(html(createElement(SeitenAbdeckung, { abdeckung: null }))).toContain("Register wird geladen");
    expect(PROD.aufrufe, "les .jsx de l'app passent par le runtime redirigé").toBeGreaterThan(vor);
    const cjs = reactDateien();
    expect(cjs.filter((k) => /development/.test(k))).toEqual([]);
    expect(cjs).toEqual(expect.arrayContaining(["react/cjs/react.production.js", "react/cjs/react-jsx-runtime.production.js", "react-dom/cjs/react-dom-server-legacy.node.production.js"]));
    expect(JSX_PROD.Fragment).toBe(Symbol.for("react.fragment"));
    expect(process.env.NODE_ENV, "NODE_ENV rendu avant les modules de l'app").toBe(PROD.env);
  });

  it("① le build sert les deux registres de registerLaden sans les champs jamais lus", () => {
    expect(geladen.map((d) => d.replace(ROOT, ""))).toEqual(["/src/diagnose/gate-sweep.json", "/src/diagnose/seiten-abdeckung.json"]);
    const vite = readFileSync(join(ROOT, "vite.config.js"), "utf8");
    expect(vite).toMatch(/import \{ registerProjektionPlugin \} from '\.\/scripts\/lib\/register-projektion\.mjs'/);
    // 14.11.2026 (H8, cueillette de coord/h3-gate-gf1) — CE PIN NOMMAIT SES VOISINS.
    //  Il citait « [react(), cssKommentarePlugin()] » mot pour mot : la garde
    //  navigateur de HORS-LIGNE (bancOhneProd()) est arrivée en tête du tableau au
    //  41, et le pin rougissait pour un voisin, pas pour la projection. Ce qu'il
    //  doit affirmer, et ce qu'il affirme maintenant : le plugin de projection est
    //  dans la chaîne du build, en TÊTE du concat. Ce que le tableau porte avant
    //  lui appartient aux autres lots.
    expect(vite).toMatch(/plugins: \[[^\]]*\]\.concat\(registerProjektionPlugin\(\),/);

    const { gate: g, abdeckung: a } = servi();
    expect(keineSchluessel(g, GATE_WURZEL_WEG)).toEqual([]);
    for (const sp of ["banc", "ecran"]) expect(keineSchluessel(g.quellenLauf4[sp], QUELLE_WEG)).toEqual([]);
    for (const t of g.tore) {
      expect(keineSchluessel(t, GATE_TOR_WEG)).toEqual([]);
      for (const c of Object.values(t.kontrollen)) for (const sp of ["banc", "ecran"]) expect(keineSchluessel(c[sp], ZELLE_WEG)).toEqual([]);
    }
    expect(keineSchluessel(a, ABDECKUNG_WURZEL_WEG)).toEqual([]);
    for (const z of a.zeilen) {
      expect(keineSchluessel(z, ZEILE_WEG)).toEqual([]);
      for (const f of Object.values(z.folgen || {})) for (const sp of ["banc", "ecran"]) expect(keineSchluessel(f[sp], FOLGE_ZELLE_WEG)).toEqual([]);
    }
    // Le gain : au moins 5 % des octets bruts en moins, sur les deux.
    const roh = readFileSync(GATE_DATEI, "utf8").length + readFileSync(ABDECKUNG_DATEI, "utf8").length;
    expect(JSON.stringify(g).length + JSON.stringify(a).length).toBeLessThan(roh * 0.95);
    // Le servi est la projection du fichier, rien d'autre.
    expect(g).toEqual(gateProjektion(GATE));
    expect(a).toEqual(abdeckungProjektion(ABDECKUNG));
    // Aucun autre JSON n'est touché.
    expect(registerProjektionPlugin().transform("{\"a\":1}", join(ROOT, "src/diagnose/schirme-nach-abbildung.json"))).toBe(null);
  });

  it("④ les sources restent entières ; vitest lit les fichiers entiers ; la projection ne touche pas son argument", async () => {
    const vorher = JSON.stringify(GATE);
    gateProjektion(GATE); abdeckungProjektion(ABDECKUNG);
    expect(JSON.stringify(GATE)).toBe(vorher);
    expect(GATE).toEqual(JSON.parse(readFileSync(GATE_DATEI, "utf8")));
    expect(ABDECKUNG).toEqual(JSON.parse(readFileSync(ABDECKUNG_DATEI, "utf8")));
  });

  it("② GateSweepTafel : même rendu, octet pour octet, registres complets vs servis", async () => {
    const { gate: G2, abdeckung: A2 } = servi();
    vi.resetModules();
    const voll = await import("../../modules/diagnose/registerLaden.js");
    await voll.registerLaden();
    const Tafel1 = (await import("../../modules/diagnose/components/GateSweepTafel.jsx")).default;
    const a = html(createElement(Tafel1));

    vi.resetModules();
    vi.doMock("../../diagnose/gate-sweep.json", () => ({ default: G2 }));
    vi.doMock("../../diagnose/seiten-abdeckung.json", () => ({ default: A2 }));
    let b = "";
    try {   // les mocks défaits même si une attente échoue : rien d'autre dans le fichier ne les voit
      const proj = await import("../../modules/diagnose/registerLaden.js");
      const r = await proj.registerLaden();
      expect(r.gate).toBe(G2);
      const Tafel2 = (await import("../../modules/diagnose/components/GateSweepTafel.jsx")).default;
      b = html(createElement(Tafel2));
    } finally {
      vi.doUnmock("../../diagnose/gate-sweep.json");
      vi.doUnmock("../../diagnose/seiten-abdeckung.json");
      vi.resetModules();
    }

    expect(a).not.toContain("Register wird geladen");
    expect(a.length).toBeGreaterThan(100000);
    expect(b).toBe(a);
    // Les modules rechargés ici l'ont été avec le React de production, déjà en mémoire.
    expect(reactDateien().filter((k) => /development/.test(k))).toEqual([]);
  });

  // Les comptes se calculent sur le registre (aucun n'est écrit en dur) : une famille est le produit de ses
  // dimensions, chacune non vide. Une porte, un module, un contrôle de plus ou de moins ne rougit pas.
  const gateDimensionen = (v) => {
    expect({ tore: GATE.tore.length > 0, kontrollen: GATE.kontrollen.length > 0, module: v.module.length > 1, spalteStand: v.sp.length > 3 },
      "des portes, des contrôles, plus d'un module, des états par colonne").toEqual({ tore: true, kontrollen: true, module: true, spalteStand: true });
    return { K: GATE.kontrollen.length, M: v.module.length, S: v.sp.length };
  };
  it("② GateSweep · chaque contrôle × colonne × état (sans module), chaque module — identiques", () => {
    const v = gateVues();
    const { K, M, S } = gateDimensionen(v);
    expect([v.ohneModul.length, v.modul.length]).toEqual([(1 + K) * S, M]);
    for (const start of [...v.ohneModul, ...v.modul]) gateVergleich(start);
  }, 120000);

  it("② GateSweep · chaque module × colonne × état — identiques", () => {
    const v = gateVues();
    const { M, S } = gateDimensionen(v);
    expect(v.modulSpalte.length).toBe(M * S);
    for (const start of v.modulSpalte) gateVergleich(start);
  }, 120000);

  it("② GateSweep · chaque module × contrôle — identiques", () => {
    const v = gateVues();
    const { K, M } = gateDimensionen(v);
    expect(v.modulKontrolle.length).toBe(M * K);
    for (const start of v.modulKontrolle) gateVergleich(start);
  }, 120000);

  // Chaque porte ouverte en détail, sous un filtre qui ne retient aucune porte : le détail entier, sans tableau.
  // Deux moitiés, deux tests : chacun reste court là où la machine est lente. Les moitiés se calculent sur le
  // registre ; ensemble, elles sont toutes les portes, chacune une fois.
  const torDetail = (t) => detailBlock(gateVergleich({ modul: NIEMAND, detail: t.porte }),
    `<div class="kf-item" data-tor="`, `<div class="hint">Kein Tor entspricht dem Filter.</div>`);
  const HAELFTE = Math.ceil(GATE.tore.length / 2);
  const TORE_1 = GATE.tore.slice(0, HAELFTE);
  const TORE_2 = GATE.tore.slice(HAELFTE);
  it("② GateSweep · le détail de chaque porte, première moitié — identiques", () => {
    expect(TORE_1.length).toBeGreaterThan(0);
    for (const t of TORE_1) torDetail(t);
  }, 120000);
  it("② GateSweep · le détail de chaque porte, seconde moitié — identiques", () => {
    expect([TORE_1.length + TORE_2.length, TORE_2.length <= TORE_1.length], "les deux moitiés font toutes les portes").toEqual([GATE.tore.length, true]);
    for (const t of TORE_2) torDetail(t);
  }, 120000);

  it("② GateSweep · la vue combinée (le tableau d'un module et le détail d'une de ses portes), une par module — identique, et faite de la vue et du détail comparés", () => {
    // Identique, et EXACTEMENT la vue du module (comparée plus haut) où s'insère le bloc du détail (comparé).
    for (const { modul } of gateVues().modul) {
      const t = GATE.tore.find((x) => x.modul === modul);
      const h = gateVergleich({ modul, detail: t.porte });
      expect(h, t.porte).toBe(mitDetail(html(createElement(GateSweep, { gate: GATE, start: { modul } })), torDetail(t)));
    }
  }, 120000);

  it("② SeitenAbdeckung · chaque colonne × état ; chaque profil, résultat, paire (profil, résultat) ; chacun de ces filtres × colonne × état — identiques", () => {
    const v = abdeckungVues();
    // Calculés sur le registre : chaque dimension non vide, chaque famille le produit de ses dimensions.
    const [P, E, PE, S] = [v.profile.length, v.ergebnisse.length, v.paare.length, v.sp.length];
    expect({ zeilen: ABDECKUNG.zeilen.length > 0, profile: P > 0, ergebnisse: E > 0, paare: PE >= Math.max(P, E) && PE <= P * E, spalteStand: S > 2 },
      "des fonctions, des profils, des résultats, des paires présentes, des états par colonne").toEqual({ zeilen: true, profile: true, ergebnisse: true, paare: true, spalteStand: true });
    expect([v.spalte.length, v.filter.length, v.filterSpalte.length]).toEqual([S, P + E + PE, (P + E + PE) * S]);
    for (const start of [...v.spalte, ...v.filter, ...v.filterSpalte]) abdeckungVergleich(start);
  }, 120000);

  it("② SeitenAbdeckung · chaque détail de fonction, et la vue combinée (le tableau d'une paire et le détail d'une de ses fonctions) — identiques", () => {
    // Chaque fonction ouverte en détail, sous un filtre qui ne retient aucune ligne : le détail entier, sans tableau.
    const block = new Map();
    for (const z of ABDECKUNG.zeilen) {
      const h = abdeckungVergleich({ profil: NIEMAND, detail: z.anker });
      block.set(z.anker, detailBlock(h, `<div class="kf-item" data-funktion="`, `<div class="hint">Keine Funktion entspricht dem Filter.</div>`));
    }
    expect(block.size).toBe(ABDECKUNG.zeilen.length);
    // La vue combinée de l'ancienne boucle, une par paire : identique, et faite EXACTEMENT de la vue de la
    // paire (comparée plus haut) et du bloc du détail (comparé ci-dessus).
    for (const p of abdeckungVues().paare) {
      const z = ABDECKUNG.zeilen.find((x) => x.profil === p.profil && x.result === p.ergebnis);
      const h = abdeckungVergleich({ ...p, detail: z.anker });
      expect(h, z.anker).toBe(mitDetail(html(createElement(SeitenAbdeckung, { abdeckung: ABDECKUNG, start: p })), block.get(z.anker)));
    }
  }, 120000);

  it("② les vues comparées montrent chaque porte et chaque fonction dans chaque mode où l'app peut la montrer", () => {
    expect(readFileSync(join(ROOT, "src/modules/diagnose/components/GateSweepTafel.jsx"), "utf8")).toContain(`const MAX_ZEILEN = ${MAX_ZEILEN};`);
    // Les portes : chacune, dans chacun des 3 + K modes. Vrai tant qu'un module tient sous MAX_ZEILEN portes (les
    // vues module × colonne et module × contrôle le montrent alors entier) ; sinon, c'est ici que ça se lit.
    const g = gateVues();
    const tore = gezeigt([...g.ohneModul, ...g.modul, ...g.modulSpalte, ...g.modulKontrolle], torFilter, torModus, (t) => t.porte);
    const groesster = Math.max(...g.module.map((m) => GATE.tore.filter((t) => t.modul === m).length));
    expect(groesster, "un module de plus de MAX_ZEILEN portes : ajoute des vues module × contrôle × état").toBeLessThanOrEqual(MAX_ZEILEN);
    expect(tore.size).toBe((3 + GATE.kontrollen.length) * GATE.tore.length);
    // Les fonctions : ce que les vues comparées montrent, c'est tout ce que montrent TOUS les états du filtre
    // de l'app (vides compris).
    const a = abdeckungVues();
    const verglichen = gezeigt([...a.spalte, ...a.filter, ...a.filterSpalte], funktionFilter, funktionModus, (z) => z.anker);
    const alle = [];
    for (const profil of ["", ...a.profile]) for (const ergebnis of ["", ...a.ergebnisse]) for (const s of a.sp) alle.push({ profil, ergebnis, ...s });
    expect(alle.length).toBe((1 + a.profile.length) * (1 + a.ergebnisse.length) * a.sp.length);
    const erreichbar = gezeigt(alle, funktionFilter, funktionModus, (z) => z.anker);
    expect([...erreichbar].filter((x) => !verglichen.has(x))).toEqual([]);
    // Ce que l'app ne montre dans AUCUN état, calculé, sans indice ni compte écrit : exactement les (colonne,
    // ligne) où la ligne vient après les MAX_ZEILEN premières de son état le plus étroit (son profil, son
    // résultat, la colonne, son état dans la colonne). Tout autre état qui la contient est un filtre plus large
    // du même ordre : elle y a au moins autant de lignes avant elle (le parcours de TOUS les états le vérifie).
    const nie = []; const spaet = [];
    const engste = new Map();   // l'état le plus étroit → ses lignes, filtrées une fois
    for (const spalte of ["banc", "ecran"]) {
      ABDECKUNG.zeilen.forEach((z, i) => {
        const eng = { profil: z.profil, ergebnis: z.result, spalte, stand: funktionZustand(z, spalte).z };
        const k = Object.values(eng).join(SEP);
        if (!engste.has(k)) engste.set(k, funktionFilter(eng));
        if (engste.get(k).indexOf(z) >= MAX_ZEILEN) spaet.push(`${spalte} ${i}`);
        if (!erreichbar.has(`colonne ${spalte}${SEP}${z.anker}`)) nie.push(`${spalte} ${i}`);
      });
    }
    expect(nie, "ce qu'aucun état ne montre = ce qui vient après les MAX_ZEILEN premières de son état le plus étroit").toEqual(spaet);
    expect(verglichen.size + nie.length, "chaque (colonne, fonction) est comparée, ou l'app ne la montre jamais").toBe(2 * ABDECKUNG.zeilen.length);
  });

  it("③ diagnose ⑥ : mêmes portes, même source, même verdict", () => {
    const { gate: G2 } = servi();
    expect(JSON.stringify(aktionenFuerDiagnose(G2))).toBe(JSON.stringify(aktionenFuerDiagnose(GATE)));
    expect(aktionenQuelleFuerDiagnose(G2)).toBe(aktionenQuelleFuerDiagnose(GATE));
    const kette = (g) => diagnose(diagnoseDaten({ aktionen: aktionenFuerDiagnose(g), aktionenQuelle: aktionenQuelleFuerDiagnose(g) }));
    const voll = kette(GATE); const proj = kette(G2);
    const sechs = (d) => JSON.stringify((d.befunde || []).filter((b) => b.pruefung === "aktionen_ohne_verlauf"));
    expect(sechs(voll)).not.toBe("[]");
    expect(sechs(proj)).toBe(sechs(voll));
    expect(proj.nichtGeprueft).toEqual(voll.nichtGeprueft);
  });
});
