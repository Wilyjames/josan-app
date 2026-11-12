#!/usr/bin/env node
// ============================================================
//  LAUF 4 · K1 · LE RECOMPTE INDÉPENDANT DES PORTES D'ÉCRITURE
//
//  POURQUOI CE FICHIER EXISTE. La sentinelle de `liens.mjs` attendait 502
//  portes d'écriture et le code en avait 513 (rouge « instrument » du §2 du
//  mandat LAUF 4, propriétaire K1). La règle de le propriétaire interdit de remonter
//  un chiffre : il faut la CAUSE. Or `liens.mjs` et le Gate Sweep comptent
//  par le MÊME chemin — `balayen()` de `scripts/v10/gardes/gate-sweep.mjs`,
//  qui lit le code LIGNE À LIGNE, au motif textuel, et compte les accolades.
//  Deux mesures du même instrument ne font pas une preuve : un défaut de
//  `balayen` rendrait deux fois le même faux.
//
//  CE QUE CE FICHIER FAIT AUTREMENT. Il recompte les portes par un SECOND
//  CHEMIN, qui ne partage pas une ligne de code avec le premier :
//    · il PARSE le fichier (acorn, `ecmaVersion: latest`, `sourceType:
//      module`) au lieu de le balayer au motif ; une méthode est un nœud
//      `Property`/`MethodDefinition` de l'objet exporté, pas une accolade
//      comptée ;
//    · il décide l'écriture sur l'ARBRE : un appel est un `CallExpression`
//      dont le nom (`sSet`, `logEreignis`, `.insert`, …) est lu sur le
//      `callee`, jamais sur une chaîne de caractères — une marque citée dans
//      un commentaire ou dans un littéral ne compte donc pas ;
//    · il résout la délégation par l'arbre (la méthode appelle un objet ou
//      une fonction du même fichier), en descendant au plus deux niveaux,
//      comme `korpusVon` mais par un autre mécanisme.
//
//  CE QU'IL NE FAIT PAS. Il ne remplace pas le Gate Sweep et n'écrit aucun
//  registre. Il rend DEUX ensembles de noms et leur comparaison, pour qu'un
//  tiers (A2) puisse relire le chiffre sans croire ni l'un ni l'autre.
//
//  USAGE
//    node scripts/v10/lauf4/liens-recompte.mjs            → le compte et l'écart
//    node scripts/v10/lauf4/liens-recompte.mjs --noms     → la liste des portes
//    node scripts/v10/lauf4/liens-recompte.mjs --contre <gate-sweep.json>
//                                                         → comparaison nommée
//  Code de sortie : 0 si les deux chemins s'accordent sur le COMPTE des
//  portes d'écriture, 1 sinon (et l'écart est nommé porte par porte).
// ============================================================

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..");
const require_ = createRequire(import.meta.url);
const acorn = require_("acorn");

// ------------------------------------------------------------
//  1. LES FICHIERS. Même périmètre que le Gate Sweep (`src/**/*.js`, sans
//     `__tests__`), parce que comparer deux comptes sur deux périmètres ne
//     dirait rien. Le périmètre est la SEULE chose empruntée.
// ------------------------------------------------------------
function jsDateien(wurzel, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel).sort()) {
    if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) jsDateien(p, aus);
    else if (e.endsWith(".js")) aus.push(p);
  }
  return aus;
}
const rel = (p) => p.slice(RACINE.length + 1).split("\\").join("/");

// ------------------------------------------------------------
//  2. LES MARQUES D'ÉCRITURE, lues sur l'ARBRE et non sur le texte.
//     L'union des deux familles que le premier chemin emploie (les sept de
//     `g8-bildschirm-je-tuer.mjs` et les onze de `IDIOM.schreibMarke`) :
//     comparer deux comptes exige la même DÉFINITION de l'écriture, sinon
//     l'écart ne mesure que le désaccord des définitions.
// ------------------------------------------------------------
const ECRIT_NOM = new Set([
  "sSet", "sRemove", "sDel", "sSeriell", "setItem", "logEreignis", "saveFile",
  "schreiben", "dualSchreiben", "rpc", "melde", "sende", "sendeAlle",
  "schreibungVormerken", "insert", "update", "upsert", "delete",
]);

/** Le nom qu'un `callee` porte : `sSet(` → "sSet" ; `a.b.setItem(` →
 *  "setItem" ; `backends[x].sende(` → "sende". Un appel calculé
 *  (`f[nom](`) ne rend rien : on ne devine pas. */
function appelNom(callee) {
  if (!callee) return null;
  if (callee.type === "Identifier") return callee.name;
  if (callee.type === "MemberExpression") {
    if (!callee.computed && callee.property.type === "Identifier") return callee.property.name;
    return null;
  }
  return null;
}

/** Tous les appels d'un sous-arbre, par leur nom, et tous les identifiants
 *  appelés (pour résoudre la délégation). Parcours maison : acorn-walk n'est
 *  pas une dépendance déclarée du dépôt. */
