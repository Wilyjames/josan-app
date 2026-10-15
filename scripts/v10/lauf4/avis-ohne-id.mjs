#!/usr/bin/env node
// ============================================================
//  LAUF 4 · D1 — LES AVIS REMIS AU DÉPÔT SANS IDENTITÉ STABLE,
//  ET LA SEULE QUESTION QUI COMPTE : LESQUELS PEUVENT REJOUER ?
//
//  POURQUOI CET INSTRUMENT EXISTE. Un chiffre circulait — « 39 appels
//  d'avis sans `id` » — sans liste et sans critère. Deux pièges l'avaient
//  faussé, tous deux mesurés ici :
//   · le RACCOURCI `{ …, id }` (verwaltung/repository.js:2417) est une clef.
//     Un scan qui cherche `id:` le compte comme absent : FAUX NÉGATIF.
//   · la variable `id` dans une VALEUR (`an: "ma:" + id`, ln/hooks.js:208)
//     n'est pas une clef. Un scan en texte la compte comme présente :
//     FAUX POSITIF.
//  On ne lit donc pas le texte : on lit l'ARBRE DE SYNTAXE.
//
//  CE QUE L'IDENTITÉ CHANGE, ET CE QU'ELLE NE CHANGE PAS.
//  `notificationsRepository.sende` (modules/notifications/repository.js,
//  « RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE ») :
//   · avec un id et un contenu identiques → l'entrée d'origine est rendue,
//     sa date de naissance intacte ;
//   · avec le même id et un contenu neuf → la ligne est REMPLACÉE ;
//   · SANS id → la ligne S'EMPILE, toujours.
//  Un avis sans id n'est donc un défaut que si sa porte PEUT ÊTRE RAPPELÉE —
//  c'est-à-dire si une seconde entrée avec les MÊMES faits n'est ni
//  refusée ni rendue sans effet, et sonne une seconde fois. Partout
//  ailleurs, la maison se garde EN AMONT, à la porte, et l'identité ne
//  préviendrait aucun doublon : la poser « pour les 39 » coûterait 44
//  clefs inventées pour 11 vrais empilements.
//
//  TROIS CLASSES, ET AUCUNE N'EST UN JUGEMENT DE STYLE :
//   R  REJOUE   — la même chose, deux fois, sans refus. Un id l'empêche.
//   N  NON      — une garde de transition refuse, ou la porte rend la main
//                 sans rien faire (`if (!x.beendet) return x`), ou la ligne
//                 ne part que si quelque chose a VRAIMENT changé
//                 (`if (zurueck.length)`). Rien à empêcher.
//   C  CRÉE     — chaque appel fabrique une pièce NEUVE. Le second avis
//                 parle d'un AUTRE fait : un id commun les écraserait l'un
//                 l'autre — l'identité, ici, se dérive de la PIÈCE ou ne se
//                 pose pas.
//   M  MORT     — aucun appelant. Ni défaut d'avis, ni travail d'identité.
//
//  LA RÈGLE A ÉTÉ RESSERRÉE LE 15.10.2026, et c'est une seconde fenêtre D1
//  qui l'a montrée sur un cas nommé — `kraftstoff#belegErgaenzen`. Première
//  formulation : « la porte peut-elle RÉÉCRIRE ? ». Elle laissait passer la
//  porte dont la garde de transition surveille un statut que SON PROPRE
//  SUCCÈS NE DÉPLACE PAS : un Beleg complété reste « eingereicht », le second
//  appel passe la garde, n'écrit RIEN (le `new Set` des fichiers, la somme
//  inchangée, `delta` à 0) — et la cloche repart. Formulation juste :
//  « LA PORTE PEUT-ELLE ÊTRE RAPPELÉE, MÊME SANS RIEN ÉCRIRE ? ». LIRE LA
//  GARDE NE SUFFIT DONC PAS : il faut demander si le succès de la porte
//  déplace ce que la garde surveille. Toute la classe N a été relue sous
//  cette règle le 15.10 ; une seule porte en est sortie, et elle a reçu sa
//  garde de contenu.
//
//  CE QUE CET INSTRUMENT NE MESURE PAS, ET QU'IL FAUT DONC DIRE : les avis
//  dont la charge passe par une VARIABLE (`melde(n)`, `sende(avis)`) ne sont
//  pas jugeables à l'arbre de syntaxe sans suivre la variable. Il les COMPTE
//  et les nomme à part (`--variables`), il ne les classe pas. Un nombre
//  global d'« avis sans id » est donc toujours INCOMPLET : ce qui se cite,
//  ce sont LES PORTES REJOUABLES, mesurées une à une, jamais un total.
//
//  LA TABLE EST CLASSÉE PAR PORTE, JAMAIS PAR LIGNE : un numéro de ligne
//  se décale à chaque train, une porte non. Un site qu'elle ne couvre pas
//  sort 1 et se nomme — l'instrument REFUSE de deviner la classe d'un avis
//  qu'il ne connaît pas (même règle que `recale-invarianten.mjs`).
//
//  Usage : node scripts/v10/lauf4/avis-ohne-id.mjs [--tableau|--liste]
//  Code de sortie : 0 si tout site mesuré est classé, 1 sinon.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const WURZEL = process.env.JOSAN_WURZEL || process.cwd();
const require_ = createRequire(path.join(WURZEL, "package.json"));
const { parse } = require_("@babel/parser");
const _traverse = require_("@babel/traverse");
const traverse = _traverse.default || _traverse;

