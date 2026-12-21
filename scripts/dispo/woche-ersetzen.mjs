// ============================================================
//  WORTLAUT 527 : UNE SEMAINE DU PLAN REMPLACÉE PAR SON ONGLET DU CLASSEUR,
//  SELON LES EXIGENCES DE L'APPLICATION.
//
//  Proprietaire, CEO, 09.10.2026 : « dsponieren ce plan dans le KW 42. adapte et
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
//    ① les noms déjà tranchés par Proprietaire (clause 432) ;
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
//  L'écriture en production est jouée par Proprietaire lui-même, comme pour 377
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
//  ÉTAPE 6 (06.11.2026).
//    · --anwenden (semaine ET retour) est VERROUILLÉ dans le code
//      (ANWENDEN_FREIGEGEBEN = false) jusqu'au signal du coordinateur.
//    · Avant d'écrire : une clé lue absente ou vide (state:lnklaerung = [],
//      backup:* absente…) exige la PREUVE que le rôle voit toute app_state
//      (droit de lecture + RLS contournée ou absente) ; sinon refus en dur.
//    · --pruefen=<ts> --klassor=<le même classeur>, LECTURE SEULE, après
//      --anwenden : rejoue le plan sur l'état d'avant (photo + clés non
//      écrites), compare case par case au KV, à plan_woche_lesen et à
//      kv_tabellen_lesen, cherche chaque mise de côté dans
//      backup:okt-umschluesseln:<tag>, vérifie les versions (écrites : +1 ;
//      lues hors du plan : inchangées). 0 = 0 écart, 1 = écarts listés.
//
//  Codes de sortie : 0 plan imprimé ou écriture réussie ; 1 le monde a bougé
//  ou une écriture a échoué ; 2 arguments, accès ou classeur en cause, rien
//  n'est touché.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";
import { secoursSchreiben, sicherungsOrdnerFehlt } from "../lib/verlaufSecours.mjs";   // relecture R6 tour 3 (m-5)   // QCM F8 (Inhaber 30.10.2026) : eine Produktions-Sicherung liegt AUSSERHALB des Depots
import * as XLSX from "xlsx";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { verlaufAnhaengen, verlaufPorte, verlaufProbe, akteurPruefen, Ende as RahmenEnde } from "../reparatur/_rahmen.mjs";
import { namenAnwenden, namenZuordnen, sidsUebernehmen, wocheZaehlen, schichtenVergleich, fichenPlanen, alleNamenAufloesen, materialAnwenden, inNamenListe, namenTabellenAusZeilen, IMPORT_KONFIG_SQL, IMPORT_NAMEN_KEY } from "../../src/lib/dispo/wocheErsetzenPlan.js";
import { seitenUmschluesseln, umschluesselnZuSchreiben, umschluesselnZuLesen, tageLesen, wocheZurueckspielen, wertZurueckspielen, schreibReihenfolge } from "../../src/lib/dispo/wocheUmschluesseln.js";
import { mitarbeiterAlphabetisch } from "../../src/lib/stammdaten.js";
import { uid } from "../../src/lib/format.js";
import { planTabellenSchreiben, planTabellenSaetze } from "./plan-tabellen.mjs";
import { ohneStand } from "../../src/lib/planStand.js";
import { SID_NEU_PRAEFIX } from "../../src/lib/schichtId.js";   // R3.4 : le KV seul ne se voit plus (read_from = tables, plus de rapprochement à la lecture)

const APP_STATE = "public.app_state";
const PHOTO_PREFIX = "backup:woche-ersetzen:";
const WERKZEUG = "woche-ersetzen";
//  06.11.2026 (étape 6) — L'ÉCRITURE EST VERROUILLÉE DANS LE CODE jusqu'au
//  signal du coordinateur : --anwenden (semaine ou retour) est refusé avant
//  toute requête. Le seul déverrouillage est ce booléen, changé par un commit.
//  (Le banc passe `freigabe` à main ; aucun argument de la ligne de commande
//  ne le peut.)
export const ANWENDEN_FREIGEGEBEN = false;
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
    const q = String(query); if (q === IMPORT_KONFIG_SQL) return Array.isArray(d.app_config) ? d.app_config : [];   // NOMS-A : la carte app_config du fichier, sinon aucune ligne = AUS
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
    rpc: [], appConfig: [IMPORT_NAMEN_KEY] };   // NOMS-A : la seule lecture d'app_config (IMPORT_KONFIG_SQL) ; l'interrupteur est DANS cette ligne (an:true)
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

// ------------------------------------------------------------
//  06.11.2026 (échec partiel au staging) — L'ESSAI À BLANC CÔTÉ SERVEUR.
//  Avant la photo et avant la première écriture, TOUTES les écritures du KV,
//  dans l'ordre réel, sont jouées dans UN bloc qui se termine par une
//  exception : la base les juge (déclencheurs, contraintes, compare-and-swap)
//  puis annule tout. Seule l'exception OKT_PROBE_OK dit « accepté » ; toute
//  autre est le refus que l'écriture aurait rencontré, et rien n'est écrit.
//  (Les tables plan_wochen/plan_bloecke passent par plan_woche_schreiben,
//  hors de l'essai : leur échec ne défait rien et est dit, comme avant.)
// ------------------------------------------------------------
export const PROBE_OK = "OKT_PROBE_OK";
const PROBE_TAG = "$okt_probe$";
/** schritte : [{ key, value (texte), version (null = création) }] dans l'ordre d'écriture. */
export function probeSql(schritte) {
  const teile = schritte.map((z) => z.version == null
    ? `  insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(z.key)}, ${sqlText(z.value)}, 1, now());`
    : `  update ${APP_STATE} set value = ${sqlText(z.value)}, version = ${Number(z.version) + 1}, updated_at = now() where key = ${sqlText(z.key)} and version = ${Number(z.version)};
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'OKT_PROBE_KOLLISION %', ${sqlText(z.key)}; end if;`);
  const body = `declare n int;\nbegin\n${teile.join("\n")}\n  raise exception '${PROBE_OK}';\nend`;
  if (body.includes(PROBE_TAG)) throw new Error("une valeur contient le délimiteur de l'essai à blanc");
  return `do ${PROBE_TAG}\n${body}\n${PROBE_TAG}`;
}
export async function probeLaufen(sqlFn, welt, schritte) {
  if (!schritte.length) return { ok: true };
  let q;
  try { q = probeSql(schritte); } catch (e) { return { ok: false, fehler: e.message }; }
  try { await sqlFn(welt, q); }
  catch (e) {
    const m = e && e.message ? e.message : String(e);
    return m.includes(PROBE_OK) ? { ok: true } : { ok: false, fehler: m };
  }
  //  Un bloc qui se termine sans exception n'a pas été annulé : impossible
  //  par construction ; dit, jamais pris pour un succès.
  return { ok: false, fehler: "l'essai à blanc s'est terminé sans son exception d'annulation" };
}