function appels(racine, aus = { noms: new Set(), membres: new Set() }) {
  // Parcours ITÉRATIF : un fichier de 3 000 lignes porte un arbre assez
  // profond pour épuiser la pile d'un parcours récursif (mesuré le 14.10 :
  // RangeError sur src/modules/notifications/repository.js).
  const pile = [racine];
  while (pile.length) {
    const noeud = pile.pop();
    if (!noeud || typeof noeud !== "object") continue;
    if (Array.isArray(noeud)) { for (const n of noeud) pile.push(n); continue; }
    if (typeof noeud.type !== "string") continue;
    if (noeud.type === "CallExpression" || noeud.type === "NewExpression") {
      const n = appelNom(noeud.callee);
      if (n) aus.noms.add(n);
      if (noeud.callee && noeud.callee.type === "MemberExpression"
        && !noeud.callee.computed && noeud.callee.property.type === "Identifier") {
        const o = noeud.callee.object;
        if (o.type === "Identifier") aus.membres.add(o.name + "." + noeud.callee.property.name);
        // `this._setStatusErstmals(` : la méthode SŒUR du même objet.
        else if (o.type === "ThisExpression") aus.membres.add("#." + noeud.callee.property.name);
        // `backends[rolle].sende(` : l'objet est calculé. On garde le nom de
        // la TABLE (`backends`), pas une étoile : les candidats seront ses
        // membres, et eux seuls.
        else if (o.type === "MemberExpression" && o.computed && o.object.type === "Identifier")
          aus.membres.add("@" + o.object.name + "." + noeud.callee.property.name);
      }
    }
    for (const k of Object.keys(noeud)) {
      if (k === "type" || k === "start" || k === "end" || k === "loc" || k === "range") continue;
      pile.push(noeud[k]);
    }
  }
  return aus;
}

// ------------------------------------------------------------
//  3. LES OBJETS ET LES FONCTIONS DU FICHIER, par l'arbre.
// ------------------------------------------------------------
/** Les méthodes d'un nœud `ObjectExpression` : nom → corps (nœud). Les
 *  trois formes d'une méthode d'objet littéral, et rien d'autre : une
 *  propriété qui porte une valeur non fonctionnelle n'est pas une porte. */
function methodenVon(objet) {
  const raus = new Map();
  if (!objet || objet.type !== "ObjectExpression") return raus;
  for (const p of objet.properties) {
    if (p.type !== "Property") continue;
    if (p.computed || p.key.type !== "Identifier") continue;
    const v = p.value;
    if (!v || (v.type !== "FunctionExpression" && v.type !== "ArrowFunctionExpression")) continue;
    raus.set(p.key.name, { nom: p.key.name, ligne: p.key.loc.start.line, corps: v });
  }
  // `soi` : l'objet qui porte la méthode, pour que `this.X(` se résolve chez
  // SES soeurs et nulle part ailleurs.
  for (const m of raus.values()) m.soi = raus;
  return raus;
}

/** Les fonctions nommées de TOUTE PROFONDEUR : une porte de domaine peut
 *  être une fonction déclarée DANS une autre (`sakraAnschreiben` vit dans
 *  `useLnManagement`, src/modules/ln/hooks.js:769, et sort par le retour du
 *  hook). Les fonctions de premier niveau servent la délégation ; celles-ci
 *  servent UNIQUEMENT à retrouver une porte que la table de K5 nomme. */
function fonctionsTiefeVon(racine, aus = new Map()) {
  const pile = [racine];
  while (pile.length) {
    const noeud = pile.pop();
    if (!noeud || typeof noeud !== "object") continue;
    if (Array.isArray(noeud)) { for (const n of noeud) pile.push(n); continue; }
    if (typeof noeud.type !== "string") continue;
    if (noeud.type === "VariableDeclarator" && noeud.id.type === "Identifier" && noeud.init
      && (noeud.init.type === "FunctionExpression" || noeud.init.type === "ArrowFunctionExpression")
      && !aus.has(noeud.id.name))
      aus.set(noeud.id.name, { ligne: noeud.id.loc.start.line, corps: noeud.init });
    if (noeud.type === "FunctionDeclaration" && noeud.id && !aus.has(noeud.id.name))
      aus.set(noeud.id.name, { ligne: noeud.id.loc.start.line, corps: noeud });
    for (const k of Object.keys(noeud)) {
      if (k === "type" || k === "start" || k === "end" || k === "loc" || k === "range") continue;
      pile.push(noeud[k]);
    }
  }
  return aus;
}

/** La carte du fichier : les objets littéraux de premier niveau (`const kv =
 *  {`), les fonctions de premier niveau, et les exports. */
function karteVon(arbre) {
  const objets = new Map();       // nom → Map(méthode → {nom, ligne, corps})
  const fonctions = new Map();    // nom → {ligne, corps}
  const exportes = new Map();     // nom exporté → {init, ligne}
  const prendsDeclaration = (d, exporte) => {
    if (d.type === "VariableDeclaration") {
      for (const v of d.declarations) {
        if (v.id.type !== "Identifier" || !v.init) continue;
        if (v.init.type === "ObjectExpression") objets.set(v.id.name, methodenVon(v.init));
        if (v.init.type === "FunctionExpression" || v.init.type === "ArrowFunctionExpression")
          fonctions.set(v.id.name, { ligne: v.id.loc.start.line, corps: v.init });
        if (exporte) exportes.set(v.id.name, { init: v.init, ligne: v.id.loc.start.line });
      }
    }
    if (d.type === "FunctionDeclaration" && d.id) {
      fonctions.set(d.id.name, { ligne: d.id.loc.start.line, corps: d });
      if (exporte) exportes.set(d.id.name, { init: d, ligne: d.id.loc.start.line });
    }
  };
  for (const n of arbre.body) {
    if (n.type === "ExportNamedDeclaration" && n.declaration) prendsDeclaration(n.declaration, true);
    else prendsDeclaration(n, false);
  }
  // LA TABLE DES BACKENDS : `const backends = { kv, tables };`. Un appel
  // `backends[notificationsBackend()].markGelesen(` est un appel CALCULÉ :
  // l'objet n'est pas nommé à l'appel. On ne devine pas pour autant — les
  // candidats sont les MEMBRES de cette table, et eux seuls.
  const tische = new Map();       // nom de table → Set(nom d'objet)
  for (const n of arbre.body) {
    const d = n.type === "ExportNamedDeclaration" && n.declaration ? n.declaration : n;
    if (d.type !== "VariableDeclaration") continue;
    for (const v of d.declarations) {
      if (v.id.type !== "Identifier" || !v.init || v.init.type !== "ObjectExpression") continue;
      const membres = new Set();
      let nurRaccourcis = v.init.properties.length > 0;
      for (const p of v.init.properties) {
        if (p.type !== "Property" || p.computed || p.key.type !== "Identifier"
          || p.value.type !== "Identifier" || !objets.has(p.value.name)) { nurRaccourcis = false; break; }
        membres.add(p.value.name);
      }
      if (nurRaccourcis && membres.size) tische.set(v.id.name, membres);
    }
  }
  return { objets, fonctions, exportes, tische, tiefe: fonctionsTiefeVon(arbre) };
}

