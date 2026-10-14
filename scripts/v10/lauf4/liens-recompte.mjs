#!/usr/bin/env node
// ============================================================
//  LAUF 4 · K1 · LE RECOMPTE INDÉPENDANT DES PORTES D'ÉCRITURE
//
//  POURQUOI CE FICHIER EXISTE. La sentinelle de `liens.mjs` attendait 502
//  portes d'écriture et le code en avait 513 (rouge « instrument » du §2 du
//  mandat LAUF 4, propriétaire K1). La règle de Wilfrid interdit de remonter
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

function marquesDe(corps, karte, soi = null, profondeur = 2, vus = new Set()) {
  const a = appels(corps);
  const trouvees = new Set([...a.noms].filter((n) => ECRIT_NOM.has(n)));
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
      for (const x of marquesDe(c.corps, karte, c.soi || soi, profondeur - 1, vus)) trouvees.add(x);
    }
  }
  // délégation à une fonction du même fichier
  for (const n of a.noms) {
    if (!karte.fonctions.has(n)) continue;
    const f = karte.fonctions.get(n);
    const clef = n + "@" + f.ligne;
    if (vus.has(clef)) continue;
    vus.add(clef);
    for (const x of marquesDe(f.corps, karte, soi, profondeur - 1, vus)) trouvees.add(x);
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
          ecrit: ecrit(nom, marques, mag.nurLesen), marques: [...marques].sort(),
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
          zeile: f.ligne, ecrit: marques.size > 0, marques: [...marques].sort(),
        });
      }
    }
  }
  portes.sort((a, b) => a.porte.localeCompare(b.porte));
  return { portes, illisibles };
}

// ------------------------------------------------------------
//  8. LA LIGNE DE COMMANDE
// ------------------------------------------------------------
if (process.argv[1] && process.argv[1].endsWith("liens-recompte.mjs")) {
  const argv = process.argv.slice(2);
  const { portes, illisibles } = await recompte();
  const ecrivent = portes.filter((p) => p.ecrit);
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
  if (iC < 0) process.exit(0);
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
  process.exit(premier.size === second.size ? 0 : 1);
}