async function wiederherstellen(welt, weltKurz, ts) {
  const key = `${PHOTO_PREFIX}${ts}`;
  const photo = await lesen(welt, key);
  if (!photo) { console.error(`REFUS : la photo ${key} n'est pas dans le monde « ${weltKurz} ».`); process.exit(2); }
  const p = jsonOderNull(photo.value);
  if (!p || !p.schluessel) { console.error(`REFUS : ${key} ne porte pas de table \`schluessel\`.`); process.exit(2); }
  //  06.11.2026 (échec partiel au staging) : le retour CALCULE d'abord chaque
  //  valeur, dans l'ordre que les déclencheurs acceptent (state:fuelreq avant
  //  state:tankbelegzuordnung : schreibReihenfolge), la fait juger par la
  //  base dans un essai à blanc, et seulement ensuite écrit.
  console.log(`PLAN DE RETOUR depuis ${key} :`);
  const schritte = [];
  //  Tour 5 (n5-2) : une clé écrite DEPUIS notre écriture (version > photo + 1) — le retour
  //  effacerait ce que l'app y a posé après nous. ATTENTION, et un drapeau explicite exigé.
  const neuer = [];
  for (const { key: k } of schreibReihenfolge(Object.keys(p.schluessel).map((k2) => ({ key: k2 })))) {
    const v = p.schluessel[k];
    //  Une clé que l'écriture a CRÉÉE (la sauvegarde « beiseite ») n'a pas
    //  d'avant : elle reste, c'est une sauvegarde, et on le dit.
    if (v && v.neuAngelegt) { console.log(`  · ${k} créée par l'écriture : gardée telle quelle (sauvegarde)`); continue; }
    const jetzt = await lesen(welt, k);
    if (!jetzt) { console.error(`REFUS : ${k} n'existe plus. Rien n'est écrit.`); process.exit(1); }
    let wert = typeof v.value === "string" ? v.value : JSON.stringify(v.value);
    //  OKT-UMSCHLÜSSELN : un magasin recalé porte TOUTES les semaines ; le
    //  retour n'y remet que la semaine de la photo, et garde ce que l'app a
    //  écrit depuis pour les autres.
    if (Array.isArray(v.ersetzungen)) wert = JSON.stringify(wertZurueckspielen(jsonOderNull(jetzt.value), v.ersetzungen));
    else if (v.nurWoche) wert = JSON.stringify(wocheZurueckspielen({ tag: v.nurWoche, key: k, jetzt: jsonOderNull(jetzt.value), photo: jsonOderNull(wert), wi: Number.isInteger(v.wi) ? v.wi : -1 }));
    const gleich = JSON.stringify(jsonOderNull(wert)) === JSON.stringify(jsonOderNull(jetzt.value));
    console.log(`  · ${k} (version ${jetzt.version}) ${gleich ? "déjà au contenu d'avant : réécrite à l'identique" : `reviendrait au contenu de la version ${v.version}${v.nurWoche ? ` pour la semaine ${v.nurWoche} seulement` : ""}`}${k.startsWith("plan:week:") ? ", et plan_wochen/plan_bloecke avec elle" : ""}`);
    if (Number(jetzt.version) > Number(v.version) + 1) neuer.push({ key: k, jetzt: Number(jetzt.version), photo: Number(v.version), teil: Array.isArray(v.ersetzungen) || !!v.nurWoche });
    schritte.push({ key: k, value: wert, version: jetzt.version });
  }
  for (const n of neuer) console.error(`ATTENTION : ${n.key} est à la version ${n.jetzt}, la photo à ${n.photo} : ${n.jetzt - n.photo - 1} écriture(s) APRÈS la nôtre${n.teil ? " (le retour ne remet que la part recalée, le reste est gardé)" : " ; le retour les effacerait"}.`);
  if (neuer.length && (hatFlag("anwenden") || hatFlag("probe")) && !hatFlag("trotz-neuerer-version")) {
    console.error(`REFUS : ${neuer.length} clé(s) écrite(s) depuis la photo (voir ATTENTION). Relire, puis rejouer avec --trotz-neuerer-version pour remettre quand même. Rien n'est écrit.`);
    process.exit(2);
  }
  if (!hatFlag("anwenden") && !hatFlag("probe")) { console.log("Rien n'est écrit. Ajouter --probe pour l'essai à blanc côté serveur, --anwenden pour appliquer."); process.exit(0); }
  const pr = await probeLaufen(SQL, welt, schritte);
  if (!pr.ok) { console.error(`REFUS : l'essai à blanc du retour est refusé par la base : ${pr.fehler}\n  Rien n'est écrit.`); process.exit(2); }
  console.log(`  essai à blanc du retour : le serveur accepte les ${schritte.length} écriture(s) (annulées)`);
  if (!hatFlag("anwenden")) { console.log("Rien n'est écrit. Ajouter --anwenden pour appliquer."); process.exit(0); }
  //  06.11 (relecture R6, « C ») : le retour est écrit au nom d'un profil NOMMÉ.
  //  Tour 4 (n-4c, décision de la coordination : « rien sans trace ») : TOUJOURS
  //  nommé, car le retour porte sa trace au Verlauf par la porte de l'app —
  //  éprouvée à blanc AVANT d'écrire, posée APRÈS (ce qui EST remis), sinon le
  //  fichier de secours, puis rc 1.
  const akteurId = await akteurGenannt(argOf("akteur"), welt);
  const spurVon = (keys, abbruch) => {
    const sorted = [...keys].sort();
    const tags = [...new Set(sorted.filter((k) => k.startsWith("plan:week:")).map((k) => k.slice(10)))];
    return verlaufEintrag({ aktion: "plan_woche_zurueckgespielt",
      ref: { photo: key, tags, schluessel: sorted.length, hash: createHash("sha256").update(sorted.join("\n")).digest("hex").slice(0, 12) },
      details: { schluessel: sorted, photo: key, ...(abbruch ? { abbruch: String(abbruch).slice(0, 500), geplant: schritte.length } : {}) },
      grund: `retour depuis la photo ${key}${abbruch ? " (INTERROMPU : voir details.abbruch)" : ""}`, vorher: null, nachher: null });
  };
  const vp = await verlaufProbe(verlaufPorte(SQL, welt), akteurId, [spurVon(schritte.map((z) => z.key), "essai : interrompu après n clé(s)")]);
  if (!vp.ok) { console.error(`REFUS : la trace du retour serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}\n  Rien n'est écrit.`); process.exit(2); }
  console.log("  essai à blanc de la trace du retour (verlauf_anhaengen, annulé) : acceptée");
  const fertig = [];
  let abbruch = null;
  for (const z of schritte) {
    try { await schreiben(welt, z.key, z.value, z.version); }
    catch (e) { abbruch = `ÉCHEC du retour sur ${z.key} : ${e && e.message ? e.message : e}`; break; }
    fertig.push(z.key);
    console.log(`  · ${z.key} remis`);
    if (z.key.startsWith("plan:week:")) await tabellenNachziehen(welt, z.key.slice(10), jsonOderNull(z.value), akteurId);
  }
  let spurFehler = null;
  if (fertig.length) {
    const spur = spurVon(fertig, abbruch);
    try { await verlaufAnhaengen(verlaufPorte(SQL, welt), akteurId, spur, { schonGetan: `Remises : ${fertig.join(", ")}. Photo ${key}.` }); }
    catch (e) {
      spurFehler = e && e.message ? e.message : String(e);
      try { secoursSchreiben({ weltKurz, ts: new Date().toISOString().replace(/[:.]/g, "-"), werkzeug: WERKZEUG, akteur: akteurId, photo: key, fehler: spurFehler, spuren: [spur] }); }
      catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}). Trace attendue : ${spur.id} ${spur.aktion}`); }
    }
  }
  if (abbruch) { console.error(`${abbruch}\n  Remises : ${fertig.join(", ") || "aucune"}${fertig.length ? ` (trace ${spurFehler ? "au fichier de secours" : "posée au Verlauf"})` : ""}. La photo ${key} reste ; relancer le même retour.`); process.exit(1); }
  if (spurFehler) { console.error(`ÉCHEC : le retour EST fait depuis ${key}, mais sa trace au Verlauf manque (fichier de secours ci-dessus).`); process.exit(1); }
  console.log(`Retour fait depuis ${key} ; trace posée au Verlauf (plan_woche_zurueckgespielt).`);
  process.exit(0);
}

export async function main(argv = process.argv.slice(2), { sqlTuer = null, freigabe = false } = {}) {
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
  //  06.11.2026 (étape 6) : --pruefen ne fait QUE lire.
  const pruefenTs = argOf("pruefen");
  if (pruefenTs && (hatFlag("anwenden") || argOf("wiederherstellen") || lesenAus)) { console.error("REFUS : --pruefen ne fait que lire ; --anwenden, --wiederherstellen et --lesen-aus y sont interdits. Rien n'est lu."); process.exit(2); }
  if (hatFlag("anwenden") && !(ANWENDEN_FREIGEGEBEN || freigabe)) { console.error("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (ANWENDEN_FREIGEGEBEN = false). Rien n'est lu ni écrit."); process.exit(2); }
  //  06.11 (relecture R6 tour 3, m-5) : les sauvegardes et le fichier de secours vont HORS du dépôt ; sans JOSAN_SICHERUNG_DIR, refus avant toute écriture.
  if (hatFlag("anwenden")) { const fehlt = sicherungsOrdnerFehlt(); if (fehlt) { console.error(fehlt); process.exit(2); } }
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
  //  --pruefen : l'état d'AVANT l'écriture est reconstruit (photo + clés non
  //  écrites relues), le plan est REJOUÉ dessus avec le même classeur, puis
  //  comparé à ce que la base rend par les voies de l'app.
  const pruefung = pruefenTs ? await pruefenVorbereiten(welt, pruefenTs) : null;
  const uidQuelle = pruefung ? pruefung.uidAusPhoto : uid;

  const montag = argOf("montag");
  if (!/^\d{2}\.\d{2}$/.test(montag)) { console.error("REFUS : --montag=JJ.MM (le lundi de la semaine, par ex. 12.10)."); process.exit(2); }
  let tage;
  try { tage = argOf("tage") ? [...tageLesen(argOf("tage"))].sort() : [0, 1, 2, 3, 4, 5, 6]; }
  catch (e) { console.error(`REFUS : --tage=<liste de 0..6, lundi = 0> : ${e.message}`); process.exit(2); }
  const klassor = argOf("klassor");
  if (!klassor) { console.error("REFUS : --klassor=<chemin du classeur> est obligatoire."); process.exit(2); }

  //  ① LE CLASSEUR, lu avant de toucher au monde. Son heure s'imprime : le
  //     07.10, un classeur lu pendant que Proprietaire l'enregistrait a donné un
  //     plan de 7 Kästen et une écriture de 11.
  let wb, mtime;
  let klassorSha256;
  try { mtime = statSync(klassor).mtime; const buf = readFileSync(klassor); klassorSha256 = createHash("sha256").update(buf).digest("hex"); wb = XLSX.read(buf, { type: "buffer" }); }
  catch (e) { console.error(`REFUS : le classeur ne se lit pas : ${klassor}\n  ${e && e.message ? e.message : e}`); process.exit(2); }
  if (pruefung && pruefung.photo.pruefung.klassorSha256 !== klassorSha256) { console.error(`REFUS : le classeur ${klassor} n'est pas celui de l'écriture (empreinte ${klassorSha256.slice(0, 12)}…, la photo dit ${String(pruefung.photo.pruefung.klassorSha256).slice(0, 12)}…). Rien n'est comparé.`); process.exit(2); }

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
  const NT = namenTabellenAusZeilen(await importKonfigLesen(SQL, welt));   /* NOMS-A : AUS = constantes ; EIN = app_config, ou erreur */ const entschieden = namenAnwenden(neu, NT.namenEntschieden);
  //  06.11.2026 (okt-entscheidungen) : le matériel décidé prend le nom et
  //  l'identifiant du Lager ; le texte qui n'a pas de champ est gardé et dit.
  const material = materialAnwenden(neu);
  //  La fiche décidée (clause 528) naît AVANT le rattachement, pour que la
  //  case qui la nomme reçoive son identifiant par la règle commune.
  const neueFiches = fichenPlanen(mitarbeiter, uidQuelle, NT.fichesAnlegen);
  //  09.10.2026, classeur (8) : « prendre tous les noms ». Les noms qui
  //  restaient sans fiche sont reliés (une seule fiche proche) ou reçoivent
  //  leur fiche, AVANT l'écriture de la semaine. Voir alleNamenAufloesen.
  const aufgeloest = alleNamenAufloesen(neu, [...mitarbeiter, ...neueFiches], uidQuelle, { tabellen: NT });
  neueFiches.push(...aufgeloest.neueFiches);
  const namen = namenZuordnen(neu, [...mitarbeiter, ...neueFiches], NT);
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
  console.log(`\n  NOMS TRANCHÉS par Proprietaire (${entschieden.length} cases) :`);
  for (const n of entschieden) console.log(`    · Kasten ${n.bi}, jour ${n.d}, ${n.feld} : « ${n.von} » → « ${n.nach} »`);
  const nachArt = (a) => namen.filter((n) => n.art === a);
  console.log(`\n  NOMS RATTACHÉS À LEUR FICHE (${fiches(namen, "gleich")} égaux, ${fiches(namen, "umgestellt")} réordonnés, ${fiches(namen, "schon-entschieden")} déjà tranchés) :`);
  for (const n of [...nachArt("gleich"), ...nachArt("umgestellt"), ...nachArt("schon-entschieden")])
    console.log(`    · ${n.art.padEnd(17)} « ${n.roh} » → « ${n.nach} » (${n.maId}) × ${n.zellen}`);
  const offen = [...nachArt("unbekannt"), ...nachArt("mehrdeutig")];
  console.log(`\n  NOMS SANS FICHE, écrits tels que le classeur les porte, à trancher par Proprietaire (${offen.length}) :`);
  for (const n of offen) console.log(`    ! ${n.art.padEnd(10)} « ${n.roh} » × ${n.zellen}${n.kandidaten.length ? `   fiches proches : ${n.kandidaten.join(" ; ")}` : "   aucune fiche proche"}`);
  console.log(`\n  NOMS INCOMPLETS RELIÉS À LEUR SEULE FICHE PROCHE (${aufgeloest.verknuepft.length}) :`);
  for (const v of aufgeloest.verknuepft) console.log(`    · « ${v.roh} » → « ${v.nach} » (${v.maId}) × ${v.zellen}`);
  console.log(`\n  NOMS SANS FICHE PAR DÉCISION (06.11), cases laissées telles que le classeur les écrit (${aufgeloest.ohneFiche.length}) :`);
  for (const o of aufgeloest.ohneFiche) console.log(`    ! « ${o.roh} » × ${o.zellen}`);
  const offenDecide = offen.filter((n) => inNamenListe(NT.offenBleiben, n.roh));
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

  if (pruefung) return pruefenVergleichen({ welt, tag, key, kompakt, zuSchreiben, recal, pruefung });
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
  //  06.11.2026 (étape 6) — LE COMPTE VOIT-IL CE QU'IL A LU ? Une clé lue
  //  absente ou vide peut être une clé que le compte ne voit pas (sous RLS,
  //  une ligne cachée se lit comme une ligne absente ; le compte master de
  //  test lit state:lnklaerung = []). Sans la preuve que ce compte voit
  //  TOUTE la table, refus en dur.
  const vide = (v) => v == null || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);
  const leerGelesen = [...new Set(gelesenKeys)].filter((k) => vide(lesWerte[k]));
  const sicht = await sichtLesen(SQL, welt);
  console.log(`  visibilité : rôle ${sicht.rolle} ${sicht.beweis ? "voit toute la table app_state (RLS contournée ou absente, droit de lecture)" : `ne prouve PAS qu'il voit toute la table${sicht.fehler ? ` (${sicht.fehler})` : ""}`}`);
  if (leerGelesen.length && !sicht.beweis) { console.error(`REFUS : clés lues absentes ou vides : ${leerGelesen.join(", ")} ; le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la table (une ligne cachée se lit comme absente). Rien n'est écrit.`); process.exit(2); }
  //  06.11.2026 (échec partiel au staging) : l'essai à blanc côté serveur,
  //  AVANT la photo — toutes les écritures du KV, dans l'ordre réel.
  const reihenfolge = schreibReihenfolge(zuSchreiben);
  const probeSchritte = [
    ...(neueFiches.length ? [{ key: "app:stammdaten", value: JSON.stringify({ ...sd, mitarbeiter: mitarbeiterAlphabetisch([...mitarbeiter, ...neueFiches]) }), version: sdRoh.version }] : []),
    { key, value: JSON.stringify(kompakt), version: jetzt.version },
    ...reihenfolge.map((z) => ({ key: z.key, value: JSON.stringify(z.neu), version: lesVersion[z.key] ? lesVersion[z.key].version : null })),
  ];
  const pr = await probeLaufen(SQL, welt, probeSchritte);
  if (!pr.ok) { console.error(`REFUS : l'essai à blanc est refusé par la base (${probeSchritte.length} écriture(s) jouées puis annulées) : ${pr.fehler}\n  Rien n'est écrit, aucune photo n'est posée.`); process.exit(2); }
  console.log(`  essai à blanc : le serveur accepte les ${probeSchritte.length} écriture(s) du KV (annulées), dans l'ordre : ${probeSchritte.map((z) => z.key).join(" → ")}`);
  //  06.11 (relecture R6, « A » et « C ») : AVANT toute écriture, l'akteur
  //  NOMMÉ (--akteur, vérifié : existe, actif, pas un compte de test) et la
  //  trace CONSTRUITE puis éprouvée à blanc par la porte (verlauf_anhaengen,
  //  annulé) — longueurs comprises. Sans akteur valide, ou trace refusée :
  //  rc 2, rien n'est écrit.
  const akteurId = await akteurGenannt(argOf("akteur"), welt);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const spuren = verlaufSpuren({ neueFiches, tag, klassor, ausKlassor, vorher, nachher, photoKey, recal, geplant: reihenfolge.map((z) => z.key) });
  const vp = await verlaufProbe(verlaufPorte(SQL, welt), akteurId, spuren);
  if (!vp.ok) { console.error(`REFUS : la trace « ${vp.aktion} » serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}\n  Rien n'est écrit, aucune photo n'est posée.`); process.exit(2); }
  console.log(`  essai à blanc des ${spuren.length} trace(s) (verlauf_anhaengen, annulé) : acceptées`);
  await anlegen(welt, photoKey, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, werkzeug: WERKZEUG, von: akteurId,
    grund: "Wortlaut 527 : la semaine remplacée par l'onglet du classeur de la Dispo", tags: [tag],
    //  06.11.2026 (étape 6) : ce que --pruefen=<ts> rejoue. Les versions de
    //  TOUTES les clés lues (les écrites et les autres), l'empreinte du
    //  classeur, et les identifiants des fiches tirés au hasard.
    pruefung: { montag, tage: argOf("tage") || "", klassorSha256, neueFicheIds: neueFiches.map((f) => f.id),
      versionen: { "plan:index": index ? index.version : null, "app:stammdaten": sdRoh ? sdRoh.version : null, [key]: jetzt.version,
        ...Object.fromEntries(gelesenKeys.map((k) => [k, lesVersion[k] ? lesVersion[k].version : null])) } },
    schluessel: { [key]: { value: jetzt.value, version: jetzt.version },
      ...(neueFiches.length ? { "app:stammdaten": { value: sdRoh.value, version: sdRoh.version } } : {}),
      //  OKT-UMSCHLÜSSELN : chaque clé recalée est dans la photo ; la clé de
      //  sauvegarde qui n'existait pas encore y est notée comme créée.
      ...Object.fromEntries(zuSchreiben.map((z) => [z.key, !lesVersion[z.key] ? { neuAngelegt: true }
        : { value: lesVersion[z.key].value, version: lesVersion[z.key].version, ...photoArt(z) }])) } }));
  const rp = jsonOderNull((await lesen(welt, photoKey) || {}).value);
  if (!rp || !rp.schluessel || !rp.schluessel[key] || (neueFiches.length && !rp.schluessel["app:stammdaten"]) || zuSchreiben.some((z) => !rp.schluessel[z.key])) { console.error(`REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`); process.exit(1); }
  console.log(`\nPhoto ${photoKey} écrite ET relue.`);
  //  06.11 (relecture R6 tour 3, MAJ-1) : APRÈS la photo, TOUT chemin de sortie
  //  passe par la même fin — les traces de ce qui EST écrit (fiches créées
  //  comprises), sinon le fichier de secours ; la relecture ; le rapport ; PUIS
  //  rc 1. Une écriture qui échoue (CAS en collision : l'app a écrit entre la
  //  vérification et l'écriture) n'arrête plus l'outil avant ses traces.
  const geschrieben = { fiches: false, woche: false, recal: [] };
  let abbruch = null;
  const fehlerText = (e) => (e && e.message ? e.message : String(e));
  try {
    //  La fiche d'abord : une case qui nommerait une fiche absente serait le
    //  « Kein Mitarbeiter » que ce geste doit éviter. Seule la liste change,
    //  le reste du blob part tel qu'il a été lu.
    if (neueFiches.length) {
      try { await schreiben(welt, "app:stammdaten", JSON.stringify({ ...sd, mitarbeiter: mitarbeiterAlphabetisch([...mitarbeiter, ...neueFiches]) }), sdRoh.version); }
      catch (e) { throw new Error(`ÉCHEC sur app:stammdaten, rien d'autre n'est écrit : ${fehlerText(e)}`); }
      geschrieben.fiches = true;
      console.log(`  · app:stammdaten : ${neueFiches.map((f) => `« ${f.name} » (${f.id})`).join(", ")} créée(s)`);
    }
    try { await schreiben(welt, key, JSON.stringify(kompakt), jetzt.version); }
    catch (e) { throw new Error(`ÉCHEC sur ${key} : ${fehlerText(e)}${geschrieben.fiches ? ` — les ${neueFiches.length} fiche(s) SONT créées` : ""}`); }
    geschrieben.woche = true;
    console.log(`  · ${key} remplacée`);
    await tabellenNachziehen(welt, tag, kompakt, akteurId);
    //  OKT-UMSCHLÜSSELN : la sauvegarde « beiseite » d'abord (rien ne quitte sa
    //  clé avant d'être gardé ailleurs), puis chaque magasin, en compare-and-swap.
    for (const z of reihenfolge) {
      try {
        if (lesVersion[z.key]) await schreiben(welt, z.key, JSON.stringify(z.neu), lesVersion[z.key].version);
        else await anlegen(welt, z.key, JSON.stringify(z.neu));
      } catch (e) { throw new Error(`ÉCHEC sur ${z.key} : ${fehlerText(e)}\n  La semaine EST écrite ; recalées : ${geschrieben.recal.join(", ") || "aucune"}.`); }
      geschrieben.recal.push(z.key); console.log(`  · ${z.key} recalée`);
    }
  } catch (e) { abbruch = fehlerText(e); console.error(abbruch); }
  const recalGeschrieben = geschrieben.recal;

  //  Les traces PAR LA PORTE DE L'APP (read_from.verlauf = tables : le Verlauf
  //  se lit dans event_log), éprouvées avant l'écriture — celles de ce qui EST
  //  écrit. Si l'une manque quand même : la trace COMPLÈTE (sans nom) part dans
  //  un fichier de secours hors du dépôt, que R6 recopie (--aus-secours) ; la
  //  relecture et le rapport se font QUAND MÊME, puis rc 1.
  const spurenEcht = !abbruch ? spuren : verlaufSpuren({ neueFiches: geschrieben.fiches ? neueFiches : [], woche: geschrieben.woche, tag, klassor, ausKlassor, vorher, nachher, photoKey, recal, geplant: recalGeschrieben });
  let spurFehler = null;
  try { for (const e of spurenEcht) await verlaufAnhaengen(verlaufPorte(SQL, welt), akteurId, e, { schonGetan: `${geschrieben.woche ? "La semaine EST écrite" : "La semaine n'est PAS écrite"} ; photo ${photoKey}.` }); }
  catch (e) { spurFehler = fehlerText(e); }
  if (spurFehler) {
    try { secoursSchreiben({ weltKurz, ts, werkzeug: WERKZEUG, akteur: akteurId, photo: photoKey, fehler: spurFehler, spuren: spurenEcht }); }
    catch (e) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${fehlerText(e)}). Traces attendues (ids) : ${spurenEcht.map((x) => `${x.id} ${x.aktion}`).join(", ")}`); }
  }

  //  tour 4 (n-4b) : une relecture qui échoue APRÈS les écritures ne dit pas « rien n'est écrit » :
  //  la semaine EST écrite ; le rapport part quand même (sans le contrôle relu), puis rc 1.
  let nachLesen = null, relFehler = null;
  try { nachLesen = await lesen(welt, key); } catch (e) { relFehler = fehlerText(e); }
  const kontrolle = relFehler ? null : wocheZaehlen(jsonOderNull(nachLesen && nachLesen.value));
  if (relFehler) console.error(`ATTENTION : la relecture de ${key} a échoué APRÈS les écritures (${relFehler}). Ce qui est écrit EST écrit ; le rapport part sans le contrôle relu.`);
  else console.log(`  relu en base : version ${nachLesen && nachLesen.version}, ${kontrolle.kaesten} Kästen, ${kontrolle.schichten} Schichten, ${kontrolle.personen} affectations, ${kontrolle.material} matériels, ${kontrolle.zellenMitId} cases avec identifiant`);
  const rapport = sicherungZiel(`WORTLAUT-527-ERSETZT-${weltKurz}-${ts}.json`);   // QCM F8 : hors du dépôt
  writeFileSync(rapport, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, key, photo: photoKey, vonVersion: jetzt.version,
    vorher, nachher, kontrolle, entschieden, material, ohneFiche: aufgeloest.ohneFiche, namen, neueFiches, keineNamen: aufgeloest.keineNamen, sids, vergleich, absenzen: ausKlassor.absenzen || [],
    tage, abbruch, geschrieben: { fiches: geschrieben.fiches, woche: geschrieben.woche, recal: recalGeschrieben }, spuren: spurenEcht.map((e) => ({ id: e.id, aktion: e.aktion })), spurFehler, relFehler,
    umschluesseln: { familien: recal.familien.map(({ neu: _n, ...f }) => ({ ...f, beiseite: f.beiseite.map(({ wert: _w, ...b }) => b) })), beiseiteKey: recal.beiseiteNeu ? recal.beiseiteKey : null, unbehandelt: recal.unbehandelt, geschrieben: recalGeschrieben },
    rueckweg: `node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden --akteur=${akteurId}` }, null, 2), "utf8");
  console.log(`\nFait. Rapport : ${rapport}`);
  console.log(`Retour possible : node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden --akteur=${akteurId}`);
  if (abbruch) {
    console.error(`ÉCHEC : l'écriture s'est arrêtée après la photo (${abbruch.split("\n")[0]}). Écrit : fiches ${geschrieben.fiches ? "oui" : "non"}, semaine ${geschrieben.woche ? "oui" : "non"}, recalées ${recalGeschrieben.length}/${reihenfolge.length}. `
      + `Traces de ce qui est écrit : ${spurFehler ? "au fichier de secours (voir ci-dessus)" : `${spurenEcht.length} posée(s)`}. ${relFehler ? "Relecture ÉCHOUÉE (voir ATTENTION), rapporté" : "Relu et rapporté"}. Jouer le retour ci-dessus, ne PAS relancer l'écriture.`);
    process.exit(1);
  }
  if (spurFehler) { console.error(`ÉCHEC : la semaine est écrite${relFehler ? "" : ", relue"} et rapportée, mais sa trace au Verlauf manque (voir le fichier de secours ci-dessus).`); process.exit(1); }
  if (relFehler) { console.error(`ÉCHEC : la semaine EST écrite et ses ${spurenEcht.length} trace(s) sont posées au Verlauf, mais la relecture a échoué (${relFehler}). Rapport : ${rapport}. Relecture : node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --pruefen=${ts} --akteur=${akteurId}. Ne PAS relancer l'écriture.`); process.exit(1); }
  process.exit(0);
}