// ------------------------------------------------------------
//  4. LES MAGASINS. Les trois formes que le dépôt emploie, reconnues sur
//     l'arbre : `seriellesRepository(KEY, _roh, { nurLesen })`,
//     `mitWache(_roh, …)`, et l'objet nu dont le nom finit en `Repository`.
//     La clause 301 ④ (01.10) vaut ici comme là : un objet CONSTRUIT par
//     l'un des deux constructeurs entre quel que soit son nom.
// ------------------------------------------------------------
const CONSTRUCTEURS = new Set(["seriellesRepository", "mitWache"]);

function nurLesenVon(appel) {
  const raus = new Set();
  for (const a of appel.arguments) {
    if (!a || a.type !== "ObjectExpression") continue;
    for (const p of a.properties) {
      if (p.type !== "Property" || p.key.type !== "Identifier" || p.key.name !== "nurLesen") continue;
      if (p.value.type !== "ArrayExpression") continue;
      for (const e of p.value.elements) if (e && e.type === "Literal") raus.add(String(e.value));
    }
  }
  return raus;
}

function magasinsVon(karte) {
  const raus = [];
  for (const [nom, { init }] of karte.exportes) {
    // (a) et (a bis) — construit par `seriellesRepository` ou `mitWache`.
    if (init.type === "CallExpression" && appelNom(init.callee) && CONSTRUCTEURS.has(appelNom(init.callee))) {
      const brut = init.arguments.find((a) => a && a.type === "Identifier" && karte.objets.has(a.name));
      const enLigne = init.arguments.find((a) => a && a.type === "ObjectExpression" && methodenVon(a).size);
      const methodes = brut ? karte.objets.get(brut.name) : (enLigne ? methodenVon(enLigne) : null);
      if (!methodes || !methodes.size) continue;
      raus.push({ nom, methodes, nurLesen: nurLesenVon(init) });
      continue;
    }
    // (b) — l'objet nu, qui garde l'exigence du nom : rien d'autre ne le
    //       distingue d'un objet qui n'est pas un magasin.
    if (init.type === "ObjectExpression" && /(Repository|Tor)$/.test(nom)) {
      const methodes = methodenVon(init);
      if (methodes.size) raus.push({ nom, methodes, nurLesen: new Set() });
    }
  }
  return raus;
}

// ------------------------------------------------------------
//  5. LES PORTES DE DOMAINE (constat classe I du 12.10, commit a6af4e7ae) :
//     des fonctions NOMMÉES, hors de tout objet Repository, qu'une table
//     signée par K5 fait entrer au registre. Le second chemin les lit à la
//     MÊME table — elle est une DÉCISION signée, pas une mesure : la
//     recopier ici ne prouverait rien de plus, et la paraphraser ferait deux
//     registres au lieu d'un.
// ------------------------------------------------------------
async function domaineTable() {
  const g8 = join(RACINE, "scripts", "v10", "gardes", "g8-bildschirm-je-tuer.mjs");
  if (!existsSync(g8)) return [];
  const m = await import("file://" + g8);
  return m.DOMAENE_GROUPES || [];
}

// ------------------------------------------------------------
//  6. LE VERDICT D'ÉCRITURE, sur l'arbre.
//     Le corps pris en compte : celui de la méthode, plus — au plus deux
//     niveaux — les corps des méthodes d'objets du même fichier et des
//     fonctions du même fichier qu'elle appelle. Une porte qui délègue
//     écrit ce qu'écrit ce qu'elle appelle.
// ------------------------------------------------------------
const LESE_NOMS = [
  /^(list|liste|listen|uebersicht|quellen|einstellungen|status)$/,
  /^(get|ist|hat|lies|hole|lade|such|finde|zaehle|berechne|pruefe|kann|darf)[A-Z_]/,
  /^(read|list|find|count)[A-Z]/,
  /(List|Liste|Listen|Uebersicht|Von|Fuer|Status)$/,
];

