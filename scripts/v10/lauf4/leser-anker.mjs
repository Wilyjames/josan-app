// ============================================================
//  LAUF 4 · K7 · LE TAS DES ANCRES DE LECTEUR, NOM PAR NOM (14.10.2026).
//
//  POURQUOI CE MODULE EXISTE. Le push 18 a mesuré que le gros des citations
//  d'ancre hors du code n'est pas dans l'ACTION d'un geste (`rezept.anker`,
//  37 citations) mais chez son LECTEUR (`lesen[].anker`). Pour les deux lots
//  de K7 le tas vaut 642 citations sur 159 noms — et NON les 654/163 que la
//  proposition de suite du push 18 annonçait : ces deux-là sont les chiffres
//  de l'instrument d'AVANT le correctif que ce même push posait, jamais
//  redatés (preuve : remettre `code-anker.mjs` du parent `dd1562196^` dans
//  l'arbre de `dd1562196` rend exactement 654/163).
//
//  CE QUE CE MODULE REND, ET CE QU'IL NE REND PAS. Il rend des PREUVES, pas
//  des décisions : pour chaque nom, où il est cité, quel écran le lecteur
//  nomme, quel composant rend cet écran, et QUELLES ANCRES CE COMPOSANT REND
//  VRAIMENT. La décision — résolu, ancre à poser, vocabulaire de fiche — est
//  écrite À LA MAIN dans ANKER-LECTEUR-K7.json, exactement comme le LAUF 3 a
//  écrit ANKER-RESOLUTION-LAUF3.json pour ses 29 noms. L'inférence
//  automatique est mesurée à 71 % de justes (push 3) : une fausse ancre sur
//  trois, donc elle est écartée et ce module ne propose rien.
//
//  L'ARBRE DE RENDU EST SUIVI POUR DE VRAI, et c'est le point délicat. Une
//  portée calculée sur les lignes d'une fonction SOUS-COUVRE : la table de
//  `rentab` est rendue par `RentabilitaetTab`, et l'écran `fahrgemeinschaft`
//  par un composant importé. Sous-couvrir fait déclarer « absente de l'app »
//  une ancre qui y est — l'erreur exacte que le push 18 a trouvée dans
//  `code-anker.mjs`, à l'envers. On part donc du composant que l'écran rend
//  (l'inventaire pour une vue de module, le dispatch `view==="…"` de
//  src/legacy/App.jsx pour le monolithe, `datei` pour un écran P5) et on suit
//  les balises JSX, dans le fichier et à travers les imports. Sur-couvrir est
//  le sens SÛR de l'erreur : un candidat de trop se refuse à la lecture, une
//  ancre manquante se déclare absente à tort.
//
//  Verdict : `node scripts/v10/lauf4/leser-anker.mjs` écrit le dossier de
//  preuves ; `--pruefen` vérifie la table signée et sort 1 si une preuve a
//  bougé.
// ============================================================
import { readdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { join, dirname, posix, basename } from "node:path";
import { RACINE, liesDrehbuch } from "./geste-schema.mjs";
import { ankerPruefen, codeAnker, ankerHerkunft, sonderZiel } from "./code-anker.mjs";
import { kopfAufloesen } from "./ecran/schirmnamen.mjs";
import { istPaie } from "../../lib/paie-pfad.mjs";   // I154l : la paie est sautée AVANT lecture

export const LOTS_K7 = Object.freeze(["woche3", "stoerung"]);
export const TABELLE_DATEI = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-K7.json");

/** Les fichiers d'un jeu de lots : la table est par LOT, l'instrument est commun. */
export function dateienFuer(lots) {
  const d = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
  const nom = lots.join("+") === LOTS_K7.join("+") ? "K7" : lots.join("-").toUpperCase();
  return { signe: join(d, `ANKER-LECTEUR-${nom}.json`), preuves: join(d, `ANKER-LECTEUR-${nom}-PREUVES.json`), tabelle: join(d, `ANKER-LECTEUR-${nom}-TABLE.json`) };
}
const INVENTAR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "APP-STRUKTUR-LAUF-4.json");
const FICHEN = join(RACINE, "src", "diagnose", "seiten-abdeckung.json");
const LEGACY = "src/legacy/App.jsx";
const UEBERSPRINGEN = new Set(["node_modules", "__tests__", "__snapshots__"]);
// Les mots par lesquels le Drehbuch dit LUI-MÊME qu'un geste n'a pas d'écran.
//  On ne les devine pas : ils sont dans la colonne `schirm` du lecteur, écrits
//  par qui a monté le lot (« aucun écran : la porte n'a pas d'appelant dans
//  l'app », « porte sans bouton », « migration automatique, PAS un bouton »).
const RE_KEIN_SCHIRM_WORT = /aucun écran|sans écran|aucun bouton|sans bouton|n'a pas d'appelant|jamais appelée|pas un bouton|migration automatique/i;
// LE MÊME REFUS S'ÉCRIT DANS `lesen[].ort`, ET IL S'Y LIT PLUS SERRÉ.
//  Le libellé d'écran (`schirm`) ne porte une glose que pour dire qu'il n'y a
//  pas d'écran ; le chemin (`ort`) décrit un parcours, et il y écrit
//  « sans bouton » pour dire tout autre chose — que l'effet se produit À
//  L'OUVERTURE de l'écran, ou en cascade d'une action visible. MESURE SUR LES
//  16 `ort` du Drehbuch qui parlent de bouton ou d'écran : avec le motif large,
//  quatorze d'entre eux auraient déclaré « sans écran » des lectures que le
//  lot décrit comme lisibles — « Urlaub-Verwaltung (à l'ouverture de l'écran,
//  sans bouton) », « Anträge (aucun bouton ne supprime … la corbeille SE LIT
//  dans Anträge › Papierkorb) ». Le motif étroit ne retient que l'absence
//  d'APPELANT ou d'ÉCRAN, jamais l'absence de bouton seule.
export const RE_ORT_OHNE_SCHIRM = /aucun écran|sans écran|n'appelle (?:cette porte|pas)|n'a pas d'appelant|jamais appelée|migration automatique/i;