// ------------------------------------------------------------
//  LA TABLE — une ligne par PORTE, avec son motif en clair.
//  `porte` est le nom que l'arbre de syntaxe donne à la fonction qui émet.
// ------------------------------------------------------------
export const KLASSEN = {
  R: "rejoue — mêmes faits, deux fois, sans refus : un id stable l'empêche",
  N: "non — une garde refuse, ou la porte ne sonne que sur un vrai changement",
  C: "crée — chaque appel fabrique une pièce neuve ; l'id se dérive de la pièce",
  M: "mort — aucun appelant",
  I: "identité DÉRIVÉE, portée par un étalement — `{ ...(id ? { id } : {}) }`",
};

/** CE QUI SOIGNE, QUAND LA PORTE REJOUE — et ce n'est pas toujours un id.
 *  La maison s'est donné une règle le 17 et le 23.09.2026 (« Gate Sweep ⑦ »,
 *  une vingtaine de portes) : LE MÊME GESTE, REPOSÉ À L'IDENTIQUE, NE
 *  S'ÉCRIT PAS DEUX FOIS — la porte reconnaît son propre ouvrage et rend la
 *  pièce existante. Là où cette garde manque, poser un id la REMPLACERAIT
 *  par un silence : la seconde écriture aurait bien lieu, seule la cloche se
 *  taierait. On nomme donc le remède, porte par porte. */
export const HEILUNGEN = {
  id: "un id stable dérivé de la pièce : `sende` rend alors l'entrée d'origine",
  garde: "la garde ⑦ que les portes voisines du même module ont déjà — un id ici MASQUERAIT la seconde écriture au lieu de l'empêcher",
  kabel: "le câblage : la cloche est posée HORS de la garde qui existe déjà",
};