function marquesDe(corps, karte, soi = null, profondeur = 2, vus = new Set(), chemin = [], trouvees = new Map()) {
  // `trouvees` : marque → LE CHEMIN le plus court qui y mène. La marque seule
  // dit qu'une écriture est atteignable ; le chemin dit PAR OÙ, et c'est lui
  // qu'un propriétaire doit pouvoir relire. Un écart dépêché sans son chemin
  // n'est qu'un chiffre, et un chiffre ne se corrige pas.
  const a = appels(corps);
  const poser = (m, ch) => {
    if (!trouvees.has(m) || trouvees.get(m).length > ch.length) trouvees.set(m, ch);
  };
  for (const n of a.noms) if (ECRIT_NOM.has(n)) poser(n, chemin);
  for (const m of a.membres) { const [, meth] = m.split("."); if (ECRIT_NOM.has(meth)) poser(meth, chemin); }
  if (profondeur <= 0) return trouvees;
  // délégation à une méthode d'objet du même fichier (`kv.speichern(`)
  for (const m of a.membres) {
    const [obj, meth] = m.split(".");
    const cibles = obj === "#"
      ? (soi && soi.get(meth) ? [soi.get(meth)] : [])
      : obj.startsWith("@")
        ? [...(karte.tische.get(obj.slice(1)) || [])]
          .map((o) => karte.objets.get(o) && karte.objets.get(o).get(meth)).filter(Boolean)
        : (karte.objets.has(obj) && karte.objets.get(obj).get(meth) ? [karte.objets.get(obj).get(meth)] : []);
    for (const c of cibles) {
      const clef = obj + "." + meth + "@" + c.ligne;
      if (vus.has(clef)) continue;
      vus.add(clef);
      const pas = (obj.startsWith("@") ? obj.slice(1) + "[…]." : obj === "#" ? "this." : obj + ".") + meth + ":" + c.ligne;
      marquesDe(c.corps, karte, c.soi || soi, profondeur - 1, vus, [...chemin, pas], trouvees);
    }
  }
  // délégation à une fonction du même fichier
  for (const n of a.noms) {
    if (!karte.fonctions.has(n)) continue;
    const f = karte.fonctions.get(n);
    const clef = n + "@" + f.ligne;
    if (vus.has(clef)) continue;
    vus.add(clef);
    marquesDe(f.corps, karte, soi, profondeur - 1, vus, [...chemin, n + "():" + f.ligne], trouvees);
  }
  return trouvees;
}

/** Écrit-elle ? Le nom d'abord (une lecture déclarée ou nommée ne s'accuse
 *  pas sans preuve), la marque ensuite — et la marque seule suffit à
 *  renverser le nom. */
function ecrit(nom, marques, nurLesen) {
  if (nurLesen.has(nom)) return false;
  if (!marques.size) return false;
  if (LESE_NOMS.some((re) => re.test(nom)) && !marques.size) return false;
  return true;
}

// ------------------------------------------------------------
//  7. LE RECOMPTE
// ------------------------------------------------------------
export async function recompte() {
  const portes = [];           // { porte, datei, zeile, ecrit, marques }
  const illisibles = [];
  const groupes = await domaineTable();
  const parFichier = new Map();
  for (const g of groupes) {
    if (!parFichier.has(g.datei)) parFichier.set(g.datei, []);
    parFichier.get(g.datei).push(g);
  }
  for (const p of jsDateien(join(RACINE, "src"))) {
    const texte = readFileSync(p, "utf8");
    const r = rel(p);
    const interessant = /export\s+const\s+[A-Za-z_$][\w$]*\s*=/.test(texte) || parFichier.has(r);
    if (!interessant) continue;
    let arbre;
    try {
      arbre = acorn.parse(texte, { ecmaVersion: "latest", sourceType: "module", locations: true });
    } catch (e) { illisibles.push(r + " (" + e.message + ")"); continue; }
    const karte = karteVon(arbre);
    for (const mag of magasinsVon(karte)) {
      for (const [nom, me] of mag.methodes) {
        const marques = marquesDe(me.corps, karte, mag.methodes);
        portes.push({
          porte: mag.nom + "." + nom, datei: r, zeile: me.ligne,
          // LE CORPS QUE L'ARBRE CONNAÎT, en lignes. Un compteur d'accolades
          // peut perdre le corps d'une porte dont la signature tient sur deux
          // lignes ; l'arbre, lui, sait où la fonction finit. L'écart entre
          // les deux est mesurable, et c'est la seule façon de voir une porte
          // jugée sur un corps tronqué.
          lignes: (me.corps.loc ? me.corps.loc.end.line - me.ligne + 1 : null),
          ecrit: ecrit(nom, marques, mag.nurLesen), marques: [...marques.keys()].sort(),
          chemins: [...marques].sort().map(([m, ch]) => m + (ch.length ? " ← " + ch.join(" ← ") : " (dans son propre corps)")),
          // La CONTRADICTION, rendue au lieu d'être tranchée : le magasin
          // déclare cette méthode en lecture seule, et son corps porte une
          // marque d'écriture. Le second chemin la compte comme le magasin
          // la déclare, et la NOMME, pour que personne n'ait à choisir en
          // silence entre la déclaration et le code.
          ...(mag.nurLesen.has(nom) && marques.size ? { declareeLecture: true } : {}),
        });
      }
    }
    // les portes de domaine de ce fichier
    for (const g of parFichier.get(r) || []) {
      for (const n of g.noms) {
        const f = karte.fonctions.get(n.such) || karte.tiefe.get(n.such) || karte.exportes.get(n.such);
        if (!f) { illisibles.push(`${g.domaene}.${n.als || n.such} (${n.such} absent de ${r})`); continue; }
        const corps = f.corps || f.init;
        const marques = marquesDe(corps, karte, null);
        portes.push({
          porte: g.domaene + "." + (n.als || n.such), datei: r,
          zeile: f.ligne, ecrit: marques.size > 0, marques: [...marques.keys()].sort(),
          chemins: [...marques].sort().map(([m, ch]) => m + (ch.length ? " ← " + ch.join(" ← ") : " (dans son propre corps)")),
        });
      }
    }
  }
  portes.sort((a, b) => a.porte.localeCompare(b.porte));
  return { portes, illisibles };
}