//  La borne de la porte : ref ≤ 500 signes. La liste des clés recalées part
//  dans details (complète) ; ref porte le compte et une empreinte courte.
export const REF_GRENZE = 500;
export function verlaufSpuren({ neueFiches, tag, klassor, ausKlassor, vorher, nachher, photoKey, recal, geplant, woche = true }) {
  const spuren = [];
  //  La forme de l'écran pour une fiche créée (`neuerMitarbeiterMitSpur`).
  for (const f of neueFiches) spuren.push({ ...verlaufEintrag({ aktion: "mitarbeiter_angelegt", ref: f.id,
    vorher: null, nachher: f.name, details: { id: f.id }, grund: "Wortlaut 528, ordre de Proprietaire du 09.10.2026" }), domaene: "stammdaten" });
  if (woche) spuren.push(verlaufEintrag({ aktion: "plan_woche_ersetzt", ref: { tags: [tag], datei: String(klassor).split(/[\\/]/).pop().slice(0, 200) },
    details: `${tag} remplacée par l'onglet ${ausKlassor.blatt} : ${vorher.kaesten} → ${nachher.kaesten} Kästen, ${vorher.schichten} → ${nachher.schichten} Schichten ; photo ${photoKey}`,
    grund: "Wortlaut 527, ordre de Proprietaire du 09.10.2026", vorher: `${tag}:${vorher.kaesten}`, nachher: `${tag}:${nachher.kaesten}` }));
  if (geplant.length) {
    const sorted = [...geplant].sort();
    const ref = { tags: [tag], familien: sorted.length, hash: createHash("sha256").update(sorted.join("\n")).digest("hex").slice(0, 12) };
    spuren.push(verlaufEintrag({ aktion: "plan_positionen_umgeschluesselt", ref,
      details: { schluessel: sorted, familien: recal.familien.filter((f) => f.neu !== undefined && sorted.includes(f.key)).map((f) => `${f.key} : ${f.verschoben.length} déplacée(s), ${f.beiseite.length} de côté`), photo: photoKey },
      grund: "okt-umschluesseln : les clés positionnelles suivent la personne, pas le rang", vorher: null, nachher: recal.beiseiteNeu ? recal.beiseiteKey : null }));
  }
  return spuren;
}