export const TABELLE = [
  // ---- legacy/App.jsx ----
  { datei: "legacy/App.jsx", porte: "uebAusfuehren", klasse: "I",
    motif: "l'identité vient de `{ ...schichtZuweisungNotif(id, baustelle, ziel) }` : le `ziel` porte semaine, bloc ET jour, donc `schichtZuweisungId` rend une clef — l'avis N'EST PAS sans identité" },
  { datei: "legacy/App.jsx", porte: "dupAusfuehren", klasse: "I",
    motif: "même étalement, même ciblage complet (deux sites : la duplication dans la semaine et celle du dimanche vers la suivante)" },
  // LE SEUL REJEU QUI RESTE — et il attend le jeton `src/legacy/App.jsx`,
  // qui ne se donne qu'à UN lot à la fois (il est chez ANC1 depuis le 14.10).
  { datei: "legacy/App.jsx", porte: "PlanEdit", klasse: "R", heilung: "id",
    motif: "le message groupé de la simulation : `schichtZuweisungId` rend null faute de bloc ET de jour dans le `ziel`, et la boucle d'émission ne consulte PAS `zuweisNotifiziert` — rejouer le même plan simulé resonne. Le remède est un ciblage complet (bloc et jour), donc une pose DANS App.jsx : elle attend le jeton" },
  { datei: "legacy/App.jsx", porte: "meldeEntfernt", klasse: "N",
    motif: "garde de transition (seul un jour confirmé s'annule) ET `entferntNotifiziert` ; l'homme retiré n'est plus planifié, le geste ne se répète pas sur les mêmes faits" },
  // 15.10.2026 · `tagRuecknahme` A QUITTE LA POPULATION, ET C'EST MA POSE QUI
  // L'EN A SORTIE. Sa ligne disait classe N (« le jour repasse sur offen : le
  // bouton disparaît, et `istGeschlossen` garde le mois »). Le soir même, sur
  // ordre de la coordination, j'ai posé dans `App.jsx:12821` un id dérivé du
  // fait — `"bestaetigung-zurueck:"+week.tag+":"+z.tag+":"+m.id` (banc
  // `d1-29`). Le balayage ne le trouve donc PLUS parmi les avis sans
  // identité, et garder sa ligne faisait rougir `ungenutzt` de `d1-09`.
  // > UN ROUGE QUI DIT « CETTE LIGNE NE SERT PLUS » PEUT PROUVER UNE
  // > GUÉRISON ET NON UN DÉFAUT : UNE TABLE DE DÉFAUTS DOIT PERDRE SES
  // > LIGNES QUAND ILS SONT RÉPARÉS, SINON ELLE ACCUSE LE PASSÉ.
  // ---- lib/backup.js ----
  { datei: "lib/backup.js", porte: "backupSpur", klasse: "C",
    motif: "deux sauvegardes sont deux actes réels ; un id commun en effacerait une" },
  { datei: "lib/backup.js", porte: "wiederherstellungGlocke", klasse: "C",
    motif: "deux restaurations sont deux actes réels" },
  // ---- modules/demo/global.js ----
  { datei: "modules/demo/global.js", porte: "werksReset", klasse: "C",
    motif: "un Werksreset est un acte daté ; le suivant est un autre fait" },
  // ---- modules/dokumentation/repository.js ----
  { datei: "modules/dokumentation/repository.js", porte: "senden", klasse: "N",
    motif: "l'id EXISTE dès qu'il y a un Ruf (`dokumentation-gesendet:<ruf>:<an>`), et la porte se garde en amont (`schon` : même id, même titre → rien)" },
  // ---- modules/fahrgemeinschaft/repository.js ----
  { datei: "modules/fahrgemeinschaft/repository.js", porte: "meldeTeilnehmer", klasse: "N",
    motif: "GARDE POSÉE le 15.10.2026 (D1) : `aendern` n'avait pas la garde ⑦ de ses voisines (`fgRegeln#setzen`, `empfangBestaetigen`) et sonnait LARGE — conducteur, chaque passager, bureau, Fuhrpark. `if (JSON.stringify(neu) === JSON.stringify(fg)) return fg;` rend désormais le non-geste" },
  // ---- modules/kraftstoff/repository.js ----
  { datei: "modules/kraftstoff/repository.js", porte: "meldeUeberwachung", klasse: "N",
    motif: "appelée depuis `annehmen`, derrière `status !== \"eingereicht\" → refus`" },
  { datei: "modules/kraftstoff/repository.js", porte: "belegEinreichen", klasse: "N",
    motif: "`alt.status !== \"fehlt\" → « Tankbeleg bereits eingereicht »` — relu le 15.10 sous la règle resserrée : le succès pose « eingereicht », donc la garde surveille bien ce qu'il déplace" },
  { datei: "modules/kraftstoff/repository.js", porte: "annehmen", klasse: "N",
    motif: "`a.status !== \"eingereicht\" → « Anfrage bereits bearbeitet »` — relu le 15.10 : le succès pose « angenommen »" },
  { datei: "modules/kraftstoff/repository.js", porte: "belegErgaenzen", klasse: "N",
    motif: "GARDE DE CONTENU POSÉE le 15.10.2026 (D1). Sa garde de transition ne tenait PAS : `alt.status !== \"eingereicht\"` surveille un statut que le succès de cette porte ne déplace pas. Le même fichier redéposé n'écrivait rien (`new Set`, somme inchangée, `delta` 0) et rappelait pourtant le gestionnaire sur un dossier non modifié. Mesuré : le magasin IDENTIQUE, deux cloches. C'est le cas qui a resserré la règle de cet instrument" },
  { datei: "modules/kraftstoff/repository.js", porte: "ablehnen", klasse: "N",
    motif: "`a.status !== \"eingereicht\" → « Anfrage bereits bearbeitet »` — relu le 15.10 : le succès pose « abgelehnt »" },
  // LIGNE RETIRÉE le 15.10.2026 (D1), et la trace reste ici plutôt que dans un
  //  silence. Elle disait : « modules/kraftstoff/repository.js :: belegPruefen,
  //  klasse N, `b.status !== "eingereicht" → « Tankbeleg nicht prüfbar »` —
  //  relu le 15.10 : le succès pose « geprueft » ». Elle n'a plus d'objet :
  //  MA PROPRE CORRECTION de la dette du compteur 477, le même jour, a donné
  //  aux DEUX branches de cette cloche l'id `tankbeleg-pruefung:<belegId>`, donc
  //  il n'y a plus ici d'avis sans identité à classer. La clause ⑦ de mon banc
  //  `d1-09` l'a dit avant moi — « la table ne garde aucune ligne sans site :
  //  elle ne parle pas d'un code disparu » — et c'est elle qui a raison : une
  //  ligne gardée après la correction qu'elle décrit ferait dire à la table
  //  qu'un défaut vit encore là où il est payé.
  // ---- modules/ln ----
  { datei: "modules/ln/hooks.js", porte: "notifySakra", klasse: "N",
    motif: "CÂBLAGE REFAIT le 15.10.2026 (D1) : la porte se gardait déjà (`if (schonGeprueft) return`) mais l'écran sonnait APRÈS, sans condition. La porte rend maintenant `schonSo: true` (drapeau additif) et l'écran n'appelle `notifySakra` que si l'acte a eu lieu. Des deux avis, seul `ln_akzeptiert` a un appelant : `notifySakra(e, false)` ne se lit nulle part" },
  { datei: "modules/ln/klaerung.js", porte: "fragen", klasse: "N",
    motif: "garde ⑦ du 17.09.2026 : une question encore `offen`, même Schicht, même texte, EST celle-là — elle est rendue AVANT la cloche" },
  { datei: "modules/ln/klaerung.js", porte: "antworten", klasse: "N",
    motif: "GARDE POSÉE le 15.10.2026 (D1) : une réponse IDENTIQUE rend le fil tel quel. Corriger sa réponse reste un acte — seule la redite exacte est rendue" },
  // ---- modules/lohn ----
  { datei: "modules/lohn/klaerung.js", porte: "fragen", klasse: "N",
    motif: "GARDE POSÉE le 15.10.2026 (D1) : la même question sur un cas déjà en « Frage gesendet » est rendue — sans réécrire `frageTs`, qui rajeunissait l'attente. Reformuler reste permis" },
  { datei: "modules/lohn/klaerung.js", porte: "antworten", klasse: "N",
    motif: "`f.status !== \"Frage gesendet\" → « Keine offene Frage zu diesem Fall »`" },
  // ---- modules/statistik ----
  { datei: "modules/statistik/befunde.js", porte: "befundAnlegen", klasse: "N",
    motif: "garde ⑦ : un Befund encore « offen » qui dit déjà la même chose, même Baustelle, même propriétaire, est rendu AVANT la cloche" },
  { datei: "modules/statistik/befunde.js", porte: "befundZuruecknehmen", klasse: "N",
    motif: "`if (b.status === \"zurueckgenommen\") return b` AVANT la cloche" },
  { datei: "modules/statistik/befunde.js", porte: "befundAbschliessen", klasse: "N",
    motif: "`if (b.status === \"abgeschlossen\") return b` AVANT la cloche" },
  { datei: "modules/statistik/befunde.js", porte: "befundWiedereroeffnen", klasse: "N",
    motif: "`if (b.status === \"offen\" || … \"in_arbeit\") return b`" },
  { datei: "modules/statistik/befunde.js", porte: "aufgabeVerknuepfen", klasse: "N",
    motif: "`if (b.aufgabeId) return b` — idempotence déclarée au point ⑧" },
  { datei: "modules/statistik/befunde.js", porte: "aufgabeTrennen", klasse: "N",
    motif: "`if (!b.aufgabeId) return b`" },
  { datei: "modules/statistik/entscheidungen.js", porte: "vorschlagen", klasse: "N",
    motif: "garde ⑦ du 23.09.2026 : une proposition encore « Vorgeschlagen » qui dit la même chose est rendue AVANT la cloche" },
  { datei: "modules/statistik/entscheidungen.js", porte: "korrigieren", klasse: "N",
    motif: "GARDE RÉPARÉE le 15.10.2026 (D1) : « Nichts zu korrigieren. » ne comptait que le NOMBRE de champs saisis, jamais leur valeur. Elle compte maintenant ce qu'elle prétendait compter, du même mot — aucune garde de plus" },
  { datei: "modules/statistik/entscheidungen.js", porte: "zuruecksetzen", klasse: "N",
    motif: "« Die Regeln stehen bereits auf dem Haus-Standard. » refuse le second appel" },
  { datei: "modules/statistik/repository.js", porte: "zuordnungenZuruecksetzen", klasse: "N",
    motif: "`if (zurueck.length)` — un second appel ne remet rien à zéro, donc ne sonne pas" },
  { datei: "modules/statistik/repository.js", porte: "zuordnungenEntscheiden", klasse: "N",
    motif: "`if (entschieden.length)` — ce qui ne bouge pas tombe dans `unveraendert`" },
  { datei: "modules/statistik/repository.js", porte: "rechnungZeitraumZuruecksetzen", klasse: "N",
    motif: "`if (unveraendert) return` AVANT la cloche" },
  { datei: "modules/statistik/repository.js", porte: "eigeneKostenWiederherstellen", klasse: "N",
    motif: "« Diese Position ist bereits da. » refuse le second appel" },
  // ---- modules/unterkunft/repository.js ----
  { datei: "modules/unterkunft/repository.js", porte: "anlegen", klasse: "N",
    motif: "GARDE POSÉE le 15.10.2026 (D1) : la même Zuordnung fabriquait DEUX pièces — deux parts de loyer, la capacité comptée deux fois. Une Zuordnung encore OUVERTE qui dit la même chose est rendue ; terminée, elle ne compte plus" },
  { datei: "modules/unterkunft/repository.js", porte: "wiederOeffnen", klasse: "N",
    motif: "les deux (Zuordnung et Vertrag) rendent la main sur un non-geste : `if (!z.beendet) return z`, `if (status !== \"Beendet\") return v`" },
  { datei: "modules/unterkunft/repository.js", porte: "beenden", klasse: "N",
    motif: "GARDE POSÉE le 15.10.2026 (D1), celle que sa jumelle `wiederOeffnen` avait déjà. Le second appel écrasait `beendetVorherBis` avec le terme DÉJÀ fermé et privait `wiederOeffnen` du terme d'avant. Changer le terme reste permis" },
  { datei: "modules/unterkunft/repository.js", porte: "unterkunftProblemMelden", klasse: "N",
    motif: "GARDE POSÉE le 15.10.2026 (D1). Pas par un id : la seule clef stable serait le TEXTE LIBRE, et la maison n'a pas d'empreinte partagée pour en dériver une (deux copies privées existent — en faire une troisième est ce que S-072 interdit). La porte LIT sa boîte, comme `dokumentation#senden` : tant que la cloche identique y est, on n'en pose pas une seconde" },
];