const RE_DEF = /^(?:export\s+)?(?:default\s+)?function\s+([A-Z][A-Za-z0-9_]*)\s*\(|^(?:export\s+)?const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:React\.)?(?:memo\(|forwardRef\(|faul\(|lazy\(|\(|function\b|async\b)/;
const RE_IMPORT = /^import\s+(?:([A-Z][A-Za-z0-9_]*)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*["']([^"']+)["']/;
const RE_FAUL = /^(?:export\s+)?const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:faul|lazy)\(\s*\(\)\s*=>\s*import\(\s*["']([^"']+)["']/;
// 14.10.2026 — LE BARIL. `import { SchichtBestaetigung } from "…/bestaetigung/
//  index.js"` : le baril ne DÉFINIT rien et ne rend aucun JSX, donc l'arbre
//  s'arrêtait là et l'onglet Plan du Mitarbeiter paraissait sans ancre alors
//  qu'il en porte trois. On lit donc aussi les ré-exports et on les suit.
const RE_REEXPORT = /^export\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/;

/** Tous les fichiers de `src`, avec leurs composants et leurs imports. */
export function leseBaum(racine = RACINE) {
  const dateien = new Map();
  const gehe = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (istPaie(p)) continue;   // I154l
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) gehe(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const kurz = p.slice(racine.length + 1).split("\\").join("/");
      const zeilen = readFileSync(p, "utf8").split("\n");
      const defs = [], imports = new Map(), reexports = new Map();
      for (let i = 0; i < zeilen.length; i++) {
        const l = zeilen[i];
        const d2 = RE_DEF.exec(l); if (d2) defs.push({ nom: d2[1] || d2[2], von: i + 1 });
        const rx = RE_REEXPORT.exec(l);
        if (rx) for (const n of rx[1].split(",").map((x) => x.trim().split(/\s+as\s+/).pop()).filter((x) => /^[A-Z]/.test(x))) reexports.set(n, rx[2]);
        // 30.10.2026 (K3-MA-SCHRITT) — PLUSIEURS IMPORTS SUR UNE LIGNE. App.jsx importe en direct
        // (plus de baril) et garde ses 22520 lignes : une ligne porte alors « import A …; import B …;
        // const C=faul(…) ». Chaque instruction se lit, pas seulement la première.
        for (const seg of l.startsWith("import") || l.startsWith("const") || l.startsWith("export") ? l.split(/;\s*(?=import\s|const\s|export\s)/) : [l]) {
          const f = RE_FAUL.exec(seg); if (f) imports.set(f[1], f[2]);
          const im = RE_IMPORT.exec(seg);
          if (im) {
            if (im[1]) imports.set(im[1], im[3]);
            if (im[2]) for (const n of im[2].split(",").map((x) => x.trim().split(/\s+as\s+/).pop()).filter((x) => /^[A-Z]/.test(x))) imports.set(n, im[3]);
          }
        }
      }
      for (let k = 0; k < defs.length; k++) defs[k].bis = k + 1 < defs.length ? defs[k + 1].von - 1 : zeilen.length;
      dateien.set(kurz, { zeilen, defs, imports, reexports, dir: dirname(kurz) });
    }
  };
  if (existsSync(join(racine, "src"))) gehe(join(racine, "src"));
  const aufl = (von, spec) => {
    if (!spec.startsWith(".") || !dateien.has(von)) return null;
    // POSIX, PAS `resolve()` PLATEFORME : `dir` est un chemin au format
    //  posix (`kurz` est déjà passé par `.split("\\").join("/")` plus haut).
    //  Sous Windows, `resolve()` natif rend un chemin à base de `\` et de
    //  lettre de lecteur — « /src/modules/… » devenait « :\src\modules\… »
    //  après le `.slice(1)`, et plus aucun import relatif ne se résolvait :
    //  tout retombait sur le composant du dispatch, sous-couvrant l'arbre.
    const base = posix.resolve("/" + dateien.get(von).dir, spec).slice(1);
    for (const c of [base, `${base}.jsx`, `${base}.js`, `${base}/index.jsx`, `${base}/index.js`]) if (dateien.has(c)) return c;
    return null;
  };
  return { dateien, aufl };
}

/**
 * Le composant au bout du baril : tant que le fichier atteint ne DÉFINIT pas
 * `nom` mais le RÉ-EXPORTE, on suit le ré-export. Rend `[datei, nom|null]` —
 * `null` quand le fichier le définit lui-même ou qu'on ne sait plus suivre,
 * auquel cas la portée est le fichier entier (le sens SÛR de l'erreur).
 */
export function durchBaril(baum, datei, nom, tiefe = 8) {
  let d = datei;
  for (let i = 0; i < tiefe; i++) {
    const f = baum.dateien.get(d);
    if (!f) return [d, null];
    if (f.defs.some((x) => x.nom === nom)) return [d, nom];
    const weiter = f.reexports.get(nom) || f.imports.get(nom);
    if (!weiter) return [d, null];
    const naechst = baum.aufl(d, weiter);
    if (!naechst || naechst === d) return [d, null];
    d = naechst;
  }
  return [d, null];
}

/**
 * Tout ce qu'un composant racine peut rendre : [{ datei, von, bis }].
 *
 * PLUS DE BORNE, DONC PLUS DE TRONCATURE MUETTE (06.11.2026,
 * UEBERGABE-KOORDINATOR.md §13.8 point 7). La borne valait 500 composants (501
 * en fait : `size > grenze`) et coupait sans rien dire : 7 écrans sur 218 (six
 * lots du Drehbuch, 0da52d588) s'arrêtaient à 501 composants au lieu de 714.
 * L'ancre lohn-nachweis-azk-korrektur y perdait des portées. Mesuré sur
 * 0da52d588, dans les dossiers de preuves, en PAIRES (nom, écran) qui la
 * portent : V3 27 → 38, K7 5 → 6 ; en ÉCRANS distincts : V3 6 → 12, K7 1 → 2.
 * (Le « 9 → 4 en V3, 2 → 1 en K7 » du §13.8 vient d'une autre mesure, dont
 * l'unité n'est pas nommée là-bas ; il ne se compare pas à ces chiffres.)
 * Couper SOUS-COUVRE, le sens dangereux de l'erreur. Le parcours se termine
 * seul (chaque composant n'est vu qu'une fois ; 714 au plus aujourd'hui) :
 * la borne est RETIRÉE, pas rendue optionnelle — aucun appelant n'en passait,
 * et un signal que personne ne lit ne protège rien (relecture, m-1).
 */
export function portee(baum, wurzeln) {
  const vu = new Set(), out = [], vuKomp = new Set();
  const todo = [...wurzeln];
  while (todo.length) {
    const [d, k] = todo.shift();
    const ck = `${d}#${k || "*"}`;
    if (vuKomp.has(ck)) continue;
    vuKomp.add(ck);
    const f = baum.dateien.get(d); if (!f) continue;
    let von = 1, bis = f.zeilen.length;
    if (k) { const def = f.defs.find((x) => x.nom === k); if (def) { von = def.von; bis = def.bis; } else continue; }
    const cle = `${d}:${von}-${bis}`;
    if (!vu.has(cle)) { vu.add(cle); out.push({ datei: d, von, bis }); }
    for (const m of f.zeilen.slice(von - 1, bis).join("\n").matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)) {
      const nom = m[1];
      // L'IMPORT D'ABORD. `const X = faul(() => import("…"))` a la forme d'une
      // définition locale et la regex des composants le prenait pour telle : la
      // portée se réduisait à la ligne de l'import, et un écran entier chargé en
      // paresseux (l'onglet Material du Mitarbeiter) paraissait sans ancre. Un
      // fichier ne peut pas à la fois importer et définir le même nom, donc
      // consulter les imports en premier ne retire rien aux vraies définitions.
      const spec = f.imports.get(nom);
      if (!spec) { if (f.defs.some((x) => x.nom === nom)) todo.push([d, nom]); continue; }
      const cible = baum.aufl(d, spec);
      if (!cible) continue;
      const [fd, fk] = durchBaril(baum, cible, nom);
      todo.push([fd, fk]);
    }
  }
  return out;
}

/** Le dispatch du monolithe : id de vue -> composants rendus là. */
export function legacyVues(baum) {
  const f = baum.dateien.get(LEGACY);
  const karte = new Map();
  if (!f) return karte;
  for (let i = 0; i < f.zeilen.length; i++) {
    for (const m of f.zeilen[i].matchAll(/view\s*===\s*"([a-zA-Z0-9_-]+)"/g)) {
      // JUSQU'AU DISPATCH SUIVANT, PAS JUSQU'A UN NOMBRE CHOISI AU HASARD.
      //  14.10.2026 (push 34) — la fenetre etait de douze lignes, et une vue
      //  sur 68 tombait a cote : `abwesenheiten` s'ouvre sur un fragment `<>`
      //  suivi d'un commentaire de huit lignes, et son premier composant
      //  arrive DIX-SEPT lignes plus bas (App.jsx:5859 -> :5876). L'ecran ne
      //  resolvait alors aucune racine, donc aucun de ses noms de lecteur ne
      //  pouvait etre confronte a son arbre de rendu — la garde qui dit « ce
      //  fichier de pose n'est pas dans l'arbre » restait muette pour eux.
      //  Tout ce qui separe deux dispatchs appartient au premier : la borne
      //  est donc la STRUCTURE, et le plafond ne sert que pour le dernier.
      let fin = Math.min(f.zeilen.length, i + 120);
      for (let k = i + 1; k < fin; k++) if (/view\s*===\s*"/.test(f.zeilen[k])) { fin = k; break; }
      const bloc = f.zeilen.slice(i, fin).join("\n");
      const comps = [...bloc.matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)].map((x) => x[1]);
      if (!comps.length) continue;
      if (!karte.has(m[1])) karte.set(m[1], new Set());
      for (const c of comps) karte.get(m[1]).add(c);
    }
  }
  return karte;
}

/** Le tas : les citations de `lesen[].anker` qu'aucun relevé ne résout. */
export function tas(lots = LOTS_K7) {
  const { gesten, fehler } = liesDrehbuch();
  const M = new Map();
  for (const g of gesten) {
    if (!lots.includes(g.quelle)) continue;
    for (const l of Array.isArray(g.lesen) ? g.lesen : []) {
      if (!l || !l.anker) continue;
      for (const a of [].concat(l.anker)) {
        if (!ankerPruefen(a).vorschlag) continue;
        const e = M.get(a) || { nom: a, citations: [], schirme: new Map() };
        // LE DREHBUCH ÉCRIT LE MÊME REFUS DANS DEUX CHAMPS. « aucun bouton ne
        //  supprime » se lit tantôt dans `schirm`, derrière une glose
        //  (« Datencenter (porte de retour sans bouton) »), tantôt dans `ort`,
        //  sous un `schirm` tout propre (« Anträge » + « aucun bouton ne
        //  supprime : seul le hook … »). Ne lire que le premier a compté
        //  14 citations d'`objekt` « sur écran réel » alors que le lot avait pris
        //  la peine de dire le contraire. Le `ort` voyage donc avec la citation.
        e.citations.push({ geste: g.id, tag: g.tag, lot: g.quelle, modul: g.modul, profil: l.profil, schirm: l.schirm, ort: l.ort, wert: l.wert, zustand: l.zustand });
        const sc = e.schirme.get(l.schirm) || { n: 0, ohneOrt: 0, profils: new Set() };
        sc.n++; if (RE_ORT_OHNE_SCHIRM.test(l.ort || "")) sc.ohneOrt++;
        sc.profils.add(l.profil); e.schirme.set(l.schirm, sc);
        M.set(a, e);
      }
    }
  }
  return { noms: M, fehler, gesten: gesten.length };
}

/**
 * Les composants qu'un nom d'écran du Drehbuch fait rendre.
 *
 * 14.10.2026 — LES ONGLETS DU MITARBEITER. `ma:plan` était rabattu sur
 * « plan », et `kopfAufloesen` rend l'ID DE VUE avant de regarder les onglets :
 * on partait donc du Wochenplan de la DISPOSITION (`PlanEdit`) quand le lecteur
 * lisait SON onglet, où vivent `bestaetigung.*`, `ma-anwesenheit-*` et
 * `ma-plan-naechste`. Trois noms d'écran portent le conflit (`plan`, `antr`,
 * `material` sont à la fois une vue et un onglet) : le préfixe `ma:` tranche,
 * et il est écrit exprès par le lot. On consulte donc l'onglet D'ABORD quand le
 * nom le porte.
 */
export function schirmWurzeln(schirm, profil, ctx = null) {
  const c = ctx || schirmKontext();
  const { parId, compDatei, vues } = c;
  // LA RÉSOLUTION DU NOM D'ÉCRAN N'EST PLUS ICI. Les trois graphies de l'onglet
  // du Mitarbeiter, la glose entre parenthèses et la prose « aucun écran » sont
  // passées dans `kopfAufloesen` (ecran/schirmnamen.mjs) le 14.10, parce que
  // c'est le résolveur PARTAGÉ : `ecran/seite.mjs` et le juge `ecran/pruefen.mjs`
  // lisent les mêmes noms, et garder la correction dans mon seul instrument
  // laissait 36 % de `v3` déclaré « sans écran » en silence chez eux. Ce module
  // ne garde que ce qui lui appartient : du nom résolu vers les COMPOSANTS.
  // Ce qui reste ICI : le « › » qui compose « une vue › son écran P5 ». Il se
  // coupe APRÈS la glose, jamais avant — `antr (KOMMUNIKATION › Anträge)` porte
  // un « › » DANS sa parenthèse, et couper d'abord donnerait « antr (KOMMUNIKATION ».
  // `kopfAufloesen` retire la glose de son côté aussi : le geste est idempotent.
  const roh = String(schirm == null ? "" : schirm).trim();
  const ohneGlose = roh.replace(/\s*\([^()]*\)\s*$/, "").trim();
  const base = ohneGlose.split("\u203a")[0].trim() || roh;
  const sous = ohneGlose.includes("\u203a") ? ohneGlose.split("\u203a")[1].trim() : null;
  const r = kopfAufloesen(base, { profil });
  // UN LOT QUI DÉCLARE QU'IL N'Y A PAS D'ÉCRAN RÉPOND, IL NE SE TROMPE PAS.
  // 249 citations de `kontrolle` écrivent « aucun écran : la porte n'a pas
  // d'appelant dans l'app ». Le forcer à résoudre inventerait un écran là où le
  // lot a pris la peine de dire qu'il n'y en a pas. On ne le teste qu'EN DERNIER,
  // après avoir essayé de résoudre : « Datencenter (porte de retour sans bouton :
  // aucun écran ne l'appelle) » NOMME un écran, et c'est celui-là qu'on garde.
  // `kopfAufloesen` NOMME désormais ce refus-là : le lot a écrit qu'il n'y a pas
  // d'écran, et ce n'est pas une faute de nommage.
  if (r.grund === "kein-schirm") return { art: "kein-schirm", id: null, grund: r.fehlt, wurzeln: [] };
  const w = [];
  const p5 = sous ? parId.get(`schirm-p5:${sous}`) : r.art === "p5" ? parId.get(`schirm-p5:${r.id}`) : null;
  if (p5 && p5.datei) w.push([p5.datei, null]);
  const el = (r.art === "ma-tab" ? parId.get(`ma-tab:${r.id}`) : null) || (r.art === "sicht" ? parId.get(`ansicht:${r.id}`) : r.art === "ma-tab" ? parId.get(`ma-tab:${r.id}`) : null);
  for (const k of (el && el.komponenten) || []) {
    const d = compDatei.get(k);
    w.push(d ? [d, null] : [LEGACY, k]);
  }
  if (r.art !== "ma-tab") for (const k of vues.get(r.id) || []) { const d = compDatei.get(k); w.push(d ? [d, null] : [LEGACY, k]); }
  return { art: r.art || `REFUS:${r.grund}`, id: r.id || null, wurzeln: w };
}

let KONTEXT = null;
/** L'inventaire, les composants et le dispatch du monolithe, lus une fois. */
export function schirmKontext() {
  if (KONTEXT) return KONTEXT;
  const INV = JSON.parse(readFileSync(INVENTAR, "utf8")).elemente;
  const parId = new Map(INV.map((e) => [`${e.art}:${e.id}`, e]));
  const compDatei = new Map();
  // `basename()`, pas `.split("/").pop()` : `e.id` vient d'un JSON écrit à la
  //  main (`APP-STRUKTUR-LAUF-4.json`) et porte déjà le `/` littéral — vérifié
  //  qu'aucun `id` n'y porte de `\` — mais `basename()` ne coûte rien et
  //  s'accorde avec la règle du module (jamais de `/` cru sur un chemin).
  for (const e of INV) if (e.art === "komponente") { const b = basename(e.id).replace(/\.jsx?$/, ""); if (!compDatei.has(b)) compDatei.set(b, e.id); }
  KONTEXT = { INV, parId, compDatei, vues: legacyVues(leseBaum()) };
  return KONTEXT;
}

/** Le dossier de preuves, un bloc par nom. */
export function dossier(lots = LOTS_K7) {
  const baum = leseBaum();
  const vues = legacyVues(baum);
  const INV = JSON.parse(readFileSync(INVENTAR, "utf8")).elemente;
  const parId = new Map(INV.map((e) => [`${e.art}:${e.id}`, e]));
  const compDatei = new Map();
  for (const e of INV) if (e.art === "komponente") { const b = basename(e.id).replace(/\.jsx?$/, ""); if (!compDatei.has(b)) compDatei.set(b, e.id); }
  const SA = JSON.parse(readFileSync(FICHEN, "utf8"));
  const fiches = new Map();
  for (const z of SA.zeilen || []) if (z.anker) { if (!fiches.has(z.anker)) fiches.set(z.anker, []); fiches.get(z.anker).push(z); }
  const C = codeAnker(), H = ankerHerkunft();
  const ancres = [...C].map(([a, o]) => ({ a, datei: o.split(":")[0], zeile: Number(o.split(":")[1]), wie: H.get(a) }));

  const wurzelnVon = (schirm, profil) => schirmWurzeln(schirm, profil, { parId, compDatei, vues });

  const { noms, fehler, gesten } = tas(lots);
  const out = [];
  for (const [nom, e] of [...noms].sort((a, b) => b[1].citations.length - a[1].citations.length || a[0].localeCompare(b[0]))) {
    const ecrans = [];
    for (const [s, sc] of e.schirme) {
      const w = wurzelnVon(s, [...sc.profils][0]);
      const pts = portee(baum, w.wurzeln);
      const dedans = ancres.filter((x) => pts.some((p) => x.datei === p.datei && x.zeile >= p.von && x.zeile <= p.bis));
      ecrans.push({ schirm: s, n: sc.n, ohneOrt: sc.ohneOrt || 0, art: w.art, id: w.id,
        wurzeln: w.wurzeln.map(([d, k]) => (k ? `${d}#${k}` : d)),
        fichiers: [...new Set(pts.map((p) => p.datei))],
        ancres: dedans.map((x) => `${x.a}@${x.datei}:${x.zeile}${x.wie !== "attribut" ? `[${x.wie}]` : ""}`).sort() });
    }
    const f = fiches.get(nom) || [];
    out.push({ nom, n: e.citations.length, lots: [...new Set(e.citations.map((c) => c.lot))],
      valeurs: [...new Set(e.citations.map((c) => c.wert).filter(Boolean))],
      zustands: [...new Set(e.citations.map((c) => c.zustand).filter(Boolean))],
      estFiche: f.length > 0,
      fiche: f.length ? { profil: f[0].profil, funktion: f[0].funktion, input: f[0].input || "", tore: f[0].tore || [] } : null,
      ecrans, citations: e.citations });
  }
  return { out, fehler, gesten, releve: C.size };
}

// UNE DÉCISION QUI QUITTE LE TAS N'EST PAS UNE FAUTE : C'EST LE PORT.
//  Quand un « resolu » est porté dans le Drehbuch, son nom de fiche cesse
//  d'être cité et le tas maigrit — c'est le but. Ce qui serait suspect, c'est
//  qu'un « ancre à poser » disparaisse : rien ne l'a résolu, donc son geste a
//  bougé, et il faut le dire.
// COMBIEN DES CITATIONS D'UN NOM LE DREHBUCH DÉCLARE-T-IL LUI-MÊME SANS
//  ÉCRAN. C'est une MESURE, pas un verdict : elle vaut pour les trois
//  propositions, et elle se fait PAR CITATION. `objekt` l'a enseigné — 265
//  citations dont 242 sans écran et 23 sur un vrai chemin — et tant qu'elle
//  ne vivait que dans la branche « sans écran », un nom « à poser » dont la
//  moitié des citations part au retrait affichait quand même son compte
//  entier, et une fenêtre de pose aurait travaillé sur ce compte-là.
// EXPORTÉE DEPUIS LE 15.10.2026 (A2, sur l'exemple de K9 pour son ④) : cette
//  fonction ne lit QUE son argument (`x.ecrans`), jamais le Drehbuch réel ni
//  aucune décision signée — un banc peut donc en vérifier l'INVARIANT sur
//  des écrans FABRIQUÉS, sans dépendre d'un nom réel dont le compte se
//  resserre à chaque retrait de K4 (la leçon de `leser-anker.test.js` ⑫).
/** @param {{ecrans:{schirm:string, n:number, ohneOrt?:number, fichiers?:string[]}[]}} x
 *  @returns {{preuves:object[], reels:string[], sans:number, reel:number}} */
export function schirmLage(x) {
  const preuves = [], reels = [];
  let sans = 0, reel = 0;
  for (const s2 of x.ecrans) {
    if (!(s2.fichiers || []).length) { sans += s2.n; preuves.push({ schirm: s2.schirm, n: s2.n, par: "aucune racine" }); continue; }
    if (RE_KEIN_SCHIRM_WORT.test(s2.schirm)) { sans += s2.n; preuves.push({ schirm: s2.schirm, n: s2.n, par: "le Drehbuch le dit" }); continue; }
    // L'ÉCRAN SE RÉSOUT ET SON LIBELLÉ NE DIT RIEN : IL RESTE LE `ort`.
    //  Et il se compte PAR CITATION, pas par écran : sous « Unterkunft »,
    //  sept citations disent « porte interne, aucun bouton » et sept autres
    //  nomment un vrai chemin (Verträge & Zahlungen › Zahlungsplan
    //  erzeugen). Trancher l'écran entier d'un côté ou de l'autre aurait
    //  menti dans les deux sens — c'est la leçon d'`objekt`, appliquée à
    //  l'instrument qui l'avait tirée.
    if (s2.ohneOrt) { sans += s2.ohneOrt; preuves.push({ schirm: s2.schirm, n: s2.ohneOrt, par: "le Drehbuch le dit dans le `ort` de la citation" }); }
    const bleibt = s2.n - (s2.ohneOrt || 0);
    if (bleibt > 0) { reel += bleibt; reels.push(`${s2.schirm} (${bleibt})`); }
  }
  return { preuves, reels, sans, reel };
}

/**
 * LA TABLE SIGNEE, VERIFIEE. Chaque proposition « resolu » doit prouver son
 * ancre SUR L'ARBRE D'AUJOURD'HUI, par l'un des trois chemins, dans cet ordre :
 *   ① le relevé du code (les trois façons de code-anker.mjs) ;
 *   ② la notation d'une cible spéciale (`classe .X`, `attribut [data-x]`) ;
 *   ③ une preuve SIGNÉE en deux moitiés, `preuve` (la ligne de la table, qui
 *      porte le nom) et `preuveRendu` (la ligne qui le rend, qui ne le porte
 *      pas). Depuis le push 29 `code-anker.mjs` lit lui-même les tables gelées
 *      RENDUES, donc ce chemin n'est plus le SEUL pour `D4_ANKER` et
 *      `BEFEHLE` — raison de plus pour le rejouer : il se vérifie AVANT les
 *      deux autres, et ce qu'il trouve vaut quoi qu'en dise le relevé. Une
 *      preuve signée qu'on ne rejoue plus pourrit en silence.
 *   ④ une ancre que l'APP CONSTRUIT (`preuveGebaut`), dont on rejoue LE LIEU
 *      ET L'ÉCRITURE — la ligne pose-t-elle encore une ancre sur ce préfixe —
 *      et rien de plus : que la variable prenne cette valeur-là se lit à la
 *      main et se dit au motif.
 * Une preuve qui ne se rejoue pas sort 1 : la table se périme toute seule
 * plutôt que de rester signée sur un arbre qui a bougé.
 */
export function pruefeTabelle(entscheidungen, lots = LOTS_K7, encours = false) {
  const d = dossier(lots);
  // L'arbre et le contexte d'écran, lus une seule fois et seulement si une
  // décision en a besoin (`poserFuerSchirm`) : les deux coûtent une seconde.
  let _baum = null, _ctx = null;
  const zielBaum = () => (_baum || (_baum = leseBaum()));
  const zielKontext = () => (_ctx || (_ctx = schirmKontext()));
  const fehler = [], abweichungen = [], zeilen = [];
  const noms = new Set(d.out.map((x) => x.nom));
  // UNE ANCRE QUE L'APP CONSTRUIT SE PROUVE AUTREMENT, ET ELLE SE PROUVE QUAND
  //  MÊME. `data-anker={"kette.schritt-" + s.code}` : le nom n'existe nulle
  //  part en toutes lettres, donc ni le relevé ni la preuve en deux moitiés ne
  //  peuvent le porter. Ce qui se rejoue est LE LIEU ET L'ÉCRITURE : la ligne
  //  citée doit encore poser une ancre et porter le préfixe littéral. Ce que
  //  cela prouve est exactement cela — que l'app construit des noms de cette
  //  famille à cet endroit — et PAS que la variable prend cette valeur-là ;
  //  cette dernière est lue à la main et dite dans le motif. Une table qui
  //  porterait un `preuveGebaut` que personne ne rejoue pourrirait en silence,
  //  comme la preuve en deux moitiés avant le push 29.
  /** Le lieu d'une ancre construite, rejoué. Rend `{ ort }` ou `null`. */
  function preuveGebautPruefen(nom, e) {
    const g = e.preuveGebaut || {};
    if (!g.ort || !g.praefix) { fehler.push(`${nom} : une ancre construite sans son lieu ou son préfixe (preuveGebaut)`); return null; }
    const i = String(g.ort).lastIndexOf(":");
    const datei = String(g.ort).slice(0, i);
    let Z;
    if (istPaie(datei)) { fehler.push(`${nom} : ancre dans un fichier de paie, non lu (I154l)`); return null; }
    try { Z = readFileSync(join(RACINE, datei), "utf8").split("\n"); }
    catch { fehler.push(`${nom} : RÉGRESSION — ${datei} n'existe plus`); return null; }
    const passt = (l) => l.includes(g.praefix) && /data-(?:anker|testid|geste)=\{/.test(l);
    const zl = Number(String(g.ort).slice(i + 1));
    if (passt(Z[zl - 1] || "")) return { ort: g.ort };
    const j = Z.findIndex(passt);
    if (j < 0) { fehler.push(`${nom} : RÉGRESSION — ${datei} ne construit plus d'ancre sur « ${g.praefix} »`); return null; }
    abweichungen.push(`${nom} : dérive de l'ancre construite, ${g.ort} -> ${datei}:${j + 1}`);
    return { ort: `${datei}:${j + 1}` };
  }

  /** La preuve SIGNÉE en deux moitiés d'une table gelée, rejouée sur l'arbre du
   *  jour : `preuve` est la ligne de la TABLE et doit porter le nom en toutes
   *  lettres ; `preuveRendu` est la ligne qui le REND et ne le porte justement
   *  pas — c'est toute la raison pour laquelle le relevé littéral ne la voyait
   *  pas, et on exige donc d'elle qu'elle soit bien un rendu d'ancre
   *  (`data-anker=`). Exiger le nom aux deux endroits refuserait la seule forme
   *  que cette preuve peut prendre.
   *  RÉGRESSION ET DÉRIVE, la distinction que le push 5 de K7 a posée dans
   *  torort.mjs : l'écrivain n'est plus dans le fichier -> ça rougit ; il y est,
   *  à une autre ligne -> c'est nommé avec sa correction et ça ne rougit pas.
   *  Une table de propositions qui rougirait au premier commit qui déplace dix
   *  lignes ne serait jamais signée.
   *  Rend `{ ort, rendu }`, ou `null` après avoir dit la faute. */
  function preuvePaar(nom, e, a) {
    if (!e.preuveRendu) { fehler.push(`${nom} : une preuve de table gelée sans son lieu de rendu (preuveRendu)`); return null; }
    const neuOrt = (ort, test) => {
      const i = String(ort).lastIndexOf(":");
      const datei = String(ort).slice(0, i);
      try {
        if (istPaie(datei)) throw new Error("paie (I154l)");
        const Z = readFileSync(join(RACINE, datei), "utf8").split("\n");
        const zl = Number(String(ort).slice(i + 1));
        if (test(Z[zl - 1] || "")) return { ort, derive: null };
        const j = Z.findIndex(test);
        return j < 0 ? { ort: null, derive: null } : { ort: `${datei}:${j + 1}`, derive: `${ort} -> ${datei}:${j + 1}` };
      } catch { return { ort: null, derive: null }; }
    };
    const T = neuOrt(e.preuve, (l) => l.includes(a));
    if (!T.ort) { fehler.push(`${nom} : RÉGRESSION — « ${a} » n'est plus dans ${String(e.preuve).split(":")[0]}`); return null; }
    // LES QUATRE ECRITURES, PAS UNE SEULE. Le joueur resout `data-anker`,
    //  `data-testid` et `data-geste` (ecran/seite.mjs:5 et :52) ; exiger
    //  `data-anker` ici refusait la moitie rendue d'une preuve parfaitement
    //  valable — `RueckwegKnopf.jsx:72` rend `data-testid={testId}`, et c'est
    //  par la que passe le nom pose en toutes lettres a l'appel.
    const Rd = neuOrt(e.preuveRendu, (l) => /data-(?:anker|testid|geste)=/.test(l));
    if (!Rd.ort) { fehler.push(`${nom} : RÉGRESSION — ${String(e.preuveRendu).split(":")[0]} ne rend plus aucune ancre`); return null; }
    if (T.derive) abweichungen.push(`${nom} : dérive de la table, ${T.derive}`);
    if (Rd.derive) abweichungen.push(`${nom} : dérive du rendu, ${Rd.derive}`);
    return { ort: T.ort, rendu: Rd.ort };
  }

  // UNE DÉCISION QUI QUITTE LE TAS N'EST PAS UNE FAUTE : C'EST LE PORT.
  //  Quand un « resolu » est porté dans le Drehbuch, son nom de fiche cesse
  //  d'être cité et le tas maigrit — c'est le but. Ce qui serait suspect, c'est
  //  qu'un « ancre à poser » disparaisse : rien ne l'a résolu, donc son geste a
  //  bougé, et il faut le dire. (La mesure du « sans écran » PAR CITATION est
  //  `schirmLage`, ci-dessus, exportée.)
  const portees = [];
  // CE QUE L'APP POSE DÉSORMAIS, STRUCTURÉ ET NON SEULEMENT DIT : `--resigner`
  //  (15.10, demande de la coordination sur la mesure d'ANC1) lit cette liste
  //  pour RÉ-ÉCRIRE la décision, au lieu qu'un humain la recopie à la main
  //  depuis le texte d'un `fehler`. Le message reste inchangé pour qui le lit.
  const aPoserResolu = [];
  for (const n of Object.keys(entscheidungen)) {
    if (noms.has(n)) continue;
    if (entscheidungen[n].proposition === "resolu") {
      portees.push(n);
      // UNE DÉCISION SORTIE DU TAS RESTE SIGNÉE, ET SA PREUVE SE REJOUE.
      //  Sinon la table garde des `fichier:ligne` que plus personne ne vérifie
      //  — le jour où l'on y revient (un port à refaire, une relecture), elle
      //  cite un arbre d'il y a dix trains. Ce qui a quitté le TAS n'a pas
      //  quitté la TABLE.
      const ep = entscheidungen[n];
      if (ep.preuve) for (const a of ep.anker || []) preuvePaar(n, ep, a);
    }
    else if (entscheidungen[n].proposition === "ohne-schirm") {
      // UN « SANS ÉCRAN » QUI QUITTE LE TAS A RÉUSSI, ET IL DOIT LE DIRE.
      //  Ses citations ont été retirées du Drehbuch : c'est exactement ce que
      //  la proposition demandait, et ce n'est donc pas une faute. Mais *ce qui
      //  a quitté le TAS n'a pas quitté la TABLE* : sans marque, un retrait
      //  fait ne se distingue plus d'un geste qui a bougé, et la table perdrait
      //  la seule trace de ce qui a été enlevé, par qui et à quelle tête. La
      //  preuve du « sans écran » ne peut plus se rejouer une fois les
      //  citations parties : la marque est ce qui la remplace.
      const m = entscheidungen[n].retire;
      if (!m || !m.par || !m.tete) fehler.push(`décision « sans écran » dont les citations ont été retirées sans que la table le dise : écrire « retire: { par, tete } » dans la décision — ${n}`);
      else portees.push(n);
    }
    else {
      // UN « À POSER » QUI QUITTE LE TAS A DEUX CAUSES, et le motif doit dire
      //  laquelle, sinon on cherche du mauvais côté. Si le nom se résout
      //  maintenant, c'est que L'APP L'A POSÉ : la décision a gagné, il ne reste
      //  qu'à la passer à « resolu ». Sinon le geste a bougé, et c'est autre chose.
      const r = ankerPruefen(n);
      if (!r.vorschlag) {
        fehler.push(`décision « ancre à poser » que L'APP POSE DÉSORMAIS (${r.quelle}) : la passer à « resolu » — ${n}`);
        aPoserResolu.push({ nom: n, anker: r.anker, quelle: r.quelle });
      }
      else fehler.push(`décision « ancre à poser » dont le nom a quitté le tas sans être résolu : ${n}`);
    }
  }
  for (const x of d.out) {
    const e = entscheidungen[x.nom];
    if (!e) { if (!encours) fehler.push(`nom sans décision : ${x.nom}`); continue; }
    const zeile = { ...x, ...e };
    const lage = schirmLage(x);
    zeile.sansEcran = lage.sans;
    zeile.surEcranReel = lage.reel;
    if (e.proposition === "resolu") {
      const preuves = [];
      for (const a of e.anker || []) {
        // UNE PREUVE SIGNÉE SE REJOUE TOUJOURS, MÊME QUAND LE RELEVÉ SUFFIT.
        //  14.10.2026 (push 29) : depuis que `code-anker.mjs` lit les tables
        //  gelées RENDUES, les six noms de `D4_ANKER` et `BEFEHLE` passent par
        //  le chemin ① — et la preuve en deux moitiés que la table porte sous
        //  `preuve`/`preuveRendu` n'était plus rejouée du tout. Une preuve
        //  signée qu'on ne rejoue plus POURRIT EN SILENCE : la ligne bouge, la
        //  table continue de citer l'ancienne, et personne ne l'apprend. Elle
        //  se vérifie donc AVANT les deux autres chemins, et ce qu'elle trouve
        //  (régression, dérive) vaut quoi qu'en dise le relevé.
        if (e.preuveGebaut) {
          const g = preuveGebautPruefen(x.nom, e);
          if (g) preuves.push({ anker: a, quelle: g.ort, wie: "construite", par: "preuve signée (lieu + préfixe), la valeur de la variable lue à la main et dite au motif" });
          continue;
        }
        const paar = e.preuve ? preuvePaar(x.nom, e, a) : null;
        if (e.preuve && !paar) continue;                 // la faute est déjà dite
        const r = ankerPruefen(a);
        if (!r.vorschlag) {
          preuves.push({ anker: a, quelle: r.quelle, wie: r.wie || "attribut", ...(paar ? { rendu: paar.rendu, par: "relevé + preuve signée (table + rendu)" } : { par: "relevé" }) });
          continue;
        }
        const sz = sonderZiel(a);
        if (sz) { preuves.push({ anker: a, quelle: sz.ort, wie: sz.wie, par: "notation" }); continue; }
        if (paar) { preuves.push({ anker: a, quelle: paar.ort, rendu: paar.rendu, wie: "table-gelée", par: "preuve signée (table + rendu)" }); continue; }
        fehler.push(`${x.nom} : « ${a} » ne se prouve par aucun des trois chemins`);
      }
      zeile.preuveVerifiee = preuves;
    } else if (e.proposition === "ancre-a-poser") {
      const f = (e.poser || {}).datei;
      if (!f) fehler.push(`${x.nom} : une pose sans fichier`);
      else if (!existsSync(join(RACINE, f))) fehler.push(`${x.nom} : le fichier de pose « ${f} » n'existe plus`);
      else {
        // LE FICHIER DE POSE DOIT ÊTRE DANS L'ARBRE DE RENDU DE SON ÉCRAN, et
        //  s'il n'y est pas c'est une FAUTE : on demanderait de poser une ancre
        //  là où l'écran ne passe jamais. Deux de mes 91 poses nommaient la
        //  RACINE de l'écran quand l'élément est rendu trois composants plus
        //  bas (`LnPostfach` au lieu de `RechnungAbgleich`, `legacy/App.jsx` au
        //  lieu de `MeineAnfragen`) — l'arbre les portait, c'est la main qui
        //  s'est arrêtée à l'entrée. L'instrument le NOMME désormais au lieu de
        //  l'accepter en silence : une racine d'écran qui sert de lieu de pose
        //  alors que l'arbre offre des composants de module est une dérive à
        //  relire, pas une faute (parfois la racine EST le bon endroit).
        // LE FICHIER DE POSE DOIT ÊTRE DANS L'ARBRE DE RENDU DE SON ÉCRAN.
        //  Quand il n'y est pas, l'instrument ne sait pas lequel des deux a
        //  tort, et il ne le devine pas : OU la pose nomme le mauvais fichier
        //  (deux cas trouvés par la fenêtre des ancres, corrigés), OU LE LECTEUR
        //  NOMME UN ÉCRAN QUI NE REND PAS CE QU'IL LIT — trouvé trois fois ici,
        //  et c'est une question de Drehbuch, pas de pose. C'est donc une DÉRIVE
        //  NOMMÉE et non une faute : le fichier existe et rend bien l'élément ;
        //  ce qui cloche est l'accord entre les deux, et il se tranche à la
        //  lecture. (Le guetteur par « racine d'écran » a été essayé et retiré :
        //  il criait 72 fois, presque toujours à juste titre — une racine EST
        //  souvent le bon endroit. Un garde qui crie toujours n'avertit plus.)
        // UNE POSE PEUT VISER UN AUTRE ECRAN QUE CELUI DU LECTEUR, A CONDITION
        //  DE LE DIRE. Une recette d'ecran P5 est LUE sur l'ecran de la recette
        //  et VISE l'ecran que son nom designe (`hoch474-<ecran>` : le prefixe
        //  nomme la recette, le suffixe l'ecran). Confronter sa pose a l'arbre
        //  du lecteur faisait crier la garde 28 fois pour une raison qui n'en
        //  etait pas une. Quand la decision ecrit `poserFuerSchirm`, c'est
        //  CET ecran-la qu'on confronte — et la garde reste entiere : elle
        //  compare toujours a un arbre, simplement au bon.
        let dateien = new Set(x.ecrans.flatMap((s2) => s2.fichiers || []));
        let wo = x.ecrans.map((s2) => s2.schirm).join(" / ");
        if (e.poserFuerSchirm) {
          const prof = (x.citations && x.citations[0] && x.citations[0].profil) || "master";
          let w2 = null;
          try { w2 = schirmWurzeln(e.poserFuerSchirm, prof, zielKontext()); } catch { /* */ }
          if (w2 && w2.wurzeln && w2.wurzeln.length) {
            dateien = new Set(portee(zielBaum(), w2.wurzeln).map((pt) => pt.datei));
            wo = `${e.poserFuerSchirm} (l'écran VISÉ, nommé par la décision)`;
          } else {
            abweichungen.push(`${x.nom} : la décision vise l'écran « ${e.poserFuerSchirm} », qui ne résout aucune racine`);
            dateien = new Set();
          }
        }
        if (dateien.size && !dateien.has(f))
          abweichungen.push(`${x.nom} : le fichier de pose « ${f} » n'est pas dans l'arbre de rendu de ${wo} — ou la pose nomme le mauvais fichier, ou le lecteur nomme un écran qui ne rend pas ce qu'il lit`);
      }
    } else if (e.proposition === "ohne-schirm") {
      // « SANS ÉCRAN PAR DESSEIN » (décision de la coordination, 14.10.2026).
      //  Un geste que le Drehbuch déclare lui-même sans écran se joue AU BANC
      //  SEUL : il ne porte aucun `lesen[].anker`, parce que le joueur d'écran
      //  n'a rien à lire là où il n'y a pas d'écran. CE QUI SERAIT DANGEREUX
      //  SANS GARDE : « sans écran » deviendrait la sortie par le haut de tout
      //  nom qu'on ne sait pas trancher. La proposition se PROUVE donc comme
      //  les deux autres, et par la mesure : ou l'écran ne résout AUCUNE
      //  racine, ou son libellé dit lui-même qu'il n'y en a pas. Un nom dont
      //  la plupart des citations tombent sur un écran RÉEL qui ne dit rien de
      //  tel est une faute — on ne déclare pas sans écran un écran qui existe.
      const { preuves, reels, sans, reel } = lage;
      if (!sans) fehler.push(`${x.nom} : « sans écran » déclaré alors que TOUS ses écrans se résolvent et qu'aucun ne le dit — ${reels.join(" ; ")}`);
      else if (reel > sans) fehler.push(`${x.nom} : « sans écran » déclaré alors que la plupart de ses citations tombent sur un écran réel (${reel} contre ${sans}) — ${reels.join(" ; ")}`);
      else if (reel) {
        // LA PART QUI RESTE SUR UN ÉCRAN RÉEL NE DISPARAÎT PAS EN SILENCE : le
        //  retrait des citations, chez qui écrit le Drehbuch, doit se faire PAR
        //  CITATION et non par nom, sinon il emporte des lectures légitimes.
        abweichungen.push(`${x.nom} : « sans écran » pour ${sans} citation(s), mais ${reel} tombent sur un écran RÉEL qui ne dit rien de tel — ${reels.join(" ; ")} ; le retrait doit se faire PAR CITATION, pas par nom`);
      }
      // LA MARQUE POSÉE D'AVANCE N'EST PAS UNE FAUTE, mais elle ne doit pas se
      //  taire : les deux branches (celle qui retire, celle qui décide) ne
      //  fusionnent pas au même instant, et annoncer un retrait déjà fait quand
      //  il ne l'est pas encore est exactement ce qu'il faut pouvoir lire.
      if (e.retire) abweichungen.push(`${x.nom} : le retrait est annoncé (retire, ${e.retire.par || "?"} à ${e.retire.tete || "?"}) mais le nom est encore cité ${x.n} fois`);
      zeile.preuveVerifiee = preuves;
    } else fehler.push(`${x.nom} : proposition inconnue « ${e.proposition} »`);
    zeilen.push(zeile);
  }
  return { zeilen, fehler, abweichungen, portees, aPoserResolu, gesten: d.gesten, releve: d.releve, dossier: d };
}

// LE DOSSIER DES PREUVES, ÉCRIT PAR `--dossier` ET PAR `--tabelle` (24.10.2026,
//  décision de la coordination). La chaîne ne passe que `--tabelle` : tant que
//  ce mode sortait avant l'écriture des preuves, les fichiers `*-PREUVES.json`
//  restaient gelés au 14-15.10, et rien en aval ne le disait.
function ecrireDossier(d, lots, ziel) {
  const total = d.out.reduce((s, x) => s + x.n, 0);
  writeFileSync(ziel, `${JSON.stringify({ erzeugtAm: new Date().toISOString(), lots, gesten: d.gesten, releve: d.releve, noms: d.out.length, citations: total, dossier: d.out }, null, 1)}\n`);
  console.log(`dossier écrit : ${ziel}`);
  return total;
}

/**
 * LA RE-SIGNATURE (15.10.2026, commande de la chaîne demandée par la
 * coordination sur la mesure d'ANC1). Le même rouge — une décision « ancre à
 * poser » que l'app pose désormais — ne s'efface jamais tout seul : `--tabelle`
 * régénère la table DÉRIVÉE, pas les décisions SIGNÉES, donc `--pruefen`
 * resterait rouge de plus en plus fort à chaque fonte d'un lot ANC, pour un
 * nombre croissant de noms. CE QUE CETTE FONCTION FAIT, ET RIEN DE PLUS :
 * pour chaque nom qu'`aPoserResolu` nomme (la MÊME liste que le texte du
 * `fehler`, structurée), elle réécrit SA décision en `resolu`, avec l'`anker`
 * que `ankerPruefen` a trouvé — jamais une décision qu'elle n'a pas mesurée
 * elle-même, jamais une autre proposition. Le motif d'origine n'est jamais
 * perdu : il reste, précédé d'une marque datée et attribuée, pour qui relit
 * pourquoi ce nom a changé de camp. Mute `decisions` en place et rend la
 * liste des noms touchés — IDEMPOTENTE : un nom déjà `resolu` ne repasse
 * jamais ici (`aPoserResolu` ne contient que des `ancre-a-poser` encore lues).
 */
export function resigner(decisions, aPoserResolu) {
  const touches = [];
  for (const { nom, anker, quelle } of aPoserResolu) {
    const e = decisions[nom];
    if (!e || e.proposition !== "ancre-a-poser") continue;     // jamais une autre proposition
    const marque = `[RE-SIGNÉ AUTOMATIQUEMENT, ${new Date().toISOString().slice(0, 10)}, par leser-anker.mjs --resigner : L'APP POSE DÉSORMAIS CETTE ANCRE (${quelle}), passée de « ancre à poser » à « resolu ».] `;
    decisions[nom] = {
      proposition: "resolu",
      motif: marque + (e.motif || ""),
      anker,
      ...(e.vocabulaire ? { vocabulaire: e.vocabulaire } : {}),
    };
    touches.push(nom);
  }
  return touches;
}

if (process.argv[1] && process.argv[1].endsWith("leser-anker.mjs")) {
  if (process.argv.includes("--resigner")) {
    const iL0 = process.argv.indexOf("--lots");
    const LOTS0 = iL0 >= 0 && process.argv[iL0 + 1] ? process.argv[iL0 + 1].split(",") : LOTS_K7;
    const DATEIEN0 = dateienFuer(LOTS0);
    const signe = JSON.parse(readFileSync(DATEIEN0.signe, "utf8"));
    const { aPoserResolu } = pruefeTabelle(signe.decisions || {}, LOTS0, signe.encours === true);
    const touches = resigner(signe.decisions, aPoserResolu);
    if (touches.length) writeFileSync(DATEIEN0.signe, `${JSON.stringify(signe, null, 1)}\n`);
    console.log(`LAUF 4 · re-signature (lots ${LOTS0.join("+")}) : ${touches.length} décision(s) « ancre à poser » devenue(s) « resolu »${touches.length ? ` — ${touches.join(", ")}` : ""}.`);
    process.exit(0);
  }
  const iL = process.argv.indexOf("--lots");
  const LOTS = iL >= 0 && process.argv[iL + 1] ? process.argv[iL + 1].split(",") : LOTS_K7;
  const DATEIEN = dateienFuer(LOTS);
  if (process.argv.includes("--pruefen") || process.argv.includes("--tabelle")) {
    const signe = JSON.parse(readFileSync(DATEIEN.signe, "utf8"));
    const { zeilen, fehler, abweichungen, portees, gesten, releve, dossier: dz } = pruefeTabelle(signe.decisions || {}, LOTS, signe.encours === true);
    const par = {};
    for (const z of zeilen) par[z.proposition] = (par[z.proposition] || 0) + 1;
    const cit = {};
    for (const z of zeilen) cit[z.proposition] = (cit[z.proposition] || 0) + z.n;
    if (process.argv.includes("--tabelle")) {
      const ziel = DATEIEN.tabelle;
      writeFileSync(ziel, `${JSON.stringify({ ...signe, erzeugtAm: new Date().toISOString(), gesten, releve,
        noms: zeilen.length, citations: zeilen.reduce((s, z) => s + z.n, 0), parProposition: par, citationsParProposition: cit,
        zeilen }, null, 1)}\n`);
      console.log(`table écrite : ${ziel}`);
      ecrireDossier(dz, LOTS, DATEIEN.preuves);
    }
    for (const x of fehler) console.error(x);
    for (const x of abweichungen) console.log(`(dérive, non bloquante) ${x}`);
    console.log(`LAUF 4 · table du lecteur : ${zeilen.length} nom(s) encore au tas, ${zeilen.reduce((s, z) => s + z.n, 0)} citations ; ${JSON.stringify(par)} ; citations ${JSON.stringify(cit)} ; ${portees.length} décision(s) PORTÉE(S) et sortie(s) du tas ; ${fehler.length} faute(s), ${abweichungen.length} dérive(s).`);
    process.exit(fehler.length ? 1 : 0);
  }
  const d = dossier(LOTS);
  const total = d.out.reduce((s, x) => s + x.n, 0);
  if (process.argv.includes("--dossier")) ecrireDossier(d, LOTS, DATEIEN.preuves);
  console.log(`LAUF 4 · lecteur : ${d.gesten} gestes, relevé ${d.releve} ancres, ${d.out.length} noms non résolus, ${total} citations (lots ${LOTS.join("+")}), ${d.fehler.length} faute(s) de schéma.`);
  process.exit(d.fehler.length ? 1 : 0);
}