/** 06.11 (relecture R6, « C ») : l'akteur NOMMÉ (--akteur), vérifié par
 *  akteurPruefen (existe, actif, pas un compte de test) — jamais « le premier master ». */
async function akteurGenannt(id, welt) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ""))) { console.error("REFUS : --akteur=<uuid> est obligatoire pour écrire (le profil qui porte l'écriture et sa trace, nommé — plus de « premier master »). Rien n'est écrit."); process.exit(2); }
  try { return await akteurPruefen(verlaufPorte(SQL, welt), String(id).toLowerCase()); }
  catch (e) { if (e instanceof RahmenEnde) { console.error(e.message); process.exit(e.code || 2); } throw e; }
}

/** R3.4 — la même semaine dans les tables, par la transaction de l'app (plan-tabellen.mjs).
 *  Un échec ne défait pas le KV : il est DIT, avec la commande qui le rattrape. */
async function tabellenNachziehen(welt, tag, gepackt, akteurId) {
  try {
    const r = await planTabellenSchreiben(SQL, welt, tag, gepackt, akteurId);
    if (r.ok) console.log(`  · plan_wochen/plan_bloecke ${tag} : écrites (plan_woche_schreiben)`);
    else console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${r.code}). Le KV l'est. Divergence lisible : node scripts/r34/plan-divergenz.mjs --welt=…`);
  } catch (e) { console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${e && e.message ? e.message : e}). Le KV l'est.`); }
}