const PORTEN = new Set(["melde", "meldeAlle"]);
const istPorte = (c) =>
  (c.type === "Identifier" && PORTEN.has(c.name)) ||
  (c.type === "MemberExpression" && c.object.type === "Identifier"
    && c.object.name === "notificationsRepository"
    && c.property.type === "Identifier" && /^sende(Alle)?$/.test(c.property.name));

/** La porte qui émet : la fonction englobante, nommée comme la maison la
 *  nomme (déclaration, méthode d'objet, ou const = fonction fléchée). */
function porteVon(p) {
  let q = p.getFunctionParent();
  while (q) {
    const n = q.node;
    // Une MÉTHODE d'objet (`async annehmen(…) {}`) porte sa clef sur le nœud
    // lui-même : la chercher sur le parent rend « ? » pour la moitié des
    // dépôts de la maison — mesuré, et c'est ce qui laissait 33 sites non
    // classés au premier essai de cet instrument.
    if ((n.type === "ObjectMethod" || n.type === "ClassMethod") && n.key)
      return n.key.name || n.key.value;
    if (n.id && n.id.name) return n.id.name;
    if (q.parent && q.parent.type === "ObjectProperty" && q.parent.key)
      return q.parent.key.name || q.parent.key.value;
    if (q.parent && q.parent.type === "VariableDeclarator" && q.parent.id
      && q.parent.id.name) return q.parent.id.name;
    q = q.getFunctionParent();
  }
  return "?";
}