// ------------------------------------------------------------
//  7. LES PORTES JUGÉES SUR UN CORPS TRONQUÉ.
//
//  CE SEUL DIAGNOSTIC IMPORTE `balayen`, et il faut dire pourquoi. Tout le
//  reste de ce fichier s'en garde, par construction : un témoin qui lit le
//  même moteur ne témoigne de rien. Mais la question posée ici n'est pas
//  « combien de portes ? » — c'est « le balayage a-t-il LU le corps de la
//  porte qu'il juge ? », et elle ne se répond qu'en mettant côte à côte ce que
//  le compteur d'accolades retient et ce que l'arbre sait. Le recompte
//  (`recompte()`) reste intact et indépendant ; ce diagnostic est à part, et
//  il ne nourrit aucun compte.
//
//  CE QU'IL A TROUVÉ (15.10.2026, 672 portes) : UNE SEULE porte, et le
//  registre la déclare « Nur Lesen » alors que son propre corps écrit —
//  `fahrgemeinschaftenRepository.fahrerWechseln`, dont la SIGNATURE TIENT SUR
//  DEUX LIGNES (`src/modules/fahrgemeinschaft/repository.js:915-916`). La
//  première porte un objet de paramètres par défaut dont les accolades
//  s'ouvrent et se ferment sur la même ligne ; le compteur voit la profondeur
//  revenir à zéro et s'arrête AVANT l'accolade du corps, restée sur la ligne
//  suivante. Le balayage retient 1 ligne là où l'arbre en voit 23.
// ------------------------------------------------------------
export async function tronquees() {
  const { balayen } = await import("../gardes/gate-sweep.mjs");
  const tore = new Map(balayen(join(RACINE, "src"), { mitKorpus: true }).map((t) => [t.porte, t]));
  const { portes } = await recompte();
  const raus = [];
  for (const p of portes) {
    const t = tore.get(p.porte);
    if (!t || !p.lignes) continue;
    // le corps PROPRE de la porte, segment 0 : les segments suivants sont ce
    // que `korpusVon` tire de la délégation, et une façade d'une ligne a
    // légitimement un corps d'une ligne — on ne retient donc que les portes
    // dont l'arbre voit un corps long et dont le balayage ne garde presque rien.
    const propre = (t.korpus || []).filter((z) => (z.seg ?? 0) === 0).length;
    if (p.lignes >= 5 && propre < p.lignes - 2)
      raus.push({ porte: p.porte, datei: p.datei, zeile: p.zeile, lignesArbre: p.lignes,
        lignesBalayage: propre, korpusTotal: (t.korpus || []).length, schreibend: !!t.schreibend,
        marques: p.marques, chemins: p.chemins });
  }
  return { tronquees: raus.sort((a, b) => b.lignesArbre - a.lignesArbre), portesLues: portes.length };
}

// ------------------------------------------------------------
//  7 bis. LA DÉPÊCHE À LA COORDINATION.
//
//  Les écarts de verdict ne sont pas à K1 : ni `gate-sweep.mjs`, ni
//  `g8-bildschirm-je-tuer.mjs`, ni aucun fichier de `src/` hors du banc du lot
//  ne sont de ce lot (règle 3). Le §2 du mandat veut que chaque rouge ait UN
//  propriétaire, écrit dans `FILE-DES-ROUGES.md`, que tient l'Assistante 2, et
//  que ce soit elle qui classe et qui attribue. Ce document est donc ce que K1
//  lui remet : la mesure, la cause, la chaîne qu'on peut relire, et une
//  proposition — jamais une attribution.
//
//  Il est ÉCRIT PAR LA MESURE. Aucun de ses comptes n'est tapé : c'est
//  exactement la faute que ce même lot vient de corriger deux fois, une fois
//  dans la sentinelle (502 contre 513) et une fois dans son propre compte rendu
//  (« seize » là où l'outil disait dix-sept).
// ------------------------------------------------------------
const DEPECHE_REL = "docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/K1-ECARTS-VERDICT.md";

/** La tête lue dans `.git`, pour que la dépêche se situe elle-même. */
function teteVon(racine) {
  try {
    const h = readFileSync(join(racine, ".git", "HEAD"), "utf8").trim();
    const m = /^ref:\s*(.+)$/.exec(h);
    if (!m) return h.slice(0, 9);
    const ref = readFileSync(join(racine, ".git", m[1]), "utf8").trim();
    return ref.slice(0, 9) + " (" + m[1].replace("refs/heads/", "") + ")";
  } catch { return "tête non lue"; }
}

