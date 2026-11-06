// ============================================================
//  WORTLAUT 527 : UNE SEMAINE DU PLAN REMPLACÉE PAR SON ONGLET DU CLASSEUR,
//  SELON LES EXIGENCES DE L'APPLICATION.
//
//  Wilfrid, CEO, 09.10.2026 : « dsponieren ce plan dans le KW 42. adapte et
//  n oublie aucune info..,,le kw42 doit a 100% entprechen ce plan », puis
//  « corrige », puis « u dois le faire selon les aufforderung de l app ».
//
//  CE QUE FAIT L'APPLICATION, ET QUE CET OUTIL REFAIT À L'IDENTIQUE.
//  L'import de la Dispo à l'écran (`dispoSchreiben`, App.jsx) lit l'onglet
//  par `dispoLesen` dans la fenêtre de la semaine choisie (clause 223,
//  règle 31), pose une photo avant la première écriture, écrit la forme
//  `packWeek(unpackWeek(...))`, et trace « excel_importiert » au Verlauf.
//  Une seule différence, voulue par l'ordre : l'écran FUSIONNE
//  (`dispoZusammenfuehren` ne remplace pas un champ déjà rempli), et l'ordre
//  est que la semaine soit le classeur à 100 %. On REMPLACE donc, comme la
//  clause 433 l'a fait le 07.10 pour les KW 41 et 42.
//
//  CE QUE L'APPLICATION EXIGE EN PLUS, et qui fait « adapter » :
//    ① les noms déjà tranchés par Wilfrid (clause 432) ;
//    ② chaque nom rattaché à sa fiche par la règle de la maison (n°321, n°343,
//       n°345), parce que la porte du planning refuse un nom sans fiche et
//       que la paie retrouve l'homme par son nom ;
//    ③ le `sid` d'une Schicht identique gardé, parce que les documents
//       dérivés (clause 516) s'y rattachent.
//  Tout est décidé dans `src/lib/dispo/wocheErsetzenPlan.js` et imprimé.
//
//  LE PATRON DE SÛRETÉ est celui de `kw41-42-ersetzen.mjs` (clause 377) :
//    · DEUX TEMPS : sans `--anwenden`, rien n'est écrit, le plan s'imprime ;
//    · `--welt=prod|staging` OBLIGATOIRE, l'argv s'imprime avant tout ;
//    · SAUVEGARDE dans un fichier daté, écrite puis RELUE ;
//    · PHOTO `backup:woche-ersetzen:<ts>` dans la base, insérée puis relue ;
//    · COMPARE-AND-SWAP sur la version lue ; TRACE au Verlauf ;
//    · RETOUR : `--wiederherstellen=<ts> --anwenden`.
//  L'écriture en production est jouée par Wilfrid lui-même, comme pour 377
//  et 515.
//
//  USAGE
//    node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=12.10 --klassor="<xlsx>"
//    node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=12.10 --klassor="<xlsx>" --anwenden
//    node scripts/dispo/woche-ersetzen.mjs --welt=prod --wiederherstellen=<ts> [--anwenden]
//    … --lesen-aus=<fichier.json>   ESSAI À BLANC : toute lecture vient du fichier
//                       (app_state : { "<clé>": { value, version } } ; RPC :
//                       { "rpc:plan_woche_lesen:<tag>": <réponse> }). Aucune
//                       base n'est touchée ; --anwenden et --wiederherstellen
//                       sont REFUSÉS en dur.
//    node scripts/dispo/woche-ersetzen.mjs --schluessel-liste --tag=<JJ.MM-JJ.MM.AA> [--tage=…]
//                       imprime les clés app_state et les appels RPC que le plan
//                       lirait, sans rien lire.
//    … --tage=3,4,5,6   seuls ces jours (0 = lundi) viennent du classeur ; les
//                       autres restent ceux de la base, Schicht pour Schicht.
//
//  OKT-UMSCHLÜSSELN (06.11.2026). Remplacer la semaine change le RANG des
//  Kästen et des lignes ; les magasins qui désignent une Schicht par sa
//  position (state:ist, state:anwesen, state:psaq, state:conf2, state:warueck,
//  `tag|bi|d`…) suivaient alors la position, pas la personne : l'heure réelle
//  d'un homme passait à un autre (incident du 06.11). Le recalage est décidé
//  dans `src/lib/dispo/wocheUmschluesseln.js` et TOUJOURS joué : imprimé sans
//  `--anwenden` ; avec `--anwenden`, la photo couvre chaque clé recalée, chaque
//  écriture est un compare-and-swap, et le Verlauf le trace. Ce qui n'a pas
//  de correspondance unique n'est ni deviné ni supprimé : il est gardé sous
//  `backup:okt-umschluesseln:<tag>` et listé. Les magasins de VALEURS qui
//  visent la semaine par position ne sont pas recalés : l'écriture est
//  refusée tant que `--unbehandelt-gesehen` ne dit pas qu'on les a lus.
//
//  Codes de sortie : 0 plan imprimé ou écriture réussie ; 1 le monde a bougé
//  ou une écriture a échoué ; 2 arguments, accès ou classeur en cause, rien
//  n'est touché.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";   // QCM F8 (Inhaber 30.10.2026) : eine Produktions-Sicherung liegt AUSSERHALB des Depots
import * as XLSX from "xlsx";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { namenAnwenden, namenZuordnen, sidsUebernehmen, wocheZaehlen, schichtenVergleich, fichenPlanen, alleNamenAufloesen, materialAnwenden, istOffenBleiben } from "../../src/lib/dispo/wocheErsetzenPlan.js";
import { seitenUmschluesseln, umschluesselnZuSchreiben, umschluesselnZuLesen, tageLesen, wocheZurueckspielen, wertZurueckspielen } from "../../src/lib/dispo/wocheUmschluesseln.js";
import { mitarbeiterAlphabetisch } from "../../src/lib/stammdaten.js";
import { uid } from "../../src/lib/format.js";
import { planTabellenSchreiben } from "./plan-tabellen.mjs";   // R3.4 : le KV seul ne se voit plus (read_from = tables, plus de rapprochement à la lecture)