// ------------------------------------------------------------
//  06.11.2026 (étape 6) — LA VISIBILITÉ, LA RELECTURE.
// ------------------------------------------------------------
/** hf/1129b (M5 cka4) : la lecture IMPORT_KONFIG_SQL (NOMS-A) se fait AVANT toute écriture ; un compte
 *  sans droit sur app_config est un REFUS propre (rc 2), pas une exception brute. Rien n'est écrit. */
export async function importKonfigLesen(sqlFn, welt) {
  try { return await sqlFn(welt, IMPORT_KONFIG_SQL); }
  catch (e) {
    let rolle = "?";
    try { const r = (await sqlFn(welt, "select current_user::text as rolle"))[0]; if (r && r.rolle) rolle = r.rolle; } catch { /* le nom reste « ? » */ }
    console.error(`REFUS : app_config illisible pour ${rolle} (${e && e.message ? e.message : e}). Rien n'est écrit.`);
    process.exit(2);
  }
}

/** Le compte qui parle à la base voit-il TOUTE app_state ? Preuve : droit de
 *  lecture, et RLS contournée (superuser / bypassrls) ou absente. */
export const SICHT_SQL = "select current_user::text as rolle, coalesce((select rolsuper or rolbypassrls from pg_catalog.pg_roles where rolname = current_user), false) as umgeht_rls, "
  + "coalesce((select relrowsecurity from pg_catalog.pg_class where oid = 'public.app_state'::regclass), true) as rls_an, has_table_privilege('public.app_state', 'select') as darf_lesen";
