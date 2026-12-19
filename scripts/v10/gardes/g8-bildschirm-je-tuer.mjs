// ============================================================
//  V10 · G8 — « UN ÉCRAN PAR PORTE » (04.09.2026, ronde 6, garde-g8).
//
//  POURQUOI LA V10 N'AVAIT PAS VU CELA. Les gardes G1..G7 mesurent des
//  LISTES : des tests, des entrées de Wortlaut, des défauts, des fins
//  ouvertes. Toutes énumèrent une DETTE ÉCRITE et demandent qui la
//  reprend. Aucune ne regarde le code lui-même. Or l'audit du 04.09
//  (docs/AUTOPILOT/SZENARIEN-100-BILDSCHIRME.md) a mesuré exactement le
//  contraire : « le trou n'est pas dans les vues — il est dans les
//  portes ». Des fonctions écrites, testées, tracées, que personne ne
//  peut déclencher : 86 relevées, dont quatorze nommées une par une.
//  Une porte d'écriture sans bouton n'apparaît dans AUCUNE des sept
//  gardes : elle n'est ni un défaut (rien ne casse), ni une fin ouverte
//  (rien n'a été promis), ni une entrée de Wortlaut. Elle est un travail
//  MORT, et la maison le paie deux fois : une fois pour l'écrire, une
//  fois quand le métier découvre qu'il ne peut pas s'en servir
//  (`fuhrparkRepository.mitarbeiterEntfernt` : un homme parti garde sa
//  voiture ; `dokumentTypPflichtUmschalten` : la Verwaltung ne peut pas
//  rendre un document obligatoire).
//
//  CE QUE G8 MESURE. Chaque méthode d'ÉCRITURE exportée par un
//  repository de src/modules/*/repository.js, et chaque porte d'écriture
//  de src/lib (backup, roles, baustelleCascade, files), doit avoir au
//  moins UN APPELANT D'ÉCRAN : un composant .jsx, App.jsx, ou un hooks.js
//  qu'un composant importe. Sinon ROUGE, nommée.
//
//  CE QUE G8 NE MESURE PAS, ET LE DIT. Le rôle. « Un appelant d'écran
//  pour un rôle que SCHREIB_BEREICHE autorise » se lit à la main : le
//  scanner rend la colonne `rollenwache` (l'écran appelant cite-t-il
//  `darfSchreiben` / `darf(` / `SCHREIB_BEREICHE` ?) et classe JAUNE,
//  sans rougir, la porte dont AUCUN appelant ne consulte un droit. Le
//  jaune n'arrête pas la garde : il nomme la file d'attente des rondes
//  suivantes. Une garde qui rougit sur ce qu'elle ne sait pas prouver
//  ne serait pas crue.
//
//  LA TOLÉRANCE (docs/AUTOPILOT/V10/G8-BEKANNT.json). Une porte INTERNE
//  — cascade appelée par une autre porte, migration de boot, outil de la
//  V10, méthode privée — n'a pas à avoir de bouton. Elle se déclare, avec
//  son MOTIF ÉCRIT, et pour une cascade avec le fichier qui l'appelle :
//  le scanner VÉRIFIE que cet appelant existe et contient bien l'appel.
//  Une tolérance non vérifiable est REFUSÉE — la porte redevient rouge.
//  Et JAMAIS une décision terminale : un verbe qui ferme, retire, refuse
//  ou remet à zéro ne se tolère qu'en cascade vérifiée ou en méthode
//  privée, jamais au motif « outil » ou « migration ».
//
//  Usage : node scripts/v10/gardes/g8-bildschirm-je-tuer.mjs [--kurz]
//  Sortie : JSON sur stdout, exit 1 si ROUGE. Le scanner N'ÉCRIT RIEN :
//  il se lit, il ne se raconte pas (leçon K-1750 — un garde qui écrit
//  écrase).
// ============================================================
import fsRoh from "node:fs"; import { gardeFs } from "../../paie-garde.mjs"; const fsG = gardeFs(fsRoh); const { readFileSync, readdirSync, existsSync, statSync } = fsG;   // GARDE DE PAIE (C 19.12) : aucun chemin de paie listé ni lu
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
export const REPO_STANDARD = join(ICI, "..", "..", "..");

// ------------------------------------------------------------
//  Les portes de src/lib que la mission nomme. `roles.js` y figure et
//  n'écrit rien : c'est un résultat, pas un oubli — la garde le dit
//  (`libOhneSchreiber`) au lieu de le taire.
// ------------------------------------------------------------
export const LIB_TORE = ["backup.js", "roles.js", "baustelleCascade.js", "files.js"];