const APP_STATE = "public.app_state";
const PHOTO_PREFIX = "backup:woche-ersetzen:";
const WERKZEUG = "woche-ersetzen";
const REF_NAME = { prod: "production", staging: "staging" };

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
//  LA PORTE DE LA BASE. Une seule variable : la vraie (`sql`), ou le fichier
//  de l'essai à blanc (`dateiSql`), ou le bouchon d'un banc. `ARGV` est posé
//  par `main` pour que le banc joue l'outil sans toucher à process.argv.
let SQL = sql;
let ARGV = process.argv.slice(2);
const argOf = (nom) => { const a = ARGV.find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
const hatFlag = (nom) => ARGV.includes(`--${nom}`);

/** ESSAI À BLANC : une porte qui sert les lectures depuis un objet déjà lu
 *  du fichier, et REFUSE toute autre requête (écriture comprise). Les seules
 *  formes reconnues sont celles que l'outil émet : la lecture d'une clé
 *  d'app_state, et `plan_woche_lesen(<tag>)`. */
export function dateiSql(daten) {
  const d = daten && typeof daten === "object" ? daten : {};
  const literal = (x) => x.replace(/''/g, "'");
  return async (_welt, query) => {
    const q = String(query);
    const k = new RegExp(`^select value, version from ${APP_STATE.replace(".", "\\.")} where key = '((?:[^']|'')*)'$`).exec(q.trim());
    if (k) {
      const schluessel = literal(k[1]);
      //  Une clé absente du FICHIER n'est pas une clé absente de la base : on
      //  ne sait pas, donc on refuse (étape 5). Absente de la base = { "value": null }.
      if (!Object.prototype.hasOwnProperty.call(d, schluessel)) throw new Error(`clé absente du fichier --lesen-aus : ${schluessel} (ajoute-la, avec { "value": null } si elle n'existe pas en base)`);
      const e = d[schluessel];
      return e && typeof e === "object" && e.value != null ? [{ value: e.value, version: e.version }] : [];
    }
    const r = /select public\.plan_woche_lesen\('((?:[^']|'')*)'\) as r/.exec(q);
    if (r && !/\b(update|insert|delete)\b/i.test(q.replace(/'(?:[^']|'')*'/g, "''")) && !/plan_woche_schreiben/.test(q)) {
      const key = `rpc:plan_woche_lesen:${literal(r[1])}`;
      return key in d ? [{ r: d[key] }] : [];
    }
    throw new Error(`essai à blanc : requête refusée, le fichier ne sert que des lectures (${q.slice(0, 40)}…)`);
  };
}

/** Les clés que le plan à blanc LIT, dans l'ordre, pour une semaine. */
export function schluesselListe(tag) {
  return { appState: [...new Set(["plan:index", "app:stammdaten", `plan:week:${tag}`, ...umschluesselnZuLesen(tag)])],
    //  Le plan à blanc n'appelle aucune RPC : plan_woche_lesen n'est appelée
    //  que par l'écriture des tables (--anwenden), refusée avec --lesen-aus.
    rpc: [] };
}