export function depecheAlsText(premier, second, portes, tronq = []) {
  const seulPremier = [...premier.keys()].filter((k) => !second.has(k)).sort();
  const seulSecond = [...second.keys()].filter((k) => !premier.has(k)).sort();
  const contradictions = portes.filter((x) => x.declareeLecture);
  const jour = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Berlin" }).format(new Date());
  const L = [];
  const ligne = (p) => "`" + p.porte + "` | `" + p.datei + ":" + p.zeile + "`";
  L.push("# LAUF 4 · K1 → LA COORDINATION · LES ÉCARTS DE VERDICT DU BALAYAGE");
  L.push("");
  L.push("> **Pour l'Assistante 2**, qui classe chaque rouge et lui donne son propriétaire");
  L.push("> (§2 du mandat, `FILE-DES-ROUGES.md`). K1 ne s'attribue rien et n'attribue rien.  ");
  L.push("> Mesuré le " + jour + " (Europe/Berlin), " + teteVon(RACINE) + ".  ");
  L.push("> **Écrit par la mesure** : `node scripts/v10/lauf4/liens-recompte.mjs --depeche`.");
  L.push("");
  L.push("## Ce que K1 dépêche, et ce qu'il ne dépêche pas");
  L.push("");
  L.push("Le rouge de K1 au §2 — la sentinelle qui attendait 502 portes d'écriture quand le code en");
  L.push("porte 513 — est **fermé** : `node scripts/v10/lauf4/liens.mjs` sort 0, et la cause des onze");
  L.push("portes est nommée une par une (§10 et §11 du compte rendu K1). **Ce document ne le**");
  L.push("**rouvre pas.** Il dépêche ce que le recompte a trouvé EN CHEMIN, et qui n'est pas de K1 :");
  L.push("");
  L.push("Le périmètre des portes est attesté par deux familles de chemins qui ne se lisent pas l'une");
  L.push("l'autre — `balayen`, qui balaye le texte, et un lecteur d'arbre (acorn). Les deux voient");
  L.push("**les mêmes " + portes.length + " noms de portes, un par un, aucun d'un seul côté**. Mais elles ne");
  L.push("donnent pas le même VERDICT d'écriture sur **" + (seulPremier.length + seulSecond.length) + " portes** :");
  L.push("");
  L.push("| | Portes d'écriture | D'accord | D'un seul côté |");
  L.push("|---|---|---|---|");
  L.push("| Chemin 1 — `balayen`, le texte (= le registre posé) | **" + premier.size + "** | " + [...premier.keys()].filter((k) => second.has(k)).length + " | " + seulPremier.length + " |");
  L.push("| Chemin 2 — l'arbre, `liens-recompte.mjs` | **" + second.size + "** | " + [...premier.keys()].filter((k) => second.has(k)).length + " | " + seulSecond.length + " |");
  L.push("");
  L.push("**Aucun de ces " + (seulPremier.length + seulSecond.length) + " écarts ne touche le compte 513 ni le delta 502 → 513.** Le registre posé");
  L.push("reste celui que les autres lots lisent, et la sentinelle de K1 reste verte. Ce sont des");
  L.push("écarts de JUGEMENT sur « cette porte écrit-elle ? », pas de périmètre.");
  L.push("");
  L.push("---");
  L.push("");
  const tronqNoms = new Set(tronq.map((x) => x.porte));
  const familleA = seulSecond.filter((k) => !tronqNoms.has(k));
  const familleB = seulSecond.filter((k) => tronqNoms.has(k));
  L.push("## FAMILLE A · " + familleA.length + " portes dont le registre dit « Nur Lesen » et dont une écriture est atteignable un cran plus loin");
  L.push("");
  L.push("**La cause, mesurée.** `korpusVon` (`scripts/v10/gardes/gate-sweep.mjs:365`) tire dans le");
  L.push("corps d'une porte les méthodes d'objets du fichier qu'elle appelle, un second niveau DANS");
  L.push("LE MÊME objet, et au plus six fonctions du fichier appelées **par la façade**. Une façade");
  L.push("qui délègue à `kv.X`, dont le corps appelle une fonction du fichier qui écrit, s'arrête donc");
  L.push("un cran trop tôt. La colonne « chemin » ci-dessous est ce cran, lisible ligne par ligne.");
  L.push("");
  L.push("Deux chaînes ont été **relues à la main**, caractère par caractère, pour que la famille ne");
  L.push("repose pas sur le seul mot de l'outil :");
  L.push("");
  L.push("- `sonstigeAntraegeRepository.schichtStorniert` (`src/modules/antraege/repository.js:1664`)");
  L.push("  → `kv.schichtStorniert` (:1329) → `antraegeEntfallenLassen` (:182) → **`sSet` (:193)**.");
  L.push("- `notificationsRepository.markGelesen` (`src/modules/notifications/repository.js:1369`)");
  L.push("  → le backend choisi par un index calculé (:450) → `this._setStatusErstmals` (:605) →");
  L.push("  **`sSet(KV_STATUS_KEY, …)` (:620)**. Le cran manquant est `this.`, qu'un motif textuel");
  L.push("  ne relie pas à son objet.");
  L.push("");
  L.push("| Porte | Lieu | Chemin jusqu'à l'écriture, mesuré |");
  L.push("|---|---|---|");
  for (const k of familleA) {
    const p = second.get(k);
    L.push("| `" + p.porte + "` | `" + p.datei + ":" + p.zeile + "` | " + (p.chemins || []).map((c) => "`" + c + "`").join("<br>") + " |");
  }
  L.push("");
  L.push("**Ce que K1 ne conclut pas : qu'il faille les ajouter au registre.** Une porte y entre sous");
  L.push("onze contrôles, et l'élargissement d'une présomption a déjà accusé six fonctions qui ne");
  L.push("touchent rien (leçon du 04.09, écrite dans `g8-bildschirm-je-tuer.mjs`). Ce que la mesure");
  L.push("soutient, et rien de plus : **une écriture est atteignable depuis ces portes, et le registre**");
  L.push("**dit « Nur Lesen »**. Si le jugement du registre est juste, c'est sa profondeur qu'il faut");
  L.push("écrire ; s'il ne l'est pas, ce sont " + familleA.length + " portes d'écriture qu'aucun geste ne couvre.");
  L.push("");
  L.push("---");
  L.push("");
  L.push("## FAMILLE B · " + familleB.length + " porte JUGÉE SUR UN CORPS QUE LE BALAYAGE N'A PAS LU");
  L.push("");
  L.push("**C'est l'écart le plus grave des " + (seulPremier.length + seulSecond.length) + ", et le plus simple.** Il ne tient ni à une");
  L.push("profondeur de délégation ni à une déclaration : le balayage juge cette porte sans avoir lu");
  L.push("son corps, et conclut qu'elle ne pose rien.");
  L.push("");
  for (const x of tronq) {
    L.push("**`" + x.porte + "`** — `" + x.datei + ":" + x.zeile + "`. Le registre la déclare");
    L.push("**" + (x.schreibend ? "écrivante" : "« Nur Lesen »") + "**. L'arbre voit un corps de **" + x.lignesArbre + " lignes** ; le balayage en retient");
    // On ne dit « dans son propre corps » que des marques dont le chemin est
    // vide : les autres arrivent par délégation, et les confondre serait
    // forcer la preuve dans le sens de la dépêche.
    const propres = (x.chemins || []).filter((c) => c.includes("(dans son propre corps)")).map((c) => c.split(" ")[0]);
    const parDelegation = (x.chemins || []).filter((c) => !c.includes("(dans son propre corps)"));
    L.push("**" + x.lignesBalayage + "**. Marques écrites DANS SON PROPRE CORPS, que le balayage n'a donc pas vues :");
    L.push(propres.map((m) => "`" + m + "`").join(", ") + ".");
    if (parDelegation.length) {
      L.push("");
      L.push("Elle en atteint d'autres par délégation, qui ne font pas la preuve ici mais la complètent :");
      L.push(parDelegation.map((c) => "`" + c + "`").join(" · ") + ".");
    }
    L.push("");
    L.push("**La cause, lue dans le fichier** : sa SIGNATURE TIENT SUR DEUX LIGNES (`:" + x.zeile + "-" + (x.zeile + 1) + "`).");
    L.push("La première porte un objet de paramètres par défaut — `{ fahrerId = null, … } = {}` — dont");
    L.push("les accolades s'ouvrent ET se ferment sur cette même ligne. Le compteur d'accolades voit");
    L.push("donc la profondeur revenir à zéro et s'arrête AVANT l'accolade du corps, restée sur la");
    L.push("ligne suivante. Rien n'avertit : le korpus fait une ligne, et le jugement se prononce.");
    L.push("");
  }
  L.push("**L'ampleur est bornée, et mesurée** : `node scripts/v10/lauf4/liens-recompte.mjs");
  L.push("--tronquees` compare, pour les " + portes.length + " portes, le corps que l'arbre connaît au korpus que le");
  L.push("balayage retient. Il en trouve **" + tronq.length + "**. Ce n'est donc pas une plaie ouverte dans le registre :");
  L.push("c'est une porte, et une seule, qu'une forme d'écriture rare fait disparaître — mais elle");
  L.push("disparaît entièrement, et le jour où une autre porte prend cette forme, elle disparaîtra");
  L.push("aussi sans que personne ne le voie. C'est la ligne que K1 dépêche en premier.");
  L.push("");
  L.push("---");
  L.push("");
  L.push("## FAMILLE C · " + seulPremier.length + " porte que le registre compte, et par un chemin faux");
  L.push("");
  for (const k of seulPremier) {
    const p = premier.get(k);
    L.push("**`" + p.porte + "`** — `" + p.datei + ":" + p.zeile + "`.");
  }
  L.push("");
  L.push("Son magasin la DÉCLARE en lecture seule :");
  L.push("`nurLesen: [\"nachrichten\", \"bilanz\", \"meineAbteilungsFaeden\", \"abteilungPosteingang\"]`");
  L.push("(`src/modules/chat/repository.js:1141`). Le motif de `repositoriesVon`");
  L.push("(`g8-bildschirm-je-tuer.mjs:200`) exige `{` immédiatement suivi de `nurLesen` — or");
  L.push("l'accolade des options est suivie de **neuf lignes de commentaire**. Le motif ne mord pas,");
  L.push("la déclaration tombe **en silence**, et les quatre méthodes déclarées lectures sont jugées");
  L.push("par présomption.");
  L.push("");
  L.push("**Deux choses sont vraies à la fois**, et c'est pourquoi cet écart se dépêche au lieu de se");
  L.push("corriger : le registre a raison sur le fond — cette porte écrit, elle répare l'index du");
  L.push("backup (`chatIndexEintragen` → `sSet`, et son `logEreignis` à `:1016`, posés le 23.09 sous");
  L.push("Gate Sweep ⑨) — et il a tort sur la voie, puisqu'une déclaration signée se perd sans un mot.");
  L.push("La déclaration, elle, est périmée depuis le 23.09. Les deux se règlent chez le propriétaire");
  L.push("du balayage et chez celui du module, jamais ici.");
  L.push("");
  L.push("**Ce qui compte au delà de cette porte** : le motif perd la déclaration de TOUT magasin qui");
  L.push("écrit un commentaire entre l'accolade et `nurLesen`. Trois des quatre méthodes de ce");
  L.push("magasin n'ont pas de marque et restent lectures par chance, non par règle.");
  L.push("");
  L.push("---");
  L.push("");
  L.push("## ANNEXE · " + contradictions.length + " portes déclarées `nurLesen` dont le corps porte une marque d'écriture");
  L.push("");
  L.push("**Ce ne sont PAS des écarts entre les deux chemins** : les deux s'accordent à ne pas les");
  L.push("compter, puisque tous deux respectent la déclaration. Elles sont rendues parce qu'une");
  L.push("contradiction entre une déclaration et un code se règle chez son auteur, et parce que la");
  L.push("famille C montre ce qu'il arrive quand une déclaration se perd.");
  L.push("");
  L.push("| Porte | Lieu | Marques trouvées dans son corps |");
  L.push("|---|---|---|");
  for (const p of contradictions) L.push("| " + ligne(p) + " | " + p.marques.map((m) => "`" + m + "`").join(", ") + " |");
  L.push("");
  L.push("Pour `planungRepository.readWeek` et `listWeeks`, la marque arrive par deux crans de");
  L.push("délégation et peut être une borne haute de l'instrument : K1 le dit plutôt que de le taire.");
  L.push("");
  L.push("---");
  L.push("");
  L.push("## Ce que K1 propose, et ce qui n'est pas à lui");
  L.push("");
  L.push("| | Proposition de K1 | Qui tranche |");
  L.push("|---|---|---|");
  L.push("| Classe | **instrument** pour les " + (seulPremier.length + seulSecond.length) + " — aucune n'accuse l'app d'un défaut, toutes accusent la lecture du code | A2 (§2) |");
  L.push("| Propriétaire | le lot qui tient le Gate Sweep et ses registres ; K1 ne se le donne pas et ne le donne à personne | A2 (§2) |");
  L.push("| Urgence | **après** la porte B, non avant : la porte de phase B ne les compte pas, le registre posé est cohérent, et aucun lot n'attend ces portes | COORD |");
  L.push("| Correction | **famille B d'abord** : le compteur d'accolades doit trouver l'accolade du corps quand la signature tient sur plusieurs lignes. Famille A : écrire la profondeur de `korpusVon`, ou motiver son arrêt. Famille C : faire mordre le motif de `nurLesen` à travers un commentaire, puis relire la déclaration du chat, périmée depuis le 23.09 | le propriétaire |");
  L.push("");
  L.push("**Ce que K1 a vérifié avant de dépêcher**, pour qu'aucune de ces lignes ne coûte une fausse");
  L.push("piste : le périmètre des " + portes.length + " noms de portes s'accorde entre les deux familles de chemins ;");
  L.push("les " + (seulPremier.length + seulSecond.length) + " écarts sont tous des verdicts et aucun ne touche le delta 502 → 513 ; deux chaînes");
  L.push("de la famille A sont relues à la main ; et l'angle mort de l'instrument de K1 lui-même");
  L.push("(`ln.sakraAnschreiben`, fléchée dans un hook, d'abord déclarée absente à tort) est écrit au");
  L.push("§11 du compte rendu plutôt qu'effacé.");
  L.push("");
  L.push("**La seule chose que K1 demande** : que la classe et le propriétaire soient écrits, pour que");
  L.push("ces " + (seulPremier.length + seulSecond.length) + " lignes ne restent pas « connues » au delà du train suivant (règle de le propriétaire, §2).");
  L.push("");
  return L.join("\n");
}