/** Un `...étalement` peut APPORTER l'identité : `{ ...(id ? { id } : {}) }`
 *  et `{ ...schichtZuweisungNotif(…) }` en posent une quand le ciblage est
 *  complet. On ne tranche pas sur le nom : on note l'étalement, et la table
 *  dit ce que la porte fait vraiment. */
function identite(obj, code) {
  let id = false; const etalements = [];
  for (const pr of obj.properties) {
    if (pr.type === "SpreadElement") {
      etalements.push(code.slice(pr.argument.start, pr.argument.end).replace(/\s+/g, " "));
      continue;
    }
    const k = pr.key && (pr.key.name || pr.key.value);
    if (k === "id") id = true;
  }
  return { id, etalements };
}

export function messen(wurzel = WURZEL) {
  const basis = path.join(wurzel, "src");
  const dateien = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!/^(__tests__|node_modules)$/.test(e.name)) walk(p); }
      else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) dateien.push(p);
    }
  })(basis);
  const sites = []; const variablen = [];
  for (const f of dateien.sort()) {
    const code = fs.readFileSync(f, "utf8");
    const ast = parse(code, { sourceType: "module", plugins: ["jsx"] });
    traverse(ast, {
      CallExpression(p) {
        if (!istPorte(p.node.callee)) return;
        const objs = [];
        for (const a of p.node.arguments) {
          if (a.type === "ObjectExpression") objs.push(a);
          if (a.type === "ArrayExpression")
            for (const el of a.elements) if (el && el.type === "ObjectExpression") objs.push(el);
        }
        if (!objs.length) {
          // LA CHARGE N'EST PAS UN LITTÉRAL. Un seul nombre mélangerait ici
          // trois choses très différentes ; on les sépare, sinon le total
          // trompe plus qu'il n'informe :
          //  · RELAIS   — l'argument EST le paramètre de la fonction qui
          //    l'entoure (`async function melde(n) { … sende(n) }`). C'est la
          //    plomberie du module, pas un site d'émission : le vrai site est
          //    l'appelant de `melde`, et il est déjà compté ailleurs.
          //  · DÉRIVÉ   — l'argument est un APPEL (`melde(schichtZuweisungNotif(…))`).
          //    L'identité existe ou non selon ce que le constructeur rend ;
          //    c'est décidable, mais en suivant le constructeur, pas ici.
          //  · VARIABLE — un identifiant quelconque. Non jugeable sans suivre
          //    la variable : on le NOMME, on ne le classe pas.
          const arg = p.node.arguments[0] || null;
          const params = (() => {
            const q = p.getFunctionParent();
            return q ? (q.node.params || []).map((x) => x && x.name).filter(Boolean) : [];
          })();
          const art = !arg ? "autre"
            : arg.type === "Identifier"
              ? (params.includes(arg.name) ? "relais" : "variable")
              : arg.type === "CallExpression" ? "derive" : "autre";
          variablen.push({
            datei: path.relative(basis, f).split(path.sep).join("/"),
            zeile: p.node.loc.start.line, porte: porteVon(p), art,
            ausdruck: code.slice(p.node.start, Math.min(p.node.end, p.node.start + 60))
              .replace(/\s+/g, " "),
          });
          return;
        }
        const porte = porteVon(p);
        for (const o of objs) {
          const { id, etalements } = identite(o, code);
          const typ = o.properties.find((pr) =>
            pr.type !== "SpreadElement" && pr.key && (pr.key.name || pr.key.value) === "typ");
          sites.push({
            datei: path.relative(basis, f).split(path.sep).join("/"),
            zeile: o.loc.start.line, porte, id, etalements,
            typ: typ && typ.value.type === "StringLiteral" ? typ.value.value : "?",
          });
        }
      },
    });
  }
  sites.variablen = variablen;                 // comptés, nommés, JAMAIS classés
  return sites;
}