export async function sichtLesen(sqlFn, welt) {
  try {
    const r = (await sqlFn(welt, SICHT_SQL))[0];
    return { rolle: r ? r.rolle : "?", beweis: !!(r && r.darf_lesen === true && (r.umgeht_rls === true || r.rls_an === false)) };
  } catch (e) { return { rolle: "?", beweis: false, fehler: e && e.message ? e.message : String(e) }; }
}

/** Les écarts entre ce qui devait être écrit et ce qui se lit, chemin par
 *  chemin. Un sid NEUF (tiré au hasard, préfixe s1-) ne se rejoue pas : deux
 *  sids neufs sont égaux ici ; le KV et les tables, eux, sont comparés entre
 *  eux sans cette tolérance. */
export function abweichungen(soll, ist, { sidNeuGleich = true } = {}, pfad = "", out = []) {
  if (out.length >= 200) return out;
  if (sidNeuGleich && /(^|\.)sid$/.test(pfad) && typeof soll === "string" && typeof ist === "string" && soll.startsWith(SID_NEU_PRAEFIX) && ist.startsWith(SID_NEU_PRAEFIX)) return out;
  if (soll && ist && typeof soll === "object" && typeof ist === "object" && Array.isArray(soll) === Array.isArray(ist)) {
    for (const k of new Set([...Object.keys(soll), ...Object.keys(ist)])) abweichungen(soll[k], ist[k], { sidNeuGleich }, pfad ? `${pfad}.${k}` : k, out);
    return out;
  }
  if (!isDeepStrictEqual(soll, ist)) out.push({ pfad: pfad || "(valeur)", soll, ist });
  return out;
}