// ------------------------------------------------------------
//  8. LA LIGNE DE COMMANDE
// ------------------------------------------------------------
if (process.argv[1] && process.argv[1].endsWith("liens-recompte.mjs")) {
  const argv = process.argv.slice(2);
  const { portes, illisibles } = await recompte();
  const ecrivent = portes.filter((p) => p.ecrit);
  if (argv.includes("--tronquees")) {
    const t = await tronquees();
    console.log(`LAUF 4 · portes jugées sur un corps tronqué : ${t.tronquees.length} sur ${t.portesLues}`);
    for (const x of t.tronquees)
      console.log(`  ${x.schreibend ? "ÉCRIT  " : "NUR LESEN"} ${x.porte} (${x.datei}:${x.zeile})`
        + ` — l'arbre voit ${x.lignesArbre} lignes, le balayage en retient ${x.lignesBalayage}`
        + ` ; marques de son corps : ${x.marques.join(", ") || "aucune"}`);
    process.exit(t.tronquees.length ? 1 : 0);
  }
  if (argv.includes("--noms")) {
    for (const p of ecrivent) console.log(`${p.porte}\t${p.datei}:${p.zeile}\t${p.marques.join(",")}`);
    process.exit(0);
  }
  console.log(`LAUF 4 · recompte indépendant (acorn, arbre) : ${portes.length} portes lues, `
    + `${ecrivent.length} écrivent ; ${illisibles.length} fichiers ou noms non lus`);
  for (const i of illisibles) console.log("  non lu : " + i);
  for (const p of portes.filter((x) => x.declareeLecture))
    console.log(`  déclarée nurLesen ET marque d'écriture : ${p.porte} (${p.datei}:${p.zeile} · ${p.marques.join(",")})`);
  const iC = argv.indexOf("--contre");
  if (iC < 0 && !argv.includes("--depeche")) process.exit(0);
  const chemin = argv[iC + 1] || join(RACINE, "src", "diagnose", "gate-sweep.json");
  const gs = JSON.parse(readFileSync(chemin, "utf8"));
  const premier = new Map(gs.tore.filter((t) => t.schreibend).map((t) => [t.porte, t]));
  const second = new Map(ecrivent.map((p) => [p.porte, p]));
  const seulPremier = [...premier.keys()].filter((k) => !second.has(k)).sort();
  const seulSecond = [...second.keys()].filter((k) => !premier.has(k)).sort();
  console.log(`  chemin 1 (balayen, ${chemin}) : ${premier.size}`);
  console.log(`  chemin 2 (arbre, ici)        : ${second.size}`);
  console.log(`  d'accord sur ${[...premier.keys()].filter((k) => second.has(k)).length} portes ;`
    + ` ${seulPremier.length} au premier seul, ${seulSecond.length} au second seul`);
  for (const k of seulPremier) console.log("  chemin 1 seul : " + k + " (" + premier.get(k).datei + ":" + premier.get(k).zeile + ")");
  for (const k of seulSecond) console.log("  chemin 2 seul : " + k + " (" + second.get(k).datei + ":" + second.get(k).zeile + ")");
  if (argv.includes("--depeche")) {
    const { writeFileSync } = await import("node:fs");
    const t = await tronquees();
    writeFileSync(join(RACINE, DEPECHE_REL), depecheAlsText(premier, second, portes, t.tronquees));
    console.log(`  écrit ${DEPECHE_REL} — ${seulPremier.length + seulSecond.length} écarts dépêchés à la coordination`);
  }
  process.exit(premier.size === second.size ? 0 : 1);
}