// Un nom de LECTURE : la maison le dit déjà par `nurLesen`, mais les
// repositories en objet nu (notifications, projekte, todo) n'ont pas
// cette déclaration. Une méthode non déclarée est présumée ÉCRIRE :
// devant le doute, la garde accuse — c'est le sens d'une garde.
const LESE_NAMEN = [
  /^(list|liste|listen|uebersicht|quellen|einstellungen|status)$/,
  /^(get|ist|hat|lies|hole|lade|such|finde|zaehle|berechne|pruefe|kann|darf)[A-Z_]/,
  // 17.09.2026 — le plan (src/data/repositories/planung.js) parle anglais :
  // `readWeek`, `listWeeks`. Ce sont des LECTURES, et la présomption
  // d'écriture les accusait de tout ce qu'une écriture doit.
  /^(read|list|find|count)[A-Z]/,
  /(List|Liste|Listen|Uebersicht|Von|Fuer|Status)$/,
];
// La marque d'une vraie écriture : elle retourne le verdict d'un nom de
// lecture quand le corps, lui, pose quelque chose sur le disque.
// 13.10.2026 (Wortlaut 541, sur la demande de la coordination) — L'ÉCRIVAIN
// REÇU EN PARAMÈTRE EST UNE MARQUE D'ÉCRITURE.
//
// POURQUOI LE BALAYAGE AVAIT MANQUÉ LA PORTE DU BLOB DE LA PAIE. La liste du
// 12.10 écartait `lohnsaetze.stammdatenSchreiben` avec ce motif, juste à la
// lettre : « écrit par le paramètre schreiben(sdNeu) [...] jamais nommé dans
// son propre corps ». Les portes de `src/lib` se jugent STRICTEMENT (la preuve
// se demande, point ③ de `schreibt`), et aucune des sept marques ne décrivait
// un écrivain INJECTÉ. La porte était donc réelle, lue à la main, et invisible
// au crible : l'ajouter sans cela aurait dit « Nur Lesen » sur la porte qui
// dépose les salaires, un mensonge pire qu'une absence.
//
// Or `await schreiben(LOHNSAETZE_KEY, neu)` (src/lib/lohnsaetze.js:489) dépose
// autant que `sSet(`. Le nom n'est pas une présomption, c'est le verbe même :
// une fonction qui APPELLE quelque chose nommé `schreiben` écrit. La leçon du
// 04.09 (une présomption large accusait six fonctions qui ne touchent rien)
// tient toujours : on n'élargit pas la présomption, on ajoute UNE marque,
// nommée, et on mesure le registre entier avant et après.
const SCHREIB_MARKEN = /\bsSet\s*\(|\bsRemove\s*\(|\bsDel\s*\(|\bsSeriell\s*\(|\.setItem\s*\(|\blogEreignis\s*\(|\bsaveFile\s*\(|\bschreiben\s*\(/;
// Les verbes qui FERMENT. Une porte qui les porte ne se tolère jamais au
// motif « outil » ou « migration » (règle de Proprietaire, 04.09 : rien de
// terminal ne se range dans un tiroir).
const ENDGUELTIG = /(loesch|entfern|reset|abschliess|schliess|sperr|freigab|freigeb|ablehn|storn|verwerf|bereinig|zuruecksetz|austritt)/i;

const ARTEN = new Set(["kaskade", "passe_plat", "migration", "werkzeug", "privat"]);
const BRAUCHT_RUFER = new Set(["kaskade", "passe_plat"]);

// ------------------------------------------------------------
//  Lecture du dépôt
// ------------------------------------------------------------
const lire = (p) => readFileSync(p, "utf8");

function sammleDateien(wurzel, endung, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel)) {
    if (e === "node_modules" || e === "__tests__" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) sammleDateien(p, endung, aus);
    else if (e.endsWith(endung)) aus.push(p);
  }
  return aus;
}

/** Les accolades comptées sans se laisser prendre par les chaînes ni les
 *  commentaires : une regex nue compte les `{` d'un template et décale
 *  tout l'objet. On neutralise avant de compter.
 *
 *  ET LE COMMENTAIRE DE BLOC SE TIENT SUR PLUSIEURS LIGNES. Premier
 *  essai du 04.09 : `nackt` ligne à ligne ne voyait pas les `/** … *\/`
 *  et la garde accusait deux portes qui n'existent pas — « permis »
 *  (abschluss/repository.js:90, un mot dans une phrase : « c'est permis,
 *  la vie ne s'arrête pas ») et « seulement » (kraftstoff:1538). Une
 *  garde qui invente des noms ne se relit pas deux fois. L'état du bloc
 *  se porte donc d'une ligne à l'autre. */
//  11.09.2026 — ORDRE DE PROPRIETAIRE : le Gate Sweep des portes (cahier §16,
//  bloc BF) doit exister et se lire à l'écran. Son banc
//  (src/__tests__/gate-sweep.test.js) a besoin des DEUX outils de lecture
//  ci-dessous, déjà éprouvés ici depuis le 04.09 : `nacktAlle` (le code sans
//  ses chaînes ni ses commentaires, blocs multilignes compris) et
//  `methodenVonObjekt` (les méthodes de premier niveau d'un objet littéral,
//  avec leur corps). Ils passent de privés à exportés, et rien d'autre ne
//  change : recopier ce découpage dans un second fichier, c'est se préparer
//  deux vérités sur la même source.
export function nacktAlle(zeilen) {
  let imBlock = false;
  return zeilen.map((z) => {
    let l = z;
    if (imBlock) {
      const ende = l.indexOf("*/");
      if (ende < 0) return "";
      l = l.slice(ende + 2);
      imBlock = false;
    }
    // 15.11.2026 (M6.DIAG, gel 41) — DE GAUCHE À DROITE, PAS PAR PASSES.
    // Retirer d'abord les chaînes, puis les commentaires, laissait deux
    // apostrophes françaises (l'une dans un `/* … */`, l'autre dans le `//`
    // qui suit) former une « chaîne » qui avalait le `*/` : le code de la
    // ligne et des suivantes passait pour du commentaire (VW-02, 204891c606,
    // 109 verts perdus au Sweep). Le premier ouvrant rencontré gagne.
    l = l.replace(/\\./g, "");
    let raus = "";
    for (let i = 0; i < l.length;) {
      const c = l[i];
      if (c === "/" && l[i + 1] === "/") break;
      if (c === "/" && l[i + 1] === "*") {
        const ende = l.indexOf("*/", i + 2);
        if (ende < 0) { imBlock = true; break; }
        i = ende + 2;
        continue;
      }
      if (c === '"' || c === "'" || c === "`") {
        const ende = l.indexOf(c, i + 1);
        if (ende >= 0) { raus += c + c; i = ende + 1; continue; }
      }
      raus += c;
      i++;
    }
    return raus;
  });
}

/** Les méthodes de PREMIER niveau d'un objet littéral qui commence à la
 *  ligne `startIdx` (celle qui porte le `{` ouvrant), avec leur corps. */
export function methodenVonObjekt(zeilen, nz, startIdx) {
  const raus = [];
  let tiefe = 0;
  let begonnen = false;
  let laufend = null;
  for (let i = startIdx; i < zeilen.length; i++) {
    const n = nz[i];
    const auf = (n.match(/\{/g) || []).length;
    const zu = (n.match(/\}/g) || []).length;
    const vorher = tiefe;
    // 15.11.2026 (M6.DIAG, gel 41) — UNE MÉTHODE SUR LA LIGNE D'OUVERTURE.
    // `const kv = {   async faktenGesehen(a) { … },` (GF-21, ee0ba7a072) :
    // la méthode se lit après le premier `{` de la ligne qui ouvre l'objet.
    const kopfRest = i === startIdx && n.indexOf("{") >= 0 ? n.slice(n.indexOf("{") + 1) : null;
    if ((vorher === 1 || kopfRest !== null) && !laufend) {
      const quelle = kopfRest !== null ? kopfRest : n;
      const m = quelle.match(/^\s*(?:async\s+)?\*?\s*([A-Za-z_$][\w$]*)\s*\(/)
        || quelle.match(/^\s*([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function\s*)?\(/);
      if (m && !/^(if|for|while|switch|catch|return|await|const|let|var)$/.test(m[1])) {
        laufend = { name: m[1], zeile: i + 1, koerper: [], klammern: 0 };
      }
    }
    if (laufend) {
      laufend.koerper.push(zeilen[i]);
      laufend.klammern += (n.match(/\(/g) || []).length - (n.match(/\)/g) || []).length;
    }
    tiefe += auf - zu;
    if (auf > 0) begonnen = true;
    // 05.11.2026 · lot L1 — UNE SIGNATURE SUR DEUX LIGNES NE FERME PLUS LA
    // MÉTHODE. `async fahrerWechseln(id, { fahrerId = null } = {},` équilibre
    // ses accolades sur sa PREMIÈRE ligne : la profondeur retombait à 1 et la
    // méthode se fermait là, son corps entier (sSet, logEreignis) hors de la
    // mesure. On n'arrête donc une méthode que lorsque sa liste de paramètres
    // est refermée (`klammern <= 0`).
    if (laufend && tiefe <= 1 && laufend.klammern <= 0) {
      delete laufend.klammern; raus.push(laufend); laufend = null;
    }
    if (begonnen && tiefe <= 0) break;
  }
  // Une liste de paramètres jamais refermée (texte tronqué) : la méthode est
  // rendue telle quelle plutôt que perdue.
  if (laufend) { delete laufend.klammern; raus.push(laufend); }
  return raus.map((m) => ({ ...m, koerper: m.koerper.join("\n") }));
}

/** Les repositories d'un fichier : nom exporté, méthodes, `nurLesen`. */
/**
 * LE TEXTE D'UNE DÉCLARATION, BORNÉ PAR CE QUI LA TERMINE VRAIMENT — le
 * prochain `export const`, ou la fin du fichier.
 *
 * 15.10.2026 (K12, sur une mesure de K1). Une FENÊTRE DEVINÉE est précisément
 * ce qui a créé le défaut que ce helper répare : la forme (a) cherchait
 * `nurLesen` collé à l'accolade, et une première tentative de correction a
 * pris une fenêtre de 600 caractères — l'appel réel de
 * `src/modules/chat/repository.js:1132` en fait 1 107, et son `nurLesen` est
 * au caractère 649. La fenêtre aurait donc laissé le défaut sur la seule
 * porte qui le portait, tout en faisant VERT un témoin synthétique plus
 * court : la pire des deux issues.
 *
 * La borne est donc STRUCTURELLE. Le texte nu (`nacktAlle`) ne peut pas
 * servir ici : il vide aussi le contenu des chaînes, donc les noms déclarés
 * y sont perdus.
 */
function erklaerungsText(text, von) {
  const rest = text.slice(von);
  const naechste = /\n\s*export\s+const\s/.exec(rest.slice(1));
  return naechste ? rest.slice(0, naechste.index + 1) : rest;
}

export function repositoriesVon(text, datei) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const raus = [];
  // (a) export const xRepository = seriellesRepository(KEY, _roh, { nurLesen: [...] })
  //     15.10.2026 (K12, sur une mesure de K1) — UN COMMENTAIRE N'EFFACE PLUS
  //     LA DÉCLARATION. Cette forme exigeait `{` IMMÉDIATEMENT suivi de
  //     `nurLesen` (`\{\s*nurLesen`), et `\s*` ne franchit pas un
  //     commentaire. Or la maison commente ses décisions :
  //     `src/modules/chat/repository.js:1132` pose NEUF lignes de commentaire
  //     entre l'accolade et son `nurLesen`, et les quatre lectures déclarées
  //     étaient perdues. Mesuré : `chatRepository.abteilungPosteingang` était
  //     comptée porte d'ÉCRITURE.
  //     ET CE QUE CE DÉFAUT N'A PAS FAIT, dit aussi, parce que je l'avais
  //     d'abord écrit de travers : il n'a PAS créé de faux rouge. Le FAIL que
  //     cette porte porte au banc (LIVE RIGHT REMOVED) est une mesure NOMMÉE
  //     par la preuve, et la loi du 13.10 la garde telle quelle même sur une
  //     lecture (nommé vaut mesuré). Après correction : portes d'écriture
  //     513 → 512, lectures 159 → 160, et AUCUNE cellule des colonnes banc et
  //     écran ne change. Le piège était donc LATENT, comme celui de l'alias
  //     d'import, et je ne gonflerai pas le gain.
  //     La forme (a bis) ci-dessous ne tombait pas dans ce trou : elle capture
  //     une QUEUE puis cherche `nurLesen` dedans. C'est donc SON idiome qui
  //     est appliqué ici, et non une technique neuve : deux formes de la même
  //     déclaration ne doivent pas lire leur `nurLesen` de deux façons.
  const reSer = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*seriellesRepository\(\s*[^,]+,\s*([A-Za-z_$][\w$]*)/g;
  let m;
  while ((m = reSer.exec(text))) {
    const [, expName, rohName] = m;
    const nlSer = /nurLesen\s*:\s*\[([^\]]*)\]/.exec(erklaerungsText(text, m.index));
    const nurLesen = new Set(
      (nlSer ? nlSer[1] : "").split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean),
    );
    const idx = nz.findIndex((l) => new RegExp(`^(?:const|let|var)\\s+${rohName}\\s*=\\s*\\{`).test(l));
    if (idx < 0) continue;
    raus.push({ datei, exportName: expName, nurLesen, methoden: methodenVonObjekt(zeilen, nz, idx) });
  }
  // (a bis) export const xRepository = mitWache(_roh, torWache("x"), { nurLesen: [...] })
  //     17.09.2026 — la MÊME forme que (a), pour un magasin qui n'a pas besoin
  //     d'être sérialisé mais qui doit, lui aussi, juger le droit devant la
  //     porte (lib/torwache.js). Sans cette lecture, cinq repositories
  //     disparaissaient du balayage le jour où ils recevaient leur garde.
  const reWache = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*mitWache\(\s*([A-Za-z_$][\w$]*)\s*,([\s\S]{0,400}?);/g;
  while ((m = reWache.exec(text))) {
    const [, expName, rohName, schwanz] = m;
    if (raus.some((r) => r.exportName === expName)) continue;
    const nl = /nurLesen\s*:\s*\[([^\]]*)\]/.exec(schwanz);
    const nurLesen = new Set((nl ? nl[1] : "").split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean));
    const idx = nz.findIndex((l) => new RegExp(`^(?:const|let|var)\\s+${rohName}\\s*=\\s*\\{`).test(l));
    if (idx < 0) continue;
    raus.push({ datei, exportName: expName, nurLesen, methoden: methodenVonObjekt(zeilen, nz, idx) });
  }
  // (b) export const xRepository = { … } — objet nu, aucune déclaration
  //     `nurLesen` : c'est là que la présomption d'écriture travaille.
  const reNackt = /export\s+const\s+([A-Za-z_$][\w$]*Repository)\s*=\s*\{/g;
  while ((m = reNackt.exec(text))) {
    const expName = m[1];
    if (raus.some((r) => r.exportName === expName)) continue;
    const idx = text.slice(0, m.index).split("\n").length - 1;
    raus.push({ datei, exportName: expName, nurLesen: new Set(), methoden: methodenVonObjekt(zeilen, nz, idx) });
  }
  return raus;
}

/** Les fonctions exportées d'une porte de src/lib, avec leur corps. */
export function libFunktionenVon(text) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const raus = [];
  for (let i = 0; i < zeilen.length; i++) {
    const m = nz[i].match(/^export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/);
    if (!m) continue;
    let tiefe = 0;
    let begonnen = false;
    const koerper = [];
    for (let j = i; j < zeilen.length; j++) {
      const n = nz[j];
      koerper.push(zeilen[j]);
      tiefe += (n.match(/\{/g) || []).length - (n.match(/\}/g) || []).length;
      if ((n.match(/\{/g) || []).length) begonnen = true;
      if (begonnen && tiefe <= 0) break;
    }
    raus.push({ name: m[1], zeile: i + 1, koerper: koerper.join("\n") });
  }
  return raus;
}

// ============================================================
//  LES PORTES DE DOMAINE (12.10.2026, fenêtre de coordination, constat
//  classe I du LAUF 4) — des fonctions d'écriture réelles que 22 gestes du
//  LAUF 4 nomment, et que la découverte ci-dessus n'atteint pas parce
//  qu'elles ne vivent PAS dans un objet `xxxRepository` : ce sont des
//  fonctions EXPORTÉES seules en tête de fichier (`export (async) function
//  nom(`, comme `libFunktionenVon` au-dessus, mais une par une, nommées),
//  ou des constantes LOCALES à une fonction plus grande (`App.jsx`, un
//  hook) qu'aucun objet ne porte. La table est CURÉE à la main (22 noms
//  donnés un par un), jamais devinée : une fonction qui n'y figure pas
//  n'entre pas au registre par cette voie.
// ============================================================

/** Le corps d'UNE fonction nommée, qu'elle soit exportée en tête de
 *  fichier (`export (async )?function NOM(`, forme de `libFunktionenVon`)
 *  ou posée en constante locale n'importe où dans le fichier
 *  (`const NOM=(...)=>{` ou `const NOM = async (...) => {`) : la forme
 *  des trois fonctions de Stammdaten dans `App.jsx` et de `sakraAnschreiben`
 *  dans le hook `useLnManagement`. Rend `{ name, zeile, koerper }` comme
 *  `methodenVonObjekt`, ou `null` si le nom n'est écrit nulle part dans ce
 *  fichier — la preuve qu'il ne faut PAS l'ajouter plutôt qu'une absence
 *  muette. */
export function fonctionNommeeVon(text, nom) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const reExport = new RegExp(`^export\\s+(?:async\\s+)?function\\s+${nom}\\s*\\(`);
  const reConst = new RegExp(`^\\s*const\\s+${nom}\\s*=\\s*(?:async\\s*)?\\(`);
  for (let i = 0; i < zeilen.length; i++) {
    if (!reExport.test(nz[i]) && !reConst.test(nz[i])) continue;
    let tiefe = 0;
    let begonnen = false;
    const koerper = [];
    for (let j = i; j < zeilen.length; j++) {
      const n = nz[j];
      koerper.push(zeilen[j]);
      tiefe += (n.match(/\{/g) || []).length - (n.match(/\}/g) || []).length;
      if ((n.match(/\{/g) || []).length) begonnen = true;
      if (begonnen && tiefe <= 0) break;
    }
    return { name: nom, zeile: i + 1, koerper: koerper.join("\n") };
  }
  return null;
}

/** LA VÉRIFICATION DU 12.10 (correction de la fenêtre de coordination,
 *  après le constat de K5) : « pour la plupart, LA PORTE N'EXISTE PAS —
 *  l'écran écrit par un setter brut ». Chacune des 22 fonctions nommées a
 *  été lue en entier (corps complet, pas la seule signature), et chacune a
 *  ENSUITE été rejouée par `balayen()` pour vérifier que `schreibend` sort
 *  vrai — une porte que le balayage croit « Nur Lesen » (grund L, les onze
 *  contrôles « ohne » d'un coup) serait un mensonge pire qu'une absence.
 *  Neuf passent les deux épreuves ; `als` porte le nom canonique signé à
 *  K5 quand il diffère du nom réel dans le code ; `such` est ce nom réel,
 *  cherché par `fonctionNommeeVon`. Les treize autres sont dans
 *  DOMAENE_ECARTEES, avec leur preuve. */
export const DOMAENE_GROUPES = [
  { datei: "src/lib/backup.js", domaene: "backup", noms: [
    { such: "adminProtokolleLoeschen" }, { such: "backupWiederherstellen" }, { such: "dashboardsZuruecksetzen" },
  ] },
  { datei: "src/lib/baustelleCascade.js", domaene: "baustelleCascade", noms: [{ such: "verwaisteBaustellendatenBereinigen" }] },
  { datei: "src/modules/demo/global.js", domaene: "global", noms: [{ such: "globalDemoAktivieren" }, { such: "globalDemoDeaktivieren" }] },
  { datei: "src/modules/verwaltung/repository.js", domaene: "verwaltung", noms: [{ such: "dokumentRegelSetzen" }] },
  // Noms canoniques signés à K5 (12.10), différents du nom réel dans le code :
  //  · `unterkunftProblemMelden` → porte « unterkunft.problemMelden ».
  { datei: "src/modules/unterkunft/repository.js", domaene: "unterkunft", noms: [{ such: "unterkunftProblemMelden", als: "problemMelden" }] },
  //  · domaine renommé `useLnManagement` → `ln` (le nom de la fonction ne change pas).
  { datei: "src/modules/ln/hooks.js", domaene: "ln", noms: [{ such: "sakraAnschreiben" }] },
];

/** Les treize noms de la liste du 12.10 qui n'entrent PAS au registre par
 *  cette table, chacun avec sa preuve lue dans le code — jamais un ajout
 *  muet, jamais un refus muet. Quatre familles :
 *   · LE SETTER EST AILLEURS, côté serveur : la fonction ne fait
 *     qu'invoquer une Edge Function (`konfig`, `admin-accounts`) qui, elle,
 *     décide et écrit — hors de `src/`, dans un autre langage, sans aucun
 *     des onze idiomes du bloc BF.
 *   · LE SETTER EST AILLEURS, côté appelant : la fonction nommée est une
 *     transformation PURE (elle rend un nouvel état, elle ne l'écrit pas)
 *     ou ne pose qu'une ligne de Verlauf annexe ; le magasin partagé est
 *     écrit par une AUTRE fonction, citée en preuve.
 *   · L'ÉCRITURE EST LOCALE À L'APPAREIL : `listeSchreiben` /
 *     `speicher.setItem` déposent sur CE navigateur (localStorage), jamais
 *     dans un magasin partagé — hors du domaine que les onze contrôles
 *     mesurent (aucun mois ne les clôt, aucune cloche d'un autre profil).
 *   · LA PORTE EST RÉELLE (garde, écriture ET trace, lues à la main), MAIS
 *     HORS DE PORTÉE DU BALAYAGE TEXTUEL : elle écrit par un paramètre
 *     (`schreiben(...)`, résolu seulement à l'exécution) ou trace par une
 *     constante imbriquée que la résolution du corps (un seul niveau,
 *     prévu pour un objet Repository) ne suit pas dans le monolithe
 *     `App.jsx`. L'AJOUTER PRODUIRAIT UN FAUX « NUR LESEN » (grund L, les
 *     onze contrôles « ohne » d'un coup) sur une porte qui écrit et trace
 *     réellement — mesuré : rejouée par `balayen()`, chacune sort
 *     `schreibend: false`.
 *   · UN ALIAS de la liste elle-même (même nom, même ligne, deux graphies). */
export const DOMAENE_ECARTEES = [
  { nom: "backendFlag.setzeReadFrom", motif: "setter brut côté serveur : invoque l'Edge Function « konfig » (service_role, RLS config.write) sans décider ni écrire elle-même — src/data/backendFlag.js:195" },
  { nom: "backendFlag.setzeRollenV2", motif: "même écrivain réel que setzeReadFrom : Edge Function « konfig » — src/data/backendFlag.js:182" },
  { nom: "admin-accounts.invite", motif: "réelle mais hors de src/ : Edge Function Deno, supabase/functions/admin-accounts/index.ts:137, sans les idiomes du bloc BF" },
  { nom: "dauerauftraege.dauerauftragMerken", motif: "écriture locale à l'appareil seulement : listeSchreiben → speicher.setItem, src/lib/assistent/dauerauftraege.js:118 ; aucun magasin partagé" },
  { nom: "aufschub.spaeter", motif: "même motif : listeSchreiben → speicher.setItem, src/lib/smart/aufschub.js:44 ; aucun magasin partagé" },
  { nom: "merkliste.merkSchreiben", motif: "écriture locale à l'appareil seulement : speicher.setItem direct, src/lib/navigation/merkliste.js:87 ; aucun magasin partagé" },
  { nom: "errorLog.clearFehler", motif: "tampon et localStorage de l'appareil seuls (src/modules/diagnose/errorLog.js:78) ; aucun magasin partagé" },
  { nom: "stammdaten.mitarbeiterEntfernen", motif: "transformation pure (src/lib/stammdaten.js:225, rend un nouvel état, n'écrit rien) ; écrivain réel : mitarbeiterSchreiben, App.jsx:18001 (via mutiereStammdaten), appelée App.jsx:18135" },
  { nom: "stammdaten.neuerMitarbeiterMitSpur", motif: "ne pose qu'une ligne de Verlauf annexe (App.jsx:18057-18060) ; l'écrivain réel de l'ajout est le même mitarbeiterSchreiben, App.jsx:18001, appelé App.jsx:18051" },
  { nom: "stammdaten.rechtUmschalten", motif: "n'est pas la porte : rappelle rechteSetzen (App.jsx:17964) sans aucune garde propre ; la vraie porte serait rechteSetzen, mais voir le point suivant" },
  { nom: "stammdaten.rechteStandard (rechte.schreibrechtSetzen / schreibrechtZuruecksetzen signés à K5)", motif: "rechteSetzen (App.jsx:17964) et rechteStandard (App.jsx:17976) écrivent réellement (setStammdaten) et tracent réellement (rechteSpur, App.jsx:17902, logEreignis), lu à la main — mais setStammdaten n'est pas une marque d'écriture reconnue et rechteSpur, une constante imbriquée dans le même composant, n'est pas inlinée par la résolution du corps : rejouées par balayen(), les deux sortent schreibend:false. Ajoutées, elles diraient « Nur Lesen » sur deux portes qui changent qui a le droit d'écrire" },
  { nom: "verwaltung/repository.dokumentRegelSetzen", motif: "alias de verwaltung.dokumentRegelSetzen (même fonction, même ligne : src/modules/verwaltung/repository.js:3304)" },
  // 13.10.2026 (K12, sur la demande de la coordination) — LA PORTE DU BLOB DE
  // LA PAIE : l'obstacle du 12.10 est LEVÉ, il en reste UN AUTRE, qui n'est
  // pas de ce fichier.
  //
  // Le motif du 12.10 était juste : « écrit par le paramètre schreiben(sdNeu)
  // [...] jamais nommé dans son propre corps », donc le crible l'aurait dite
  // « Nur Lesen » et ses onze contrôles seraient tombés en « ohne » d'un coup.
  // Les deux marques d'écriture connaissent maintenant l'écrivain injecté
  // (`SCHREIB_MARKEN` ici, `IDIOM.schreibMarke` dans gate-sweep.mjs), et
  // MESURÉ avec l'entrée posée puis retirée : 672 portes -> 673, une seule
  // bascule (celle-là), ZÉRO changement sur les 7 392 contrôles des autres, et
  // ses onze contrôles sortent VRAIS, cinq verts, deux rouges (STALE
  // VERSION/CAS S2 et AUDIT P1) et quatre « ohne » motivés. Le rejeu de K2 y
  // pose alors 3 FAIL qui tombent aujourd'hui hors du registre, dont un geste
  // « steuerklasse-veraltet » qui dit la même chose que le rouge S2 du code.
  //
  // CE QUI MANQUE N'EST PLUS ICI : le générateur des essais de K4
  // (scripts/v10/lauf4/kontrollen.mjs:287) s'ARRÊTE ENTIER si une seule porte
  // n'a pas sa fiche dans sa table FAKTEN, et une fiche demande un jour du
  // Drehbuch avec sa citation, un écran, une ancre, des codes de fonction et
  // des motifs de refus avec leur ligne. Je ne les invente pas. Les faits que
  // j'ai LUS pour la fiche : garde de rôle `darfDokumentRegel(drole)` et
  // `darfLohnsaetze(drole)` (lohnsaetze.js:461 et :478), écriture
  // `await schreiben(LOHNSAETZE_KEY, neu)` (:489), aucune trace
  // `logEreignis` dans le corps (d'où AUDIT P1), aucune relecture de version
  // avant dépôt (d'où STALE VERSION/CAS S2), et la liste des droits partagée
  // avec la porte du régime dans src/lib/roles.js:1763, qui l'appelle déjà
  // « LA PORTE DU BLOB ». À K4 : la fiche, et la porte entre d'une ligne.
  { nom: "lohnsaetze.stammdatenSchreiben", motif: "porte RÉELLE et désormais balayable (les deux marques connaissent l'écrivain injecté depuis le 13.10) ; retenue le temps que la table FAKTEN de K4 porte sa fiche, son générateur s'arrêtant entier sur une porte sans fiche (kontrollen.mjs:287). Faits lus pour la fiche dans le commentaire ci-dessus" },
];

/** Les groupes curés, lus et rendus dans la forme de `repositoriesVon` —
 *  un `repo` par (fichier, domaine), avec ses méthodes trouvées. `m.name`
 *  porte le nom CANONIQUE (`als`, ou `such` s'il n'y a pas d'alias), pour
 *  que `porte = domaine + "." + nom` soit celui que K5 a signé. Un nom de
 *  la table absent du fichier est omis et nommé dans `manquants`, jamais
 *  ajouté à l'aveugle. */
export function domaenePortenVon(wurzel = join(REPO_STANDARD, "src")) {
  const raus = [];
  const manquants = [];
  for (const g of DOMAENE_GROUPES) {
    const p = join(REPO_STANDARD, g.datei);
    if (!existsSync(p)) { manquants.push(`${g.datei} (fichier absent)`); continue; }
    const text = readFileSync(p, "utf8");
    const methoden = [];
    for (const n of g.noms) {
      const f = fonctionNommeeVon(text, n.such);
      if (!f) { manquants.push(`${g.domaene}.${n.als || n.such} (${n.such}, ${g.datei})`); continue; }
      methoden.push({ ...f, name: n.als || n.such });
    }
    if (methoden.length) raus.push({ datei: p, exportName: g.domaene, nurLesen: new Set(), methoden, domaene: true });
  }
  return { repos: raus, manquants };
}

/** LECTURE ou ÉCRITURE. Deux règles, dans cet ordre :
 *  ① la maison l'a déclarée `nurLesen` → lecture, SAUF si son corps PROPRE
 *     atteint une marque d'écriture (15.10.2026, trouvaille de K1) ;
 *  ② un nom de lecture est une lecture, SAUF si le corps pose quelque
 *     chose sur le disque (`statusSetzen` délègue, `einstellungenSpeichern`
 *     écrit) ; tout le reste ÉCRIT. */
/** LE CORPS PROPRE N'EST-IL QU'UNE DELEGATION ? (JOSAN-V2-015)
 *
 *  Vrai quand, la ligne de signature retiree, il ne reste qu'UNE instruction
 *  et que cette instruction rend l'appel d'une methode d'un autre objet :
 *  `return kv.uebersicht();`, `return await kv.liste(a, b);`. Faux des que la
 *  porte a un corps a elle — c'est ce qui separe une facade d'une soeur
 *  sur-assemblee par `korpusVon`.
 */
export function istReineFassade(eigenKoerper) {
  // Sans les commentaires, et SANS compter les lignes : la facade de
  // `materialRepository.uebersicht` tient sur UNE ligne
  // (`async uebersicht() { return kv.uebersicht(); },`), et un critere qui
  // compte les lignes la manque — mesure du 16.10.
  const ohne = String(eigenKoerper || "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/[^\n]*/g, " ");
  const ab = ohne.indexOf("{");
  if (ab < 0) return false;
  let d = 0, bis = -1;
  for (let i = ab; i < ohne.length; i++) {
    const c = ohne[i];
    if (c === "{") d++;
    else if (c === "}") { d--; if (d === 0) { bis = i; break; } }
  }
  if (bis < 0) return false;
  const inneres = ohne.slice(ab + 1, bis).replace(/\s+/g, " ").trim();
  return /^return\s+(?:await\s+)?[A-Za-z_$][\w$]*\s*\.\s*[A-Za-z_$][\w$]*\s*\([^;]*\)\s*;?$/.test(inneres);
}

export function schreibt({ name, koerper, eigenKoerper }, nurLesen, streng = false) {
  // 15.10.2026 · K1 → K12 — `nurLesen` EST UNE DÉCISION DE FILE, PAS
  // D'ÉCRITURE, ET JE CONFONDAIS LES DEUX.
  //
  //  `seriellesRepository` le dit lui-même (`lib/storage.js:1537`) :
  //  « `nurLesen` : méthodes laissées hors file (lectures pures, très
  //  fréquentes) ». C'est une exemption de SÉRIALISATION — elle saute aussi la
  //  garde du droit, qui vit dans le wrapper. Rien là-dedans ne dit que la
  //  méthode n'écrit pas le monde : « lectures pures » est l'INTENTION de la
  //  maison, et une intention n'est pas une mesure.
  //
  //  LE CAS QUI L'A PROUVÉ, ET IL EST À MOI. `chatRepository.abteilungPosteingang`
  //  est déclarée `nurLesen` (file « chat:schreiben ») et son corps PROPRE
  //  écrit : `chatIndexEintragen` → `sSet("state:chatindex", …)`, puis
  //  `logEreignis`. Le même fichier, le même jour, le dit en clair : « ET LA
  //  RÉPARATION SE DIT. Elle écrit l'index de la sauvegarde ». J'avais classé
  //  cette porte en LECTURE sur la foi de la déclaration, publié 512 au lieu
  //  de 513, et fait rougir TROIS bancs d'autres lots que j'ai routés comme
  //  leur retard. Le retard était le mien.
  //
  //  POURQUOI LE CORPS *PROPRE* ET NON LE CORPS RASSEMBLÉ : K1 m'a prévenue, et
  //  mesuré, elle a raison. Sur le corps rassemblé, `lehrenRepository.holen`
  //  (trois lignes, un seul `sGet`) passerait écrivante parce que `korpusVon`
  //  y assemble ses méthodes SŒURS et leurs `sSet`. Un critère qui accuse une
  //  lecture pure ne vaut pas mieux que celui qui blanchit une écriture.
  //
  //  CE QUE CE CRITÈRE MANQUE, ET JE LE NOMME PLUTÔT QUE DE L'ÉLARGIR :
  //  `materialRepository.uebersicht` est une façade d'une ligne
  //  (`return kv.uebersicht()`) dont le délégué écrit vraiment
  //  (`sSet(MATERIAL_KEY, neu)`). Son corps propre n'écrit pas, donc elle
  //  reste classée lecture ici. Élargir au corps rassemblé la rattraperait ET
  //  rattraperait `holen` : il faudrait distinguer une délégation RÉELLE d'une
  //  sœur sur-assemblée, ce qui est la même dette que l'asymétrie de
  //  `korpusVon`. Je ne tranche pas ça dans la même fenêtre où j'ai déjà
  //  déplacé un chiffre.
  //
  //  ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 · JOSAN-V2-015 — LA DETTE EST PAYEE, ET LA
  //  DISTINCTION DEMANDEE SE MESURE DANS LA FORME DU CORPS PROPRE.
  //
  //  Une FACADE est un corps propre qui ne fait QU'UNE chose : rendre
  //  l'appel d'une autre methode (`return kv.uebersicht()`). Elle n'a aucune
  //  lecture a elle, aucun calcul : tout son effet est celui du delegue. Si
  //  le corps RASSEMBLE ecrit, alors cette porte ecrit — c'est le delegue
  //  qu'elle appelle qui pose la valeur.
  //
  //  Une SOEUR SUR-ASSEMBLEE, elle, a un corps propre a elle (`holen` : trois
  //  lignes et un `sGet`). Elle n'est pas une facade, et le `sSet` que
  //  `korpusVon` ramene de ses soeurs ne lui appartient pas. Le critere les
  //  separe donc sans elargir au corps rassemble pour tout le monde : c'est
  //  exactement la distinction que la note ci-dessus reclamait.
  //
  //  Mesure du 16.10 : `materialRepository.uebersicht` passe de LECTURE a
  //  ECRITURE, et ses onze controles passent de « ohne » a la question —
  //  une perte de vert VOULUE, pas une regression.
  //  ------------------------------------------------------------
  if (nurLesen && nurLesen.has(name)) {
    if (SCHREIB_MARKEN.test(eigenKoerper || "")) return true;
    return istReineFassade(eigenKoerper) && SCHREIB_MARKEN.test(koerper || "");
  }
  // ③ LES PORTES DE src/lib SE JUGENT STRICTEMENT. Un repository DECLARE
  // ses lectures (`nurLesen`) : ce qu'il ne declare pas, il l'ecrit, et la
  // presomption d'ecriture est juste. src/lib n'a aucune declaration de ce
  // genre et melange des helpers purs (`backupDateiname`, `backupGewicht`,
  // `erwarteteForm`) avec de vraies portes : la meme presomption y a
  // accuse six fonctions qui ne touchent rien (premier essai du 04.09).
  // Dehors, la preuve se demande : la marque d'ecriture, ou rien.
  if (streng) return SCHREIB_MARKEN.test(koerper || "");
  const liest = LESE_NAMEN.some((re) => re.test(name));
  if (liest && !SCHREIB_MARKEN.test(koerper || "")) return false;
  return true;
}

// ------------------------------------------------------------
//  Les écrans
// ------------------------------------------------------------
export function schirmDateien(repo) {
  const src = join(repo, "src");
  const texte = new Map();
  for (const f of sammleDateien(src, ".jsx")) texte.set(f, lire(f));
  // ------------------------------------------------------------
  //  UN ÉCRAN, ET CE QU'UN ÉCRAN IMPORTE. La mission dit « un composant
  //  .jsx, App.jsx, un hooks.js appelé par un composant ». Le dépôt a
  //  trois autres formes du MÊME chemin, et les traiter autrement
  //  accuserait le bon code :
  //   · `src/modules/<mod>/befehle.js` — `rueckRepository.erfassen` vit
  //     là (bestaetigung/befehle.js:197), sous le bouton du Board ;
  //   · `src/lib/befehle.metier.js` — la commande `nachtragEinreichen`,
  //     que l'audit déclare lui-même « PAS ORPHELINE » ;
  //   · `src/modules/<mod>/saat.js` — `distanzRepository.entfernenWo`,
  //     sous le bouton de SaatPanel.
  //  Règle retenue, mécanique : est appelant d'écran tout .js que le .jsx
  //  IMPORTE (deux niveaux, pour traverser l'index d'un module), SAUF un
  //  `repository.js` — sinon chaque porte s'appellerait elle-même et la
  //  garde ne mesurerait plus rien.
  // ------------------------------------------------------------
  const aufloesen = (vonDatei, spez) => {
    if (!spez.startsWith(".")) return null;
    const roh = join(dirname(vonDatei), spez);
    for (const k of [roh, `${roh}.js`, join(roh, "index.js")]) {
      if (existsSync(k) && statSync(k).isFile() && k.endsWith(".js")) return k;
    }
    return null;
  };
  let welle = [...texte.keys()];
  for (let runde = 0; runde < 2; runde++) {
    const naechste = [];
    for (const f of welle) {
      const t = texte.get(f) || "";
      for (const m of t.matchAll(/from\s+"([^"]+)"/g)) {
        const ziel = aufloesen(f, m[1]);
        if (!ziel || texte.has(ziel) || ziel.endsWith(`${sep}repository.js`)) continue;
        texte.set(ziel, lire(ziel));
        naechste.push(ziel);
      }
    }
    welle = naechste;
  }
  return texte;
}

/** Le fichier est-il RELIÉ au module de la porte ? Sans cette question,
 *  un `.entfernen(` quelconque d'un autre écran verdirait une porte
 *  morte : c'est exactement le piège que l'audit a relevé. */
function verbunden(datei, text, modul) {
  if (!modul) return true;
  if (datei.includes(join("modules", modul) + sep)) return true;
  return new RegExp(`(?:modules/|\\.\\./)${modul}(?:/|")`).test(text)
    || new RegExp(`\\b${modul}Repository\\b`).test(text);
}

/** LE PIÈGE DE L'HOMONYME, mesuré par l'audit du 04.09 et par le premier
 *  essai de cette garde. Deux portes MORTES passaient au vert par un
 *  simple `nom(` dans un fichier voisin :
 *   · `dateienRepository.wiederherstellen` — `DatencenterView.jsx:217`
 *     appelle un homonyme LOCAL (`:67`) qui écrit dans un AUTRE magasin ;
 *   · `fuhrparkRepository.mitarbeiterEntfernt` — `App.jsx:9866` n'appelle
 *     que `verwaltungRepository.mitarbeiterEntfernt`, jamais celle du
 *     Fuhrpark : un homme parti garde sa voiture.
 *  Un appel NU ne compte donc que s'il ne s'explique pas autrement : ni
 *  par une définition locale du même nom, ni par un autre repository qui
 *  le porte déjà avec son point. Sinon la preuve appartient à l'autre. */
function freierRuf(text, name, exportName) {
  if (new RegExp(`(?:const|let|var|function)\\s+${name}\\b`).test(text)) return false;
  const alle = (text.match(new RegExp(`\\b${name}\\s*\\(`, "g")) || []).length;
  const fremd = (text.match(new RegExp(`\\b(\\w+)Repository\\.${name}\\s*\\(`, "g")) || [])
    .filter((s) => !exportName || !s.startsWith(`${exportName}.`)).length;
  return alle - fremd > 0;
}

const ROLLEN_MARKE = /darfSchreiben\s*\(|SCHREIB_BEREICHE|rechteDienst\.darf\s*\(|schreibRollen\s*\(|darfFuhrparkSchreiben\s*\(/;

/** Cherche l'appelant d'écran d'UNE porte. Trois profondeurs, de la plus
 *  sûre à la plus large :
 *   ① `xRepository.methode(` — l'appel nommé, aucune ambiguïté ;
 *   ② l'alias d'import (`import { xRepository as vw }` → `vw.methode(`) ;
 *   ③ `methode(` dans un fichier RELIÉ au module (le cas du hook
 *      déstructuré : `const { anlegen } = useProjekte()`). */
export function appelantVon(schirme, { exportName, name, modul }) {
  const treffer = [];
  for (const [datei, text] of schirme) {
    let art = null;
    if (exportName && new RegExp(`\\b${exportName}\\.${name}\\s*\\(`).test(text)) art = "direkt";
    if (!art && exportName) {
      const alias = text.match(new RegExp(`\\b${exportName}\\s+as\\s+([A-Za-z_$][\\w$]*)`));
      if (alias && new RegExp(`\\b${alias[1]}\\.${name}\\s*\\(`).test(text)) art = "alias";
    }
    if (!art && verbunden(datei, text, modul) && freierRuf(text, name, exportName)) art = "verbunden";
    if (!art) continue;
    const zeile = text.split("\n").findIndex((l) => new RegExp(`\\b${name}\\s*\\(`).test(l)) + 1;
    treffer.push({ datei, zeile, art, rollenwache: ROLLEN_MARKE.test(text) });
  }
  return treffer;
}

// ------------------------------------------------------------
//  La tolérance
// ------------------------------------------------------------
/** Le texte contient-il un APPEL de `name` (et non sa définition) ? */
export function ruftAuf(text, name) {
  return new RegExp(`\\.${name}\\s*\\(`).test(text)
    || new RegExp(`(?:await|return|=|\\(|,|&&|\\|\\|)\\s+${name}\\s*\\(`).test(text);
}

export function bekanntLaden(repo) {
  const p = join(repo, "docs", "AUTOPILOT", "V10", "G8-BEKANNT.json");
  if (!existsSync(p)) return { eintraege: [], pfad: p };
  const j = JSON.parse(lire(p));
  return { eintraege: Array.isArray(j) ? j : (j.eintraege || []), pfad: p };
}

/** Une tolérance ne vaut que si elle se VÉRIFIE. Elle est refusée quand :
 *  son motif manque, son art est inconnu, la cascade ne nomme pas son
 *  appelant, cet appelant n'existe pas ou ne contient pas l'appel, ou
 *  quand un verbe TERMINAL se range dans « outil » / « migration ». */
export function bekanntPruefen(repo, eintrag, portenSchluessel) {
  const f = [];
  const s = eintrag && eintrag.porte;
  if (!s) return { ok: false, fehler: ["une entrée sans `porte`"] };
  if (!eintrag.grund || !String(eintrag.grund).trim()) f.push(`${s} : aucun motif écrit`);
  if (!ARTEN.has(eintrag.art)) f.push(`${s} : art inconnu « ${eintrag.art} »`);
  if (!portenSchluessel.has(s)) f.push(`${s} : tolérance périmée — cette porte n'écrit plus (ou a changé de nom)`);
  const methode = s.split(".").pop();
  if (ENDGUELTIG.test(methode) && !["kaskade", "privat"].includes(eintrag.art))
    f.push(`${s} : décision TERMINALE — ne se tolère qu'en cascade vérifiée ou en méthode privée, jamais « ${eintrag.art} »`);
  if (eintrag.art === "privat" && !methode.startsWith("_"))
    f.push(`${s} : « privat » réservé au préfixe _`);
  if (BRAUCHT_RUFER.has(eintrag.art)) {
    const rufer = eintrag.gerufen_von;
    if (!rufer || !rufer.length) f.push(`${s} : une cascade doit nommer le fichier qui l'appelle`);
    else {
      for (const r of [].concat(rufer)) {
        const p = join(repo, r.split(":")[0]);
        if (!existsSync(p)) { f.push(`${s} : l'appelant déclaré « ${r} » n'existe pas`); continue; }
        // UN APPEL, PAS UNE DÉFINITION. `async mitarbeiterEntfernt(` dans
        // verwaltung/repository.js est SA porte à elle : la citer comme
        // preuve qu'elle appelle celle des Anträge serait un faux témoin.
        // On exige la forme d'un appel — pointée (`x.methode(`) ou en
        // position d'expression (`await methode(`, `= methode(`).
        if (!ruftAuf(lire(p), methode))
          f.push(`${s} : « ${r} » n'appelle pas ${methode}() (une définition n'est pas un appel)`);
      }
    }
  }
  return { ok: f.length === 0, fehler: f };
}

// ------------------------------------------------------------
//  LA GARDE
// ------------------------------------------------------------
export function pruefeG8(repo = REPO_STANDARD) {
  const moduleDir = join(repo, "src", "modules");
  const module = existsSync(moduleDir)
    ? readdirSync(moduleDir).filter((d) => statSync(join(moduleDir, d)).isDirectory()).sort()
    : [];
  const porten = [];

  for (const mod of module) {
    const p = join(moduleDir, mod, "repository.js");
    if (!existsSync(p)) continue;
    const text = lire(p);
    for (const r of repositoriesVon(text, p)) {
      for (const me of r.methoden) {
        if (!schreibt(me, r.nurLesen)) continue;
        porten.push({
          schluessel: `${mod}/${r.exportName}.${me.name}`,
          modul: mod,
          exportName: r.exportName,
          name: me.name,
          wo: `${relative(repo, p).split(sep).join("/")}:${me.zeile}`,
          privat: me.name.startsWith("_"),
          terminal: ENDGUELTIG.test(me.name),
        });
      }
    }
  }

  const libOhneSchreiber = [];
  for (const datei of LIB_TORE) {
    const p = join(repo, "src", "lib", datei);
    if (!existsSync(p)) continue;
    const text = lire(p);
    const fns = libFunktionenVon(text).filter((f) => schreibt(f, null, true));
    if (!fns.length) libOhneSchreiber.push(`lib/${datei}`);
    for (const f of fns) {
      porten.push({
        schluessel: `lib/${datei}.${f.name}`,
        modul: null,
        exportName: null,
        name: f.name,
        wo: `src/lib/${datei}:${f.zeile}`,
        privat: f.name.startsWith("_"),
        terminal: ENDGUELTIG.test(f.name),
        libDatei: datei,
      });
    }
  }

  const schirme = schirmDateien(repo);
  // Une porte de lib se cherche dans les écrans qui IMPORTENT cette lib.
  const libSchirme = new Map();
  for (const datei of LIB_TORE) {
    const basis = datei.replace(/\.js$/, "");
    const m = new Map();
    for (const [f, t] of schirme) if (new RegExp(`lib/${basis}(?:\\.js)?"`).test(t)) m.set(f, t);
    libSchirme.set(datei, m);
  }

  const schluessel = new Set(porten.map((p) => p.schluessel));
  const { eintraege, pfad } = bekanntLaden(repo);
  const bekanntFehler = [];
  const toleriert = new Map();
  for (const e of eintraege) {
    const v = bekanntPruefen(repo, e, schluessel);
    if (v.ok) toleriert.set(e.porte, e);
    else bekanntFehler.push(...v.fehler);
  }

  const rot = [];
  const gelb = [];
  const gruen = [];
  for (const p of porten) {
    const quelle = p.libDatei ? libSchirme.get(p.libDatei) : schirme;
    const treffer = appelantVon(quelle, p);
    const eintrag = toleriert.get(p.schluessel);
    if (treffer.length) {
      const wache = treffer.some((t) => t.rollenwache);
      const zeile = { ...p, appelants: treffer.slice(0, 3).map((t) => `${relative(repo, t.datei).split(sep).join("/")}:${t.zeile} (${t.art})`), rollenwache: wache };
      if (wache) gruen.push(zeile); else gelb.push(zeile);
    } else if (eintrag) {
      gruen.push({ ...p, appelants: [], bekannt: eintrag.art, grund: eintrag.grund, rollenwache: null });
    } else {
      rot.push({ ...p, appelants: [] });
    }
  }

  return {
    garde: "G8 · un écran par porte",
    jour: new Date().toISOString().slice(0, 10),
    bekanntPfad: relative(repo, pfad).split(sep).join("/"),
    zahlen: {
      porten: porten.length,
      gruen: gruen.length,
      gelb: gelb.length,
      rot: rot.length,
      toleriert: toleriert.size,
    },
    libOhneSchreiber,
    bekanntFehler,
    rot,
    gelb,
    gruen: gruen.map((g) => g.schluessel),
    verdikt: rot.length || bekanntFehler.length ? "ROUGE" : "VERT",
  };
}

// ------------------------------------------------------------
//  Exécution directe : JSON sur stdout, exit 1 si ROUGE. Rien n'est écrit.
// ------------------------------------------------------------
const direkt = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (direkt) {
  const b = pruefeG8();
  if (process.argv.includes("--kurz")) {
    console.log(`G8 ${b.verdikt} — ${b.zahlen.rot} porte(s) d'écriture sans écran sur ${b.zahlen.porten}`
      + ` (jaune sans garde de rôle : ${b.zahlen.gelb} ; tolérées : ${b.zahlen.toleriert})`);
    for (const r of b.rot) console.log(`  ROUGE ${r.schluessel} — ${r.wo}`);
    for (const f of b.bekanntFehler) console.log(`  TOLÉRANCE REFUSÉE ${f}`);
  } else {
    console.log(JSON.stringify(b, null, 2));
  }
  process.exitCode = b.verdikt === "ROUGE" ? 1 : 0;
}