export function ohneIdentitaet(sites) {
  const o = sites.filter((s) => !s.id);
  o.variablen = sites.variablen || [];
  return o;
}

/** Le rapprochement site ↔ table, par (fichier, porte). Un site non classé
 *  n'est pas supposé bénin : il se NOMME, et l'instrument sort 1. */
export function klassieren(ohne) {
  const tab = new Map(TABELLE.map((t) => [t.datei + "::" + t.porte, t]));
  const klassiert = []; const unbekannt = [];
  for (const s of ohne) {
    const t = tab.get(s.datei + "::" + s.porte);
    if (t) klassiert.push({ ...s, klasse: t.klasse, motif: t.motif, heilung: t.heilung || null });
    else unbekannt.push(s);
  }
  const zahl = { R: 0, N: 0, C: 0, M: 0, I: 0 };
  for (const k of klassiert) zahl[k.klasse]++;
  const portenR = new Set(klassiert.filter((k) => k.klasse === "R")
    .map((k) => k.datei + "::" + k.porte));
  const heilung = { id: 0, garde: 0, kabel: 0 };
  for (const k of klassiert) if (k.klasse === "R" && k.heilung) heilung[k.heilung]++;
  const portenHeilung = { id: new Set(), garde: new Set(), kabel: new Set() };
  for (const k of klassiert)
    if (k.klasse === "R" && k.heilung) portenHeilung[k.heilung].add(k.datei + "::" + k.porte);
  const ungenutzt = TABELLE.filter((t) =>
    !ohne.some((s) => s.datei === t.datei && s.porte === t.porte));
  return { klassiert, unbekannt, zahl, portenR, heilung, portenHeilung, ungenutzt };
}