async function pruefenVorbereiten(welt, ts) {
  const echt = SQL;
  const sicht = await sichtLesen(echt, welt);
  console.log(`PRÜFUNG (lecture seule) : rôle ${sicht.rolle}`);
  if (!sicht.beweis) { console.error(`REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la table app_state${sicht.fehler ? ` (${sicht.fehler})` : ""} ; une clé cachée se lirait comme absente. Rien n'est comparé.`); process.exit(2); }
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const ph = await lesenStreng(welt, photoKey);
  const photo = jsonOderNull(ph && ph.value);
  if (!photo || !photo.schluessel || !photo.pruefung || !photo.pruefung.versionen) { console.error(`REFUS : ${photoKey} est absente ou ne porte pas la section « pruefung » (écriture antérieure à l'étape 6). Rien n'est comparé.`); process.exit(2); }
  const P = photo.pruefung;
  for (const [nom, w] of [["montag", P.montag], ["tage", P.tage || ""]]) {
    const a = argOf(nom);
    if (a && a !== w) { console.error(`REFUS : --${nom}=${a}, la photo dit « ${w} ». Rien n'est comparé.`); process.exit(2); }
    if (!a && w) ARGV.push(`--${nom}=${w}`);
  }
  //  L'état d'AVANT : la photo pour les clés écrites ; la base pour les
  //  autres, dont la version doit être restée celle d'avant.
  const ecarts = [], snap = {};
  for (const [k, v] of Object.entries(P.versionen)) {
    const e = photo.schluessel[k];
    if (e && e.neuAngelegt) { snap[k] = { value: null, version: null }; continue; }
    if (e) { snap[k] = { value: e.value, version: e.version }; continue; }
    const jetzt = await lesenStreng(welt, k);
    snap[k] = jetzt ? { value: jetzt.value, version: jetzt.version } : { value: null, version: null };
    const vj = jetzt ? Number(jetzt.version) : null, va = v == null ? null : Number(v);
    if (vj !== va) ecarts.push(`${k} : hors du plan, a bougé (version ${va ?? "absente"} → ${vj ?? "absente"})`);
  }
  const ids = [...(P.neueFicheIds || [])];
  SQL = dateiSql(snap);
  return { echt, photoKey, photo, ecarts, uidAusPhoto: () => (ids.length ? ids.shift() : "fiche-hors-photo") };
}