async function lesen(welt, key) {
  const l = await SQL(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
  if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}
//  06.11.2026 (étape 5) — LE PLAN NE DEVINE PAS CE QU'IL N'A PAS LU. Une
//  lecture qui échoue, ou une valeur présente mais illisible, arrête l'outil
//  (code 2, rien n'est écrit) en nommant la clé : la prendre pour absente
//  ferait recaler une semaine sans les entrées qu'elle porte.
async function lesenStreng(welt, key) {
  let r;
  try { r = await lesen(welt, key); }
  catch (e) { console.error(`REFUS : lecture de ${key} impossible (${e && e.message ? e.message : e}). Rien n'est écrit.`); process.exit(2); }
  if (r && r.value != null && typeof r.value === "string" && r.value.trim() !== "null" && jsonOderNull(r.value) == null) {
    console.error(`REFUS : ${key} est illisible (ni JSON ni objet). Rien n'est écrit.`); process.exit(2);
  }
  return r;
}
//  L'ÉCRITURE DE L'OUTIL, exportée pour que le banc PGlite (okt-tabellen)
//  écrive avec EXACTEMENT le même SQL : un compare-and-swap sur app_state.
//  C'est le « heutiger Weg » de l'app (ZEILE_BLOB, lib/schreibZeile.js) :
//  les déclencheurs de la base (trg_95 copies kvs:, trg_96 forme, trg_97
//  lignes kv_zeilen) le suivent comme ils suivent l'app.
export async function appStateCas(sqlFn, welt, key, value, version) {
  const l = await sqlFn(welt, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien n'est écrasé.`);
}
export async function appStateAnlegen(sqlFn, welt, key, value) {
  const l = await sqlFn(welt, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
}
async function schreiben(welt, key, value, version) { return appStateCas(SQL, welt, key, value, version); }
async function anlegen(welt, key, value) {
  return appStateAnlegen(SQL, welt, key, value);
}

async function wiederherstellen(welt, weltKurz, ts) {
  const key = `${PHOTO_PREFIX}${ts}`;
  const photo = await lesen(welt, key);
  if (!photo) { console.error(`REFUS : la photo ${key} n'est pas dans le monde « ${weltKurz} ».`); process.exit(2); }
  const p = jsonOderNull(photo.value);
  if (!p || !p.schluessel) { console.error(`REFUS : ${key} ne porte pas de table \`schluessel\`.`); process.exit(2); }
  if (!hatFlag("anwenden")) {
    console.log(`PLAN DE RETOUR depuis ${key} (rien n'est écrit, ajouter --anwenden) :`);
    for (const [k, v] of Object.entries(p.schluessel)) console.log(v && v.neuAngelegt ? `  · ${k} créée par l'écriture : gardée` : `  · ${k} reviendrait au contenu de la version ${v.version}${v.nurWoche ? ` pour la semaine ${v.nurWoche} seulement` : ""}`);
    process.exit(0);
  }
  for (const [k, v] of Object.entries(p.schluessel)) {
    //  Une clé que l'écriture a CRÉÉE (la sauvegarde « beiseite ») n'a pas
    //  d'avant : elle reste, c'est une sauvegarde, et on le dit.
    if (v && v.neuAngelegt) { console.log(`  · ${k} créée par l'écriture : gardée telle quelle (sauvegarde)`); continue; }
    const jetzt = await lesen(welt, k);
    if (!jetzt) { console.error(`REFUS : ${k} n'existe plus.`); process.exit(1); }
    let wert = typeof v.value === "string" ? v.value : JSON.stringify(v.value);
    //  OKT-UMSCHLÜSSELN : un magasin recalé porte TOUTES les semaines ; le
    //  retour n'y remet que la semaine de la photo, et garde ce que l'app a
    //  écrit depuis pour les autres.
    if (Array.isArray(v.ersetzungen)) wert = JSON.stringify(wertZurueckspielen(jsonOderNull(jetzt.value), v.ersetzungen));
    else if (v.nurWoche) wert = JSON.stringify(wocheZurueckspielen({ tag: v.nurWoche, key: k, jetzt: jsonOderNull(jetzt.value), photo: jsonOderNull(wert), wi: Number.isInteger(v.wi) ? v.wi : -1 }));
    await schreiben(welt, k, wert, jetzt.version);
    console.log(`  · ${k} remis`);
    if (k.startsWith("plan:week:")) await tabellenNachziehen(welt, k.slice(10), jsonOderNull(wert));
  }
  console.log(`Retour fait depuis ${key}.`);
  process.exit(0);
}

export async function main(argv = process.argv.slice(2), { sqlTuer = null } = {}) {
  ARGV = argv;
  console.log(`argv : ${ARGV.join(" ")}`);
  if (hatFlag("schluessel-liste")) {
    const tag = argOf("tag");
    if (!/^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/.test(tag)) { console.error("REFUS : --schluessel-liste demande --tag=JJ.MM-JJ.MM.AA (l'étiquette telle que plan:index la porte)."); process.exit(2); }
    if (argOf("tage")) { try { tageLesen(argOf("tage")); } catch (e) { console.error(`REFUS : --tage : ${e.message}`); process.exit(2); } }
    const l = schluesselListe(tag);
    console.log(`CLÉS app_state LUES par le plan à blanc de ${tag}${argOf("tage") ? ` (--tage=${argOf("tage")} : la liste ne change pas)` : ""} (${l.appState.length}) :`);
    for (const k of l.appState) console.log(k);
    console.log(`APPELS RPC (${l.rpc.length}) : aucun en plan à blanc ; plan_woche_lesen n'est appelée que par --anwenden.`);
    console.log(`GABARIT : ${JSON.stringify(Object.fromEntries(l.appState.map((k) => [k, { value: null, version: null }])))}`);
    process.exit(0);
  }
  const lesenAus = argOf("lesen-aus");
  //  L'ESSAI À BLANC NE PEUT PAS ÉCRIRE : refusé avant toute lecture.
  if (lesenAus && (hatFlag("anwenden") || argOf("wiederherstellen"))) { console.error("REFUS : --lesen-aus est un essai à blanc ; --anwenden et --wiederherstellen y sont interdits. Rien n'est lu ni écrit."); process.exit(2); }
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) { console.error("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut."); process.exit(2); }
  const welt = REF_NAME[weltKurz];
  if (lesenAus) {
    let daten;
    try { daten = JSON.parse(readFileSync(lesenAus, "utf8")); }
    catch (e) { console.error(`REFUS : --lesen-aus ne se lit pas : ${lesenAus}\n  ${e && e.message ? e.message : e}`); process.exit(2); }
    SQL = dateiSql(daten);
    console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);
  } else if (sqlTuer) SQL = sqlTuer;
  else { SQL = sql; if (!refs[welt]) { console.error(`REFUS : aucune référence pour « ${welt} » dans le .env du dépôt.`); process.exit(2); } }

  const zurueck = argOf("wiederherstellen");
  if (zurueck) return wiederherstellen(welt, weltKurz, zurueck);

  const montag = argOf("montag");
  if (!/^\d{2}\.\d{2}$/.test(montag)) { console.error("REFUS : --montag=JJ.MM (le lundi de la semaine, par ex. 12.10)."); process.exit(2); }
  let tage;
  try { tage = argOf("tage") ? [...tageLesen(argOf("tage"))].sort() : [0, 1, 2, 3, 4, 5, 6]; }
  catch (e) { console.error(`REFUS : --tage=<liste de 0..6, lundi = 0> : ${e.message}`); process.exit(2); }
  const klassor = argOf("klassor");
  if (!klassor) { console.error("REFUS : --klassor=<chemin du classeur> est obligatoire."); process.exit(2); }

  //  ① LE CLASSEUR, lu avant de toucher au monde. Son heure s'imprime : le
  //     07.10, un classeur lu pendant que Wilfrid l'enregistrait a donné un
  //     plan de 7 Kästen et une écriture de 11.
  let wb, mtime;
  try { mtime = statSync(klassor).mtime; wb = XLSX.read(readFileSync(klassor), { type: "buffer" }); }
  catch (e) { console.error(`REFUS : le classeur ne se lit pas : ${klassor}\n  ${e && e.message ? e.message : e}`); process.exit(2); }

  //  ② L'ÉTIQUETTE se LIT dans l'index, elle ne se calcule pas.
  const index = await lesenStreng(welt, "plan:index");
  const idx = jsonOderNull(index && index.value);
  const tags = Array.isArray(idx) ? idx : (idx && Array.isArray(idx.tags) ? idx.tags : []);
  const treffer = tags.map(String).filter((x) => x.startsWith(`${montag}-`));
  if (treffer.length !== 1) { console.error(`REFUS : ${treffer.length} étiquette(s) commencent par « ${montag}- » dans plan:index (${treffer.join(", ") || "aucune"}).`); process.exit(2); }
  const tag = treffer[0];
  const m = /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})$/.exec(tag);
  if (!m) { console.error(`REFUS : l'étiquette « ${tag} » n'a pas la forme JJ.MM-JJ.MM.AA.`); process.exit(2); }
  const montagIso = `20${m[3]}-${m[2]}-${m[1]}`;
  const sonntag = new Date(Date.UTC(+`20${m[3]}`, +m[2] - 1, +m[1] + 6)).toISOString().slice(0, 10);

  const lese = dispoLesen(wb, { von: montagIso, bis: sonntag });
  const wochen = (lese.wochen || []).filter((w) => w.montag === montagIso);
  if (wochen.length !== 1) { console.error(`REFUS : le classeur rend ${wochen.length} onglet(s) pour le lundi ${montagIso}. Rien n'est touché.`); process.exit(2); }
  const ausKlassor = wochen[0];

  //  ③ LES FICHES, lues dans le même monde : la règle des noms est la sienne.
  const sdRoh = await lesenStreng(welt, "app:stammdaten");
  const sd = jsonOderNull(sdRoh && sdRoh.value);
  const mitarbeiter = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : null;
  if (!mitarbeiter) { console.error("REFUS : app:stammdaten ne porte pas de liste `mitarbeiter`. Sans fiches, aucun nom ne peut être rattaché, et rien n'est touché."); process.exit(2); }

  //  ④ LA SEMAINE EN BASE, et sa sauvegarde dans un fichier, relue.
  const key = `plan:week:${tag}`;
  const jetzt = await lesenStreng(welt, key);
  if (!jetzt) { console.error(`REFUS : ${key} est absente de la base alors que l'index la nomme.`); process.exit(1); }
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const sicherung = sicherungZiel(`WORTLAUT-527-SAUVEGARDE-${weltKurz}-${ts}.json`);   // QCM F8 : hors du dépôt
  mkdirSync(dirname(sicherung), { recursive: true });
  writeFileSync(sicherung, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, key, version: jetzt.version, value: jetzt.value }), "utf8");
  const relu = JSON.parse(readFileSync(sicherung, "utf8"));
  if (relu.version !== jetzt.version || JSON.stringify(relu.value) !== JSON.stringify(jetzt.value)) { console.error("REFUS : la sauvegarde ne se relit pas à l'identique. Rien n'est touché."); process.exit(1); }

  //  ⑤ LE PLAN : le classeur, puis les trois exigences de l'application.
  const alt = unpackWeek(jsonOderNull(jetzt.value) || {});
  const neu = unpackWeek(packWeek(ausKlassor.week));
  const entschieden = namenAnwenden(neu);
  //  06.11.2026 (okt-entscheidungen) : le matériel décidé prend le nom et
  //  l'identifiant du Lager ; le texte qui n'a pas de champ est gardé et dit.
  const material = materialAnwenden(neu);
  //  La fiche décidée (clause 528) naît AVANT le rattachement, pour que la
  //  case qui la nomme reçoive son identifiant par la règle commune.
  const neueFiches = fichenPlanen(mitarbeiter, uid);
  //  09.10.2026, classeur (8) : « prendre tous les noms ». Les noms qui
  //  restaient sans fiche sont reliés (une seule fiche proche) ou reçoivent
  //  leur fiche, AVANT l'écriture de la semaine. Voir alleNamenAufloesen.
  const aufgeloest = alleNamenAufloesen(neu, [...mitarbeiter, ...neueFiches], uid);
  neueFiches.push(...aufgeloest.neueFiches);
  const namen = namenZuordnen(neu, [...mitarbeiter, ...neueFiches]);
  const sids = sidsUebernehmen(alt, neu);
  //  OKT-UMSCHLÜSSELN : la semaine finale (jours partiels) et le recalage des
  //  clés positionnelles, lus dans le MÊME monde, avec leur version.
  const lesWerte = {}, lesVersion = {};
  const einlesen = async (k) => {
    const r = await lesenStreng(welt, k);
    //  Lue et absente : la clé est dans `lesWerte` avec null (le plan sait qu'elle a été lue).
    lesWerte[k] = r ? jsonOderNull(r.value) : null;
    if (r) lesVersion[k] = { value: r.value, version: r.version };
  };
  for (const k of umschluesselnZuLesen(tag)) await einlesen(k);
  let recal = seitenUmschluesseln({ tag, alt, neu, werte: lesWerte, tage });
  //  Les fils de chat : leurs magasins ne se connaissent qu'après state:chatindex.
  //  Seconde passe, puis refus s'il en manque encore.
  if (recal.chatZuLesen && recal.chatZuLesen.length) {
    for (const k of recal.chatZuLesen) await einlesen(k);
    recal = seitenUmschluesseln({ tag, alt, neu, werte: lesWerte, tage });
    if (recal.chatZuLesen.length) { console.error(`REFUS : magasins de fils de chat non lus : ${recal.chatZuLesen.join(", ")}. Rien n'est écrit.`); process.exit(2); }
  }
  const gelesenKeys = Object.keys(lesWerte);
  const kompakt = packWeek(unpackWeek(packWeek(recal.woche)));
  const vorher = wocheZaehlen(alt, true), nachher = wocheZaehlen(kompakt);
  const vergleich = schichtenVergleich(alt, unpackWeek(kompakt));

  console.log(`\nMONDE « ${weltKurz} » : ${key} (version ${jetzt.version}) remplacée par l'onglet « ${ausKlassor.blatt} »`);
  console.log(`  classeur : ${klassor}, enregistré le ${mtime.toISOString()}`);
  console.log(`  lecture  : ${JSON.stringify(ausKlassor.statistik)}`);
  console.log(`  avant    : ${vorher.kaesten} Kästen, ${vorher.schichten} Schichten, ${vorher.personen} affectations, ${vorher.material} matériels, ${vorher.zellenMitId} cases avec identifiant`);
  console.log(`  après    : ${nachher.kaesten} Kästen, ${nachher.schichten} Schichten, ${nachher.personen} affectations, ${nachher.material} matériels, ${nachher.zellenMitId} cases avec identifiant`);
  console.log(`  Baustellen après : ${nachher.baustellen.join(" · ")}`);
  console.log(`\n  NOMS TRANCHÉS par Wilfrid (${entschieden.length} cases) :`);
  for (const n of entschieden) console.log(`    · Kasten ${n.bi}, jour ${n.d}, ${n.feld} : « ${n.von} » → « ${n.nach} »`);
  const nachArt = (a) => namen.filter((n) => n.art === a);
  console.log(`\n  NOMS RATTACHÉS À LEUR FICHE (${fiches(namen, "gleich")} égaux, ${fiches(namen, "umgestellt")} réordonnés, ${fiches(namen, "schon-entschieden")} déjà tranchés) :`);
  for (const n of [...nachArt("gleich"), ...nachArt("umgestellt"), ...nachArt("schon-entschieden")])
    console.log(`    · ${n.art.padEnd(17)} « ${n.roh} » → « ${n.nach} » (${n.maId}) × ${n.zellen}`);
  const offen = [...nachArt("unbekannt"), ...nachArt("mehrdeutig")];
  console.log(`\n  NOMS SANS FICHE, écrits tels que le classeur les porte, à trancher par Wilfrid (${offen.length}) :`);
  for (const n of offen) console.log(`    ! ${n.art.padEnd(10)} « ${n.roh} » × ${n.zellen}${n.kandidaten.length ? `   fiches proches : ${n.kandidaten.join(" ; ")}` : "   aucune fiche proche"}`);
  console.log(`\n  NOMS INCOMPLETS RELIÉS À LEUR SEULE FICHE PROCHE (${aufgeloest.verknuepft.length}) :`);
  for (const v of aufgeloest.verknuepft) console.log(`    · « ${v.roh} » → « ${v.nach} » (${v.maId}) × ${v.zellen}`);
  console.log(`\n  NOMS SANS FICHE PAR DÉCISION (06.11), cases laissées telles que le classeur les écrit (${aufgeloest.ohneFiche.length}) :`);
  for (const o of aufgeloest.ohneFiche) console.log(`    ! « ${o.roh} » × ${o.zellen}`);
  const offenDecide = offen.filter((n) => istOffenBleiben(n.roh));
  console.log(`\n  NOMS LAISSÉS OUVERTS PAR DÉCISION (06.11), sans fiche (${offenDecide.length}) :`);
  for (const n of offenDecide) console.log(`    ! « ${n.roh} » × ${n.zellen}`);
  console.log(`\n  MATÉRIEL RATTACHÉ AU LAGER (06.11) (${material.treffer.length}) :`);
  for (const m2 of material.treffer) console.log(`    · Kasten ${m2.bi} : « ${m2.von} » → « ${m2.nach} » (${m2.artikelId})`);
  console.log(`  TEXTE DU CLASSEUR GARDÉ, l'entrée matériel n'a pas de champ libre (${material.textGehalten.length}) :`);
  for (const g of material.textGehalten) console.log(`    ! Kasten ${g.bi} : « ${g.name} » garde « ${g.rest} » dans son nom (${g.artikelId})`);
  console.log(`\n  TEXTES QUI NE SONT PAS DES NOMS, aucune fiche créée pour eux (${aufgeloest.keineNamen.length}) :`);
  for (const k of aufgeloest.keineNamen)
    console.log(`    ! « ${k.roh} » × ${k.zellen}${k.maId ? `   PORTE DÉJÀ LA FICHE ${k.maId} — à retirer par la main qui pose` : ""}`);
  console.log(`\n  FICHES MITARBEITER À CRÉER (${neueFiches.length}) :`);
  for (const f of neueFiches) console.log(`    + « ${f.name} » (id ${f.id} ; start, tel et email vides ; aucun accès de connexion)`);
  console.log(`\n  sid gardés : ${sids.behalten.length} ; ambigus (sid neuf) : ${sids.mehrdeutig.length}`);
  for (const x of sids.mehrdeutig) console.log(`    · ${x.schluessel} (${x.alt} avant, ${x.neu} après)`);
  console.log(`  Schichten qui DISPARAISSENT (${vergleich.weg.length}) :`);
  for (const k of vergleich.weg) console.log(`    − ${k}`);
  console.log(`  Schichten qui ARRIVENT (${vergleich.neu.length}) :`);
  for (const k of vergleich.neu) console.log(`    + ${k}`);
  for (const a of ausKlassor.absenzen || []) console.log(`  ABSENCE lue (l'aperçu de l'écran la montre, il ne l'écrit pas dans le plan) : ${a.roh}`);
  console.log(`\n  JOURS REMPLACÉS : ${tage.map((d) => ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"][d]).join(", ")}${tage.length < 7 ? " (les autres restent ceux de la base)" : ""}`);
  console.log(`\n  RECALAGE DES CLÉS POSITIONNELLES (okt-umschluesseln) :`);
  for (const f of recal.familien) {
    console.log(`    ${f.key} : ${f.verschoben.length} déplacée(s), ${f.unveraendert} inchangée(s), ${f.beiseite.length} mise(s) de côté`);
    for (const v of f.verschoben) console.log(`      → ${v.von}  ⇒  ${v.nach}${v.repli ? `   [${v.repli}]` : ""}`);
    for (const b of f.beiseite) console.log(`      ! ${b.von} : ${b.grund}`);
  }
  if (recal.beiseiteNeu) console.log(`    mises de côté gardées sous ${recal.beiseiteKey} (${recal.beiseiteNeu.eintraege.length} entrée(s))`);
  //  06.11 (étape 4) : chaque entrée non recalée, avec sa clé et la référence
  //  positionnelle qu'elle porte, pour une revue à la main.
  //  06.11 (étape 5) : la revue se partage. JUSTIFIÉE : la référence ne
  //  désigne plus rien dans la semaine finale (elle ne peut viser personne
  //  d'autre). À REVOIR : tout le reste (forme inconnue).
  const revueOffen = recal.unbehandelt.flatMap((u) => u.eintraege.filter((e) => !e.justifiee).map((e) => ({ key: u.key, ...e })));
  const revueJustifiee = recal.unbehandelt.flatMap((u) => u.eintraege.filter((e) => e.justifiee).map((e) => ({ key: u.key, ...e })));
  console.log(`    À REVOIR À LA MAIN : ${revueOffen.length}`);
  for (const e of revueOffen) console.log(`      ? ${e.key} ${e.pfad} = ${e.ref} — ${e.grund}`);
  console.log(`    LAISSÉES, JUSTIFIÉES (ne désignent plus rien) : ${revueJustifiee.length}`);
  for (const e of revueJustifiee) console.log(`      = ${e.key} ${e.pfad} = ${e.ref} — ${e.grund}`);
  const replis = recal.familien.reduce((n, f) => n + f.verschoben.filter((v) => v.repli).length, 0);
  console.log(`    recalées par repli : ${replis}`);
  if (recal.materialVerworfen) console.log(`    ⚠ ${recal.materialVerworfen} matériel(s) du classeur hors des jours remplacés : NON repris`);
  const zuSchreiben = umschluesselnZuSchreiben(recal);
  //  Comment le retour remettra chaque clé : la sauvegarde et les magasins de
  //  fil entiers ; une famille de valeurs par ses seules chaînes recalées ;
  //  les autres magasins pour la seule semaine.
  const ersetzungenVon = new Map(recal.familien.filter((f) => f.ersetzungen && f.ersetzungen.length).map((f) => [f.key, f.ersetzungen]));
  const photoArt = (z) => (z.beiseite || z.key.startsWith("chat:konv:") ? {}
    : ersetzungenVon.has(z.key) ? { ersetzungen: ersetzungenVon.get(z.key) }
    : { nurWoche: tag, wi: tags.map(String).indexOf(tag) });
  console.log(`  sauvegarde fichier : ${sicherung}`);

  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); process.exit(0); }
  if (revueOffen.length && !hatFlag("unbehandelt-gesehen")) { console.error("REFUS : des valeurs visent la semaine par position et ne sont pas recalées (⚠ ci-dessus). Les lire, puis ajouter --unbehandelt-gesehen. Rien n'est écrit."); process.exit(2); }

  //  ⑥ LA PHOTO dans la base, relue, puis le compare-and-swap.
  const nochmal = await lesen(welt, key);
  if (!nochmal || Number(nochmal.version) !== Number(jetzt.version)) { console.error(`REFUS : ${key} a bougé pendant le plan (version ${jetzt.version} → ${nochmal && nochmal.version}). Rien n'est écrit.`); process.exit(1); }
  if (neueFiches.length) {
    const sdNochmal = await lesen(welt, "app:stammdaten");
    if (!sdNochmal || Number(sdNochmal.version) !== Number(sdRoh.version)) { console.error(`REFUS : app:stammdaten a bougé pendant le plan (version ${sdRoh.version} → ${sdNochmal && sdNochmal.version}). Rien n'est écrit.`); process.exit(1); }
  }
  //  Toutes les clés LUES, pas seulement celles qui s'écrivent : une entrée
  //  posée entre le plan et l'écriture dans un magasin que le plan laissait
  //  tel quel resterait sinon sur une position qui a changé de personne.
  for (const z of gelesenKeys.map((key2) => ({ key: key2 }))) {
    const n = await lesen(welt, z.key); const v = lesVersion[z.key];
    if ((n ? n.version : null) !== (v ? v.version : null)) { console.error(`REFUS : ${z.key} a bougé pendant le plan (version ${v ? v.version : "absente"} → ${n ? n.version : "absente"}). Rien n'est écrit.`); process.exit(1); }
  }
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  await anlegen(welt, photoKey, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, werkzeug: WERKZEUG,
    grund: "Wortlaut 527 : la semaine remplacée par l'onglet du classeur de la Dispo", tags: [tag],
    schluessel: { [key]: { value: jetzt.value, version: jetzt.version },
      ...(neueFiches.length ? { "app:stammdaten": { value: sdRoh.value, version: sdRoh.version } } : {}),
      //  OKT-UMSCHLÜSSELN : chaque clé recalée est dans la photo ; la clé de
      //  sauvegarde qui n'existait pas encore y est notée comme créée.
      ...Object.fromEntries(zuSchreiben.map((z) => [z.key, !lesVersion[z.key] ? { neuAngelegt: true }
        : { value: lesVersion[z.key].value, version: lesVersion[z.key].version, ...photoArt(z) }])) } }));
  const rp = jsonOderNull((await lesen(welt, photoKey) || {}).value);
  if (!rp || !rp.schluessel || !rp.schluessel[key] || (neueFiches.length && !rp.schluessel["app:stammdaten"]) || zuSchreiben.some((z) => !rp.schluessel[z.key])) { console.error(`REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`); process.exit(1); }
  console.log(`\nPhoto ${photoKey} écrite ET relue.`);
  //  La fiche d'abord : une case qui nommerait une fiche absente serait le
  //  « Kein Mitarbeiter » que ce geste doit éviter. Seule la liste change,
  //  le reste du blob part tel qu'il a été lu.
  if (neueFiches.length) {
    try {
      await schreiben(welt, "app:stammdaten", JSON.stringify({ ...sd, mitarbeiter: mitarbeiterAlphabetisch([...mitarbeiter, ...neueFiches]) }), sdRoh.version);
      console.log(`  · app:stammdaten : ${neueFiches.map((f) => `« ${f.name} » (${f.id})`).join(", ")} créée(s)`);
    } catch (e) { console.error(`ÉCHEC sur app:stammdaten, rien d'autre n'est écrit : ${e && e.message ? e.message : e}`); process.exit(1); }
  }
  try { await schreiben(welt, key, JSON.stringify(kompakt), jetzt.version); console.log(`  · ${key} remplacée`); }
  catch (e) { console.error(`ÉCHEC : ${e && e.message ? e.message : e}`); process.exit(1); }
  await tabellenNachziehen(welt, tag, kompakt);
  //  OKT-UMSCHLÜSSELN : la sauvegarde « beiseite » d'abord (rien ne quitte sa
  //  clé avant d'être gardé ailleurs), puis chaque magasin, en compare-and-swap.
  const recalGeschrieben = [];
  for (const z of [...zuSchreiben].sort((a, b) => Number(!!b.beiseite) - Number(!!a.beiseite))) {
    try {
      if (lesVersion[z.key]) await schreiben(welt, z.key, JSON.stringify(z.neu), lesVersion[z.key].version);
      else await anlegen(welt, z.key, JSON.stringify(z.neu));
      recalGeschrieben.push(z.key); console.log(`  · ${z.key} recalée`);
    } catch (e) {
      console.error(`ÉCHEC sur ${z.key} : ${e && e.message ? e.message : e}\n  La semaine EST écrite ; recalées : ${recalGeschrieben.join(", ") || "aucune"}.\n  Retour : node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`);
      process.exit(1);
    }
  }

  try {
    const log = await lesen(welt, EVENTLOG_KEY);
    if (!log) console.log(`ATTENTION : ${EVENTLOG_KEY} absente, la trace n'est pas posée.`);
    else {
      const eintrag = verlaufEintrag({ aktion: "plan_woche_ersetzt", ref: { tags: [tag], datei: klassor.split(/[\\/]/).pop() },
        details: `${tag} remplacée par l'onglet ${ausKlassor.blatt} : ${vorher.kaesten} → ${nachher.kaesten} Kästen, ${vorher.schichten} → ${nachher.schichten} Schichten ; photo ${photoKey}`,
        grund: "Wortlaut 527, ordre de Wilfrid du 09.10.2026", vorher: `${tag}:${vorher.kaesten}`, nachher: `${tag}:${nachher.kaesten}` });
      let log2 = Array.isArray(jsonOderNull(log.value)) ? jsonOderNull(log.value) : [];
      //  La forme de l'écran pour une fiche créée (`neuerMitarbeiterMitSpur`).
      for (const f of neueFiches) log2 = eventlogAnhaengen(log2, { ...verlaufEintrag({ aktion: "mitarbeiter_angelegt", ref: f.id,
        vorher: null, nachher: f.name, details: { id: f.id }, grund: "Wortlaut 528, ordre de Wilfrid du 09.10.2026" }), domaene: "stammdaten" }).neu;
      log2 = eventlogAnhaengen(log2, eintrag).neu;
      if (recalGeschrieben.length) log2 = eventlogAnhaengen(log2, verlaufEintrag({ aktion: "plan_positionen_umgeschluesselt", ref: { tags: [tag], schluessel: recalGeschrieben },
        details: recal.familien.filter((f) => f.neu !== undefined).map((f) => `${f.key} : ${f.verschoben.length} déplacée(s), ${f.beiseite.length} de côté`).join(" ; ") + ` ; photo ${photoKey}`,
        grund: "okt-umschluesseln : les clés positionnelles suivent la personne, pas le rang", vorher: null, nachher: recal.beiseiteNeu ? recal.beiseiteKey : null })).neu;
      await schreiben(welt, EVENTLOG_KEY, JSON.stringify(log2), log.version);
      console.log("  · trace posée au Verlauf");
    }
  } catch (e) { console.log(`ATTENTION : la trace a échoué (${e && e.message ? e.message : e}). La semaine EST écrite.`); }

  const nachLesen = await lesen(welt, key);
  const kontrolle = wocheZaehlen(jsonOderNull(nachLesen && nachLesen.value));
  console.log(`  relu en base : version ${nachLesen && nachLesen.version}, ${kontrolle.kaesten} Kästen, ${kontrolle.schichten} Schichten, ${kontrolle.personen} affectations, ${kontrolle.material} matériels, ${kontrolle.zellenMitId} cases avec identifiant`);
  const rapport = sicherungZiel(`WORTLAUT-527-ERSETZT-${weltKurz}-${ts}.json`);   // QCM F8 : hors du dépôt
  writeFileSync(rapport, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, key, photo: photoKey, vonVersion: jetzt.version,
    vorher, nachher, kontrolle, entschieden, material, ohneFiche: aufgeloest.ohneFiche, namen, neueFiches, keineNamen: aufgeloest.keineNamen, sids, vergleich, absenzen: ausKlassor.absenzen || [],
    tage, umschluesseln: { familien: recal.familien.map(({ neu: _n, ...f }) => ({ ...f, beiseite: f.beiseite.map(({ wert: _w, ...b }) => b) })), beiseiteKey: recal.beiseiteNeu ? recal.beiseiteKey : null, unbehandelt: recal.unbehandelt, geschrieben: recalGeschrieben },
    rueckweg: `node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden` }, null, 2), "utf8");
  console.log(`\nFait. Rapport : ${rapport}`);
  console.log(`Retour possible : node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`);
  process.exit(0);
}

/** R3.4 — la même semaine dans les tables, par la transaction de l'app (plan-tabellen.mjs).
 *  Un échec ne défait pas le KV : il est DIT, avec la commande qui le rattrape. */
async function tabellenNachziehen(welt, tag, gepackt) {
  try {
    const r = await planTabellenSchreiben(SQL, welt, tag, gepackt);
    if (r.ok) console.log(`  · plan_wochen/plan_bloecke ${tag} : écrites (plan_woche_schreiben)`);
    else console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${r.code}). Le KV l'est. Divergence lisible : node scripts/r34/plan-divergenz.mjs --welt=…`);
  } catch (e) { console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${e && e.message ? e.message : e}). Le KV l'est.`); }
}

function fiches(namen, art) { return namen.filter((n) => n.art === art).length; }

//  Lancé comme outil : `main` part seul. Importé par un banc : rien ne part.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