// ------------------------------------------------------------
if (process.argv[1] && process.argv[1].endsWith("avis-ohne-id.mjs")) {
  const sites = messen();
  const ohne = ohneIdentitaet(sites);
  const r = klassieren(ohne);
  const mode = process.argv.includes("--liste") ? "liste"
    : process.argv.includes("--tableau") ? "tableau" : "kurz";
  if (process.argv.includes("--variables")) {
    for (const v of ohne.variablen || [])
      console.log(`  ~ ${v.art.padEnd(8)} ${v.datei}:${v.zeile} [${v.porte}] ${v.ausdruck}`);
  }
  console.log(`avis en littéral remis au dépôt ${sites.length}`
    + `, avec identité ${sites.length - ohne.length}, sans ${ohne.length}`);
  console.log(`  dont identité dérivée I ${r.zahl.I} → SANS IDENTITÉ, net `
    + `${ohne.length - r.zahl.I}`);
  console.log(`  rejouent R ${r.zahl.R} sur ${r.portenR.size} portes`
    + ` · gardés N ${r.zahl.N} · créateurs C ${r.zahl.C} · morts M ${r.zahl.M}`
    + ` · NON CLASSÉS ${r.unbekannt.length}`);
  const vars = ohne.variablen || [];
  const parArt = { relais: 0, derive: 0, variable: 0, autre: 0 };
  for (const v of vars) parArt[v.art]++;
  console.log(`  charge NON littérale ${vars.length} : relais (plomberie, pas un`
    + ` site) ${parArt.relais} · dérivée d'un constructeur ${parArt.derive}`
    + ` · variable NON JUGEABLE ici ${parArt.variable} · autre ${parArt.autre}`);
  console.log(`  → un total d'« avis sans id » est TOUJOURS incomplet :`
    + ` ce qui se cite, ce sont les PORTES rejouables, une à une.`);
  console.log(`  remède, par porte : id ${r.portenHeilung.id.size}`
    + ` · garde ⑦ ${r.portenHeilung.garde.size} · câblage ${r.portenHeilung.kabel.size}`);
  if (mode !== "kurz") {
    for (const k of r.klassiert.filter((x) => mode === "liste" || x.klasse === "R"))
      console.log(`  ${k.klasse}${k.heilung ? "/" + k.heilung : ""} `
        + `${k.datei}:${k.zeile} [${k.porte}] typ=${k.typ}`);
  }
  for (const u of r.unbekannt)
    console.log(`  ! NON CLASSÉ ${u.datei}:${u.zeile} [${u.porte}] typ=${u.typ}`);
  for (const u of r.ungenutzt)
    console.log(`  ? ligne de table sans site : ${u.datei} [${u.porte}]`);
  const ohneHeilung = r.klassiert.filter((k) => k.klasse === "R" && !k.heilung);
  for (const k of ohneHeilung)
    console.log(`  ! R SANS REMÈDE NOMMÉ ${k.datei}:${k.zeile} [${k.porte}]`);
  process.exit(r.unbekannt.length || ohneHeilung.length ? 1 : 0);
}