const claimsMit = (akteurId) => `with c as materialized (select set_config('request.jwt.claims', ${sqlText(JSON.stringify({ sub: String(akteurId), role: "authenticated" }))}, true) as x)`;

async function pruefenVergleichen({ welt, tag, key, kompakt, zuSchreiben, recal, pruefung }) {
  const { echt, photo, photoKey, ecarts } = pruefung;
  SQL = echt;
  const zeigen = (x) => { const s = JSON.stringify(x); return s === undefined ? "absent" : s.length > 80 ? `${s.slice(0, 77)}…` : s; };
  const diff = (wo, soll, ist, opt) => { for (const a of abweichungen(soll, ist, opt)) ecarts.push(`${wo} ${a.pfad} : attendu ${zeigen(a.soll)}, lu ${zeigen(a.ist)}`); };
  const versionSoll = (k) => { const e = photo.schluessel[k]; return !e ? null : e.neuAngelegt ? 1 : Number(e.version) + 1; };
  const versionPruefen = (k, j) => { const s = versionSoll(k), v = j ? Number(j.version) : null; if (s !== v) ecarts.push(`${k} : version ${v ?? "absente"}, attendue ${s} (une seule écriture, celle de l'outil)`); };
  const woche = (v) => ohneStand(unpackWeek(jsonOderNull(v) || {}));
  const soll = woche(kompakt);
  //  ① la semaine dans le KV
  const wk = await lesen(welt, key);
  versionPruefen(key, wk);
  const kvWoche = wk ? woche(wk.value) : null;
  diff(`${key} (KV)`, soll, kvWoche);
  //  ② la semaine dans les tables, par plan_woche_lesen (la voie de l'app)
  //  Les tables relues au nom du profil qui a écrit (nommé dans la photo), ou de --akteur.
  const ak = { id: photo.von || argOf("akteur") };
  if (!ak.id) ecarts.push(`${key} (plan_woche_lesen) : la photo ne nomme pas son akteur ; ajouter --akteur=<uuid> pour lire les tables`);
  else {
    const r = jsonOderNull(((await echt(welt, planTabellenSaetze(tag, kompakt, ak.id).lesen))[0] || {}).r);
    const tabWoche = r && r.woche ? woche(r.woche) : null;
    diff(`${key} (plan_woche_lesen)`, soll, tabWoche);
    diff(`${key} (plan_woche_lesen ≠ KV)`, kvWoche, tabWoche, { sidNeuGleich: false });
  }
  console.log(`  semaine ${key} relue par le KV et par plan_woche_lesen (tables)`);
  //  ③ chaque magasin recalé, par le KV et par kv_tabellen_lesen
  const quellen = [];
  for (const z of zuSchreiben) {
    const j = await lesen(welt, z.key);
    versionPruefen(z.key, j);
    diff(`${z.key} (KV)`, z.neu, j ? jsonOderNull(j.value) : undefined);
    if (!ak || !ak.id) continue;
    const t = (await echt(welt, `${claimsMit(ak.id)} select (r).value as value, (r).quelle as quelle, (r).abweichung as abweichung from (select public.kv_tabellen_lesen(array[${sqlText(z.key)}]::text[]) as r from c) s`))[0];
    quellen.push(`${z.key}=${t ? t.quelle : "rien"}${t && t.abweichung ? ` (${t.abweichung})` : ""}`);
    if (t && t.value != null) diff(`${z.key} (kv_tabellen_lesen)`, z.neu, jsonOderNull(t.value));
  }
  console.log(`  magasins recalés relus par le KV et par kv_tabellen_lesen : ${quellen.join(", ") || "aucun"}`);
  //  ④ chaque entrée mise de côté est dans sa sauvegarde
  const bs = await lesen(welt, recal.beiseiteKey);
  const liste = (jsonOderNull(bs && bs.value) || {}).eintraege || [];
  let n = 0;
  for (const f of recal.familien) for (const b of f.beiseite || []) {
    n++;
    if (!liste.some((e) => e && e.key === f.key && e.von === b.von && isDeepStrictEqual(e.wert, b.wert))) ecarts.push(`mise de côté absente de ${recal.beiseiteKey} : ${f.key} ${b.von}`);
  }
  console.log(`  mises de côté cherchées dans ${recal.beiseiteKey} : ${n}`);
  console.log(`\nPRÜFUNG ${photoKey} : ${ecarts.length} écart(s)`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  process.exit(ecarts.length ? 1 : 0);
}

function fiches(namen, art) { return namen.filter((n) => n.art === art).length; }

//  Lancé comme outil : `main` part seul. Importé par un banc : rien ne part.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
