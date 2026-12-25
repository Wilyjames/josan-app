// ============================================================
//  24.10.2026 · ORDRE DE PROPRIETAIRE — LA KW 44 DEPUIS LE CLASSEUR DISPO (9),
//  À L'ÈRE DES TABLES, SANS UNE FICHE DE PLUS ET SANS UNE CLOCHE.
//
//  « tres urgent... plannen le kw44... fait attention aux fautes
//  d'orthographe... le matériel planifié doit être le matériel dans le
//  Lager, le nom du mitarbeiter doit être le nom dans le planning...
//  N'ajoute pas de nouveaux mitarbeiter... ça doit rester à 86... quand il
//  y a un problème d'orthographe tu zuordnen au nom à quoi ça fait allusion
//  dans l'app... si les infos manquent tu laisses mais n'invente rien...
//  vas-y uniquement le calenderwoche 44... que les concernés ne reçoivent
//  pas encore la notif... après la vérification de l'Einsatzleiter il
//  appuie sur le bouton, tous reçoivent le Schicht. »
//
//  POURQUOI UN OUTIL NEUF ET PAS `woche-ersetzen.mjs` (clause 527). Depuis le
//  10.10 (`app_config.read_from.planung = tables`, Wortlaut 532), la semaine
//  FAIT FOI dans les tables P1 : l'app écrit par la fonction serveur
//  `plan_woche_schreiben` (UNE transaction, empreintes lues à l'appui) puis
//  recopie le KV `plan:week:<tag>` dans le même geste (`kvKopie`,
//  data/repositories/planung.js). Écrire le seul blob, comme 527 le faisait
//  avant la bascule, serait invisible aux lecteurs des tables — la leçon
//  mesurée d'ABW-PLAN-MAGAZIN-STANDARD-01 (23.10). Cet outil refait donc le
//  chemin de `writeWeek` mot pour mot : lire (`plan_woche_lesen`), dater les
//  Schichten changées (`planStandStempeln`, Wortlaut 410 ①), écrire par la
//  fonction serveur, recopier le KV, tenir `plan:index` (il porte l'ordre de
//  navigation et les semaines vides — la KW 44 n'y est pas encore).
//
//  CE QUE L'ORDRE DU JOUR CHANGE PAR RAPPORT À 527 :
//    ① AUCUNE fiche Mitarbeiter n'est créée (`alleNamenAufloesen` avec
//       `anlegen: false`) ; la liste reste ce qu'elle est, l'outil imprime
//       son compte avant et après (il ne touche jamais app:stammdaten).
//       Un nom sans fiche reste écrit tel que le classeur le porte, SANS
//       identifiant, listé pour que le Proprietaire tranche.
//    ② LE MATÉRIEL est rattaché à l'article du Lager par l'autorité de la
//       clause 555 (`artikelZuName`, modules/material/materialName.js) :
//       l'identifiant est posé et le nom prend l'orthographe de
//       l'inventaire (`einheitlicherName`). Un nom qu'aucun article ne
//       porte, ou que PLUSIEURS portent (« FA » seul), reste tel quel et
//       part au rapport : deviner déplacerait un besoin sans un mot.
//    ③ AUCUNE CLOCHE : les notifications de Schicht naissent à l'écran qui
//       écrit (`schichtZuweisungNotif`, App.jsx), jamais au serveur. Cette
//       écriture n'en fabrique donc aucune — le plan posé est le brouillon
//       silencieux demandé ; l'Einsatzleiter vérifie à l'écran puis appuie
//       sur « Plan an alle senden » (App.jsx), et chacun reçoit sa
//       Mitteilung dans sa langue, avec l'horloge des Bestätigungen.
//
//  LE PATRON DE SÛRETÉ ne bouge pas (527/377) : deux temps (sans --anwenden
//  rien n'est écrit) ; --welt obligatoire ; sauvegarde fichier écrite puis
//  RELUE ; photo `backup:woche-ersetzen:<ts>` en base, insérée puis relue ;
//  compare-and-swap sur chaque clé KV ; la fonction serveur refuse
//  elle-même tout Kasten changé entre la lecture et l'écriture ; trace au
//  Verlauf ; retour par `--wiederherstellen=<ts> --anwenden`.
//
//  LES DROITS. La porte SQL des deux mondes parle en `postgres`, sans JWT :
//  `authorize('plan.write')` dirait non. Les claims sont donc posés en tête
//  de session (`request.jwt.claims`, rôle `administrator`, qui porte
//  plan.write dans role_permissions), sous les DEUX formes que les deux
//  versions vivantes d'`authorize` lisent (`user_role` au staging mesuré le
//  24.10, `user_roles` depuis p9g).
//
//  USAGE
//    node scripts/dispo/woche-ersetzen-tabellen.mjs --welt=staging --montag=26.10 --klassor="<xlsx>"
//    node scripts/dispo/woche-ersetzen-tabellen.mjs --welt=prod --montag=26.10 --klassor="<xlsx>" --anwenden
//    node scripts/dispo/woche-ersetzen-tabellen.mjs --welt=prod --wiederherstellen=<ts> [--anwenden]
//
//  Codes de sortie : 0 plan imprimé ou écriture réussie ; 1 le monde a bougé
//  ou une écriture a échoué ; 2 arguments, accès ou classeur en cause, rien
//  n'est touché.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname } from "node:path";
import * as XLSX from "xlsx";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
//  T44 · eventlog (16.11.2026, M6 me9p) : la trace ne s'écrit plus dans le texte de
//  state:eventlog (invisible pour l'app quand read_from.verlauf = tables, R6) ; elle
//  passe par verlaufAnhaengen (le cadre des réparations) : profil nommé, essai à
//  blanc AVANT, trace APRÈS, sinon fichier de secours et rc 1.
import { verlaufAnhaengen, verlaufPorte, verlaufProbe, akteurPruefen, Ende as RahmenEnde } from "../reparatur/_rahmen.mjs";
import { secoursSchreiben } from "../lib/verlaufSecours.mjs";
import { namenAnwenden, namenZuordnen, sidsUebernehmen, wocheZaehlen, schichtenVergleich, alleNamenAufloesen, namenTabellenAusZeilen, IMPORT_KONFIG_SQL, READ_FROM_SQL, gProjektnrAusReadFrom, DISPO_G_PROJEKTNR_KEY } from "../../src/lib/dispo/wocheErsetzenPlan.js";
import { artikelZuName, einheitlicherName } from "../../src/modules/material/materialName.js";
import { planStandStempeln } from "../../src/lib/planStand.js";
import { uid, clean } from "../../src/lib/format.js";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";   // T44.15 (16.11.2026) · QCM F8 : une Produktions-Sicherung liegt AUSSERHALB des Depots

const APP_STATE = "public.app_state";
const PHOTO_PREFIX = "backup:woche-ersetzen:";
const WERKZEUG = "woche-ersetzen-tabellen";
const REF_NAME = { prod: "production", staging: "staging" };
//  Les deux formes, parce que les deux versions d'`authorize` vivent (voir
//  l'en-tête). Le rôle est `administrator` : plan.write, plan.anlegen.
const CLAIMS = JSON.stringify({ user_role: "administrator", user_roles: ["administrator"] });

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
const argOf = (nom) => { const a = process.argv.slice(2).find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
const hatFlag = (nom) => process.argv.slice(2).includes(`--${nom}`);

async function lesen(welt, key) {
  const l = await sql(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
  if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}
async function schreiben(welt, key, value, version) {
  const l = await sql(welt, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien n'est écrasé.`);
}
async function anlegen(welt, key, value) {
  const l = await sql(welt, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
}
/** La fonction serveur, appelée comme l'app l'appelle — avec les claims posés
 *  dans la MÊME session (une requête de la porte SQL = une session ; mesuré le
 *  24.10 : le réglage tient d'une instruction à l'autre, `current_user`
 *  postgres). Le résultat jsonb revient en texte et se relit ici. */
async function rpc(welt, aufruf) {
  const l = await sql(welt, `select set_config('request.jwt.claims', ${sqlText(CLAIMS)}, false); select (${aufruf})::text as r;`);
  if (!Array.isArray(l) || l.length !== 1 || l[0].r == null) throw new Error(`la fonction serveur n'a rien rendu : ${aufruf.slice(0, 60)}…`);
  return JSON.parse(l[0].r);
}
const wocheLesen = (welt, tag) => rpc(welt, `public.plan_woche_lesen(${sqlText(tag)})`);
const wocheSchreibenRpc = (welt, tag, kompakt, gelesen) => rpc(welt,
  `public.plan_woche_schreiben(${sqlText(tag)}, ${sqlText(JSON.stringify(kompakt))}::jsonb, ${gelesen == null ? "null" : `${sqlText(JSON.stringify(gelesen))}::jsonb`})`);

/** Le lundi d'une étiquette JJ.MM-JJ.MM.AA. L'année écrite est celle du DIMANCHE :
 *  « 28.12-03.01.27 » commence en 2026 (KW 53, 26.12.2026). */
function montagAusTag(t) {
  const m = /^(\d{2})\.(\d{2})-\d{2}\.(\d{2})\.(\d{2})$/.exec(String(t));
  if (!m) return "";
  return `${2000 + Number(m[4]) - (Number(m[2]) > Number(m[3]) ? 1 : 0)}-${m[2]}-${m[1]}`;
}

/** L'ordre de `plan:index` est chronologique par lundi ; la KW 44 s'y range
 *  à sa place, jamais à la fin. */
function indexMitTag(tags, tag) {
  const montagVon = (t) => montagAusTag(t) || "9999-99-99";
  return [...new Set([...tags.map(String), tag])].sort((a, b) => montagVon(a).localeCompare(montagVon(b)));
}

async function wiederherstellen(welt, weltKurz, ts) {
  const key = `${PHOTO_PREFIX}${ts}`;
  const photo = await lesen(welt, key);
  if (!photo) { console.error(`REFUS : la photo ${key} n'est pas dans le monde « ${weltKurz} ».`); process.exit(2); }
  const p = jsonOderNull(photo.value);
  if (!p || !p.schluessel || !p.tabellen || !p.tabellen.tag) { console.error(`REFUS : ${key} ne porte pas \`schluessel\` et \`tabellen\`.`); process.exit(2); }
  if (!hatFlag("anwenden")) {
    console.log(`PLAN DE RETOUR depuis ${key} (rien n'est écrit, ajouter --anwenden) :`);
    for (const [k, v] of Object.entries(p.schluessel)) console.log(`  · ${k} reviendrait au contenu de la version ${v.version}${v.fehlte ? " (clé ABSENTE avant : elle serait remise à ce contenu, pas supprimée)" : ""}`);
    console.log(`  · tables : ${p.tabellen.tag} reviendrait à ${p.tabellen.woche ? "la semaine photographiée" : "une semaine VIDE (elle n'existait pas dans les tables)"}`);
    process.exit(0);
  }
  //  Les tables d'abord — elles font foi — puis les clés KV de la photo.
  const l = await wocheLesen(welt, p.tabellen.tag);
  const zielWoche = p.tabellen.woche || { tag: p.tabellen.tag, monday: p.tabellen.monday, blocks: [] };
  const r = await wocheSchreibenRpc(welt, p.tabellen.tag, zielWoche, l.gelesen);
  if (!r || r.ok !== true) { console.error(`REFUS du serveur au retour : ${r && r.code}. Rien d'autre n'est touché.`); process.exit(1); }
  console.log(`  · tables : ${p.tabellen.tag} remises (${p.tabellen.woche ? "semaine photographiée" : "semaine vide"})`);
  for (const [k, v] of Object.entries(p.schluessel)) {
    const jetzt = await lesen(welt, k);
    if (!jetzt) { console.error(`REFUS : ${k} n'existe plus.`); process.exit(1); }
    await schreiben(welt, k, typeof v.value === "string" ? v.value : JSON.stringify(v.value), jetzt.version);
    console.log(`  · ${k} remis`);
  }
  console.log(`Retour fait depuis ${key}.`);
  process.exit(0);
}

/** hf/1129b (M5 cka4) : comme woche-ersetzen.mjs — sans droit sur app_config, REFUS propre (rc 2) avant toute écriture. */
async function importKonfigLesen(sqlFn, welt) {
  try { return await sqlFn(welt, IMPORT_KONFIG_SQL); }
  catch (e) {
    let rolle = "?";
    try { const r = (await sqlFn(welt, "select current_user::text as rolle"))[0]; if (r && r.rolle) rolle = r.rolle; } catch { /* le nom reste « ? » */ }
    console.error(`REFUS : app_config illisible pour ${rolle} (${e && e.message ? e.message : e}). Rien n'est écrit.`);
    process.exit(2);
  }
}

async function main() {
  console.log(`argv : ${process.argv.slice(2).join(" ")}`);
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) { console.error("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut."); process.exit(2); }
  //  T44 · eventlog : écrire = un profil NOMMÉ (il porte la trace au Verlauf) ;
  //  refusé avant toute connexion, avant même la référence du .env.
  if (hatFlag("anwenden") && !argOf("wiederherstellen") && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(argOf("akteur"))) {
    console.error("REFUS : --akteur=<uuid> est obligatoire pour écrire (le profil qui porte l'écriture et sa trace au Verlauf, nommé). Rien n'est écrit.");
    process.exit(2);
  }
  const welt = REF_NAME[weltKurz];
  if (!refs[welt]) { console.error(`REFUS : aucune référence pour « ${welt} » dans le .env du dépôt.`); process.exit(2); }

  const zurueck = argOf("wiederherstellen");
  if (zurueck) return wiederherstellen(welt, weltKurz, zurueck);

  const montag = argOf("montag");
  if (!/^\d{2}\.\d{2}$/.test(montag)) { console.error("REFUS : --montag=JJ.MM (le lundi de la semaine, par ex. 26.10)."); process.exit(2); }
  const klassor = argOf("klassor");
  if (!klassor) { console.error("REFUS : --klassor=<chemin du classeur> est obligatoire."); process.exit(2); }

  //  ① LE CLASSEUR, lu avant de toucher au monde ; son heure s'imprime.
  let wb, mtime;
  try { mtime = statSync(klassor).mtime; wb = XLSX.read(readFileSync(klassor), { type: "buffer" }); }
  catch (e) { console.error(`REFUS : le classeur ne se lit pas : ${klassor}\n  ${e && e.message ? e.message : e}`); process.exit(2); }

  //  ② L'ÉTIQUETTE : lue dans l'index quand il la porte, sinon FABRIQUÉE de
  //     la seule forme que l'app connaît (JJ.MM-JJ.MM.AA) — la KW 44 n'est
  //     pas encore née, et c'est précisément le geste du jour que de la
  //     créer, comme l'écran la créerait.
  const index = await lesen(welt, "plan:index");
  if (!index) { console.error("REFUS : plan:index est absente de la base."); process.exit(2); }
  const idx = jsonOderNull(index.value);
  const tags = Array.isArray(idx) ? idx : (idx && Array.isArray(idx.tags) ? idx.tags : []);
  const treffer = tags.map(String).filter((x) => x.startsWith(`${montag}-`));
  if (treffer.length > 1) { console.error(`REFUS : ${treffer.length} étiquettes commencent par « ${montag}- » dans plan:index (${treffer.join(", ")}).`); process.exit(2); }
  let tag = treffer[0] || "";
  let tagNeu = false;
  if (!tag) {
    const [jj, mm] = montag.split(".").map(Number);
    const heuteJahr = new Date().getFullYear();
    const mo = new Date(Date.UTC(heuteJahr, mm - 1, jj));
    if (mo.getUTCDay() !== 1) { console.error(`REFUS : le ${montag}.${heuteJahr} n'est pas un lundi.`); process.exit(2); }
    const so = new Date(Date.UTC(heuteJahr, mm - 1, jj + 6));
    const dd = (d) => String(d.getUTCDate()).padStart(2, "0"), mz = (d) => String(d.getUTCMonth() + 1).padStart(2, "0");
    tag = `${dd(mo)}.${mz(mo)}-${dd(so)}.${mz(so)}.${String(so.getUTCFullYear()).slice(2)}`;
    tagNeu = true;
  }
  const m = /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})$/.exec(tag);
  if (!m) { console.error(`REFUS : l'étiquette « ${tag} » n'a pas la forme JJ.MM-JJ.MM.AA.`); process.exit(2); }
  const montagIso = montagAusTag(tag);
  const sonntag = new Date(Date.parse(montagIso) + 6 * 86400000).toISOString().slice(0, 10);

  //  dispo:g_projektnr_1211 : l'interrupteur du MONDE VISÉ (app_config.read_from,
  //  lecture seule) — AN, « Infrago G011513011 » remplit `pnr` du jour.
  const gProjektnr = gProjektnrAusReadFrom(await sql(welt, READ_FROM_SQL));
  console.log(`${DISPO_G_PROJEKTNR_KEY} : ${gProjektnr ? "an" : "aus"}`);
  const lese = dispoLesen(wb, { von: montagIso, bis: sonntag, gProjektnr });
  const wochen = (lese.wochen || []).filter((w) => w.montag === montagIso);
  if (wochen.length !== 1) { console.error(`REFUS : le classeur rend ${wochen.length} onglet(s) pour le lundi ${montagIso}. Rien n'est touché.`); process.exit(2); }
  const ausKlassor = wochen[0];

  //  ③ LES FICHES ET L'INVENTAIRE, lus dans le même monde : leurs règles
  //     sont les siennes. L'outil n'écrit ni l'un ni l'autre — jamais.
  const sdRoh = await lesen(welt, "app:stammdaten");
  const sd = jsonOderNull(sdRoh && sdRoh.value);
  const mitarbeiter = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : null;
  if (!mitarbeiter) { console.error("REFUS : app:stammdaten ne porte pas de liste `mitarbeiter`. Sans fiches, aucun nom ne peut être rattaché, et rien n'est touché."); process.exit(2); }
  const matRoh = await lesen(welt, "state:material");
  const inventar = (jsonOderNull(matRoh && matRoh.value) || {}).inventar || [];
  if (!inventar.length) { console.error("REFUS : state:material ne porte aucun article d'inventaire. Sans Lager, aucun matériel ne peut être rattaché, et rien n'est touché."); process.exit(2); }

  //  ④ LA SEMAINE TELLE QUE LE MONDE LA TIENT : les tables (qui font foi,
  //     avec leurs empreintes pour l'écriture), puis la copie KV.
  const amServer = await wocheLesen(welt, tag);
  const kvWoche = await lesen(welt, `plan:week:${tag}`);
  const alt = amServer && amServer.woche ? unpackWeek(amServer.woche)
    : (kvWoche ? unpackWeek(jsonOderNull(kvWoche.value) || {}) : { tag, monday: montagIso, blocks: [] });

  //  SAUVEGARDE FICHIER, écrite puis relue.
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const sicherung = sicherungZiel(`KW44-SAUVEGARDE-${weltKurz}-${ts}.json`);   // T44.15 · QCM F8 : hors du dépôt
  mkdirSync(dirname(sicherung), { recursive: true });
  writeFileSync(sicherung, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, tag,
    kv: kvWoche ? { version: kvWoche.version, value: kvWoche.value } : null,
    index: { version: index.version, value: index.value },
    tabellen: { woche: amServer ? amServer.woche : null, version: amServer ? amServer.version : null } }), "utf8");
  const relu = JSON.parse(readFileSync(sicherung, "utf8"));
  if ((relu.kv ? relu.kv.version : null) !== (kvWoche ? kvWoche.version : null)
    || JSON.stringify(relu.index.value) !== JSON.stringify(index.value)) { console.error("REFUS : la sauvegarde ne se relit pas à l'identique. Rien n'est touché."); process.exit(1); }

  //  ⑤ LE PLAN : le classeur, puis les exigences de l'app et de l'ordre.
  const neu = unpackWeek(packWeek(ausKlassor.week));
  if (!neu.monday) neu.monday = montagIso;
  if (!neu.tag) neu.tag = tag;
  const NT = namenTabellenAusZeilen(await importKonfigLesen(sql, welt));   /* NOMS-A : AUS = constantes ; EIN = app_config, ou erreur */ const entschieden = namenAnwenden(neu, NT.namenEntschieden);
  const aufgeloest = alleNamenAufloesen(neu, mitarbeiter, uid, { anlegen: false, tabellen: NT });
  if (aufgeloest.neueFiches.length) { console.error("REFUS : la passe des noms a voulu créer une fiche alors que l'ordre du 24.10 l'interdit. Rien n'est touché."); process.exit(1); }
  const namen = namenZuordnen(neu, mitarbeiter, NT);
  const sids = sidsUebernehmen(alt, neu);

  //  Le matériel, rattaché par l'autorité de la clause 555 — précédée des
  //  noms que le Proprietaire a DÉJÀ tranchés le 16.10 (« Rattache les 7 FA à FA
  //  Normal », « Rattache les 2 ATWS à ATWS Zollner »), gardés « pour les
  //  prochains classeurs » dans kw43-material-artikel.mjs. La clause 555
  //  les laisse exprès ambigus ; la décision, elle, est prise.
  const ENTSCHIEDENE_ARTIKEL = { "fa": "std-fa-normal", "atws": "std-atws-zollner" };
  const matZu = [], matOffen = [];
  for (const b of neu.blocks || []) for (const mm of b.mat || []) {
    if (!mm || !clean(mm.name)) continue;
    const beschlossen = ENTSCHIEDENE_ARTIKEL[clean(mm.name).toLowerCase()];
    const t = beschlossen && !mm.artikelId
      ? artikelZuName(mm.name, inventar, beschlossen)
      : artikelZuName(mm.name, inventar, mm.artikelId);
    if (t.artikel) {
      const nach = einheitlicherName(mm.name, t.artikel);
      matZu.push({ von: mm.name, nach, artikelId: t.artikel.id, weg: t.weg });
      mm.name = nach; mm.artikelId = t.artikel.id;
    } else {
      matOffen.push({ name: mm.name, kandidaten: (t.kandidaten || []).map((a) => clean(a.name)) });
    }
  }

  //  Wortlaut 410 ① : chaque Schicht changée est datée, contre la semaine
  //  que ce geste a LUE — ici celle du serveur (ou rien : semaine neuve).
  const gestempelt = planStandStempeln(alt, neu, { jetzt: new Date().toISOString(), von: "Dispo (Excel-Import)" }).woche;
  const kompakt = packWeek(unpackWeek(packWeek(gestempelt)));
  const vorher = wocheZaehlen(alt, true), nachher = wocheZaehlen(kompakt);
  const vergleich = schichtenVergleich(alt, unpackWeek(kompakt));

  console.log(`\nMONDE « ${weltKurz} » : semaine ${tag}${tagNeu ? " (NEUVE : absente de plan:index et des tables)" : ""} remplacée par l'onglet « ${ausKlassor.blatt} »`);
  console.log(`  classeur : ${klassor}, enregistré le ${mtime.toISOString()}`);
  console.log(`  lecture  : ${JSON.stringify(ausKlassor.statistik)}`);
  console.log(`  fiches mitarbeiter du monde : ${mitarbeiter.length} — l'outil n'en crée AUCUNE, la liste reste à ${mitarbeiter.length}`);
  console.log(`  avant    : ${vorher.kaesten} Kästen, ${vorher.schichten} Schichten, ${vorher.personen} affectations, ${vorher.material} matériels`);
  console.log(`  après    : ${nachher.kaesten} Kästen, ${nachher.schichten} Schichten, ${nachher.personen} affectations, ${nachher.material} matériels`);
  console.log(`  Baustellen après : ${nachher.baustellen.join(" · ")}`);
  console.log(`\n  NOMS TRANCHÉS par le Proprietaire (${entschieden.length} cases) :`);
  for (const n of entschieden) console.log(`    · Kasten ${n.bi}, jour ${n.d}, ${n.feld} : « ${n.von} » → « ${n.nach} »`);
  const nachArt = (a) => namen.filter((n) => n.art === a);
  const zaehl = (a) => nachArt(a).length;
  console.log(`\n  NOMS RATTACHÉS À LEUR FICHE (${zaehl("gleich")} égaux, ${zaehl("umgestellt")} réordonnés, ${zaehl("schon-entschieden")} déjà tranchés) :`);
  for (const n of [...nachArt("gleich"), ...nachArt("umgestellt"), ...nachArt("schon-entschieden")])
    console.log(`    · ${n.art.padEnd(17)} « ${n.roh} » → « ${n.nach} » (${n.maId}) × ${n.zellen}`);
  console.log(`\n  NOMS INCOMPLETS RELIÉS À LEUR SEULE FICHE PROCHE (${aufgeloest.verknuepft.length}) :`);
  for (const v of aufgeloest.verknuepft) console.log(`    · « ${v.roh} » → « ${v.nach} » (${v.maId}) × ${v.zellen}`);
  const offen = [...nachArt("unbekannt"), ...nachArt("mehrdeutig")];
  console.log(`\n  NOMS SANS FICHE, écrits tels que le classeur les porte, à trancher par le Proprietaire — AUCUNE fiche créée (${offen.length}) :`);
  for (const n of offen) console.log(`    ! ${n.art.padEnd(10)} « ${n.roh} » × ${n.zellen}${n.kandidaten.length ? `   fiches proches : ${n.kandidaten.join(" ; ")}` : "   aucune fiche proche"}`);
  console.log(`\n  MATÉRIEL RATTACHÉ AU LAGER (${matZu.length} lignes) :`);
  const matCompte = {};
  for (const u of matZu) { const c = `« ${u.von} » → « ${u.nach} » (${u.artikelId}, ${u.weg})`; matCompte[c] = (matCompte[c] || 0) + 1; }
  for (const [c, n] of Object.entries(matCompte)) console.log(`    · ${n}× ${c}`);
  console.log(`  MATÉRIEL LAISSÉ TEL QUEL, à trancher par le Proprietaire (${matOffen.length} lignes) :`);
  const matOffenCompte = {};
  for (const g of matOffen) { const c = `« ${g.name} »${g.kandidaten.length ? ` — candidats : ${g.kandidaten.join(" ; ")}` : " — aucun article proche"}`; matOffenCompte[c] = (matOffenCompte[c] || 0) + 1; }
  for (const [c, n] of Object.entries(matOffenCompte)) console.log(`    ! ${n}× ${c}`);
  console.log(`\n  sid gardés : ${sids.behalten.length} ; ambigus (sid neuf) : ${sids.mehrdeutig.length}`);
  console.log(`  Schichten qui DISPARAISSENT (${vergleich.weg.length}) :`);
  for (const k of vergleich.weg) console.log(`    − ${k}`);
  console.log(`  Schichten qui ARRIVENT (${vergleich.neu.length}) :`);
  for (const k of vergleich.neu) console.log(`    + ${k}`);
  for (const a of ausKlassor.absenzen || []) console.log(`  ABSENCE lue (montrée, jamais écrite dans le plan) : ${a.roh}`);
  console.log(`  sauvegarde fichier : ${sicherung}`);
  console.log(`  AUCUNE cloche ne part de cette écriture ; l'envoi aux Mitarbeiter reste le bouton « Plan an alle senden » de l'Einsatzleiter.`);

  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); process.exit(0); }

  //  ⑥ LA PHOTO dans la base, relue, puis l'écriture.
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  //  T44 · eventlog : le profil nommé, puis la trace éprouvée à blanc (annulée)
  //  AVANT la photo et toute écriture.
  let akteurId;
  try { akteurId = await akteurPruefen(verlaufPorte(sql, welt), argOf("akteur").toLowerCase()); }
  catch (e) { if (e instanceof RahmenEnde) { console.error(e.message); process.exit(e.code || 2); } throw e; }
  const spur = verlaufEintrag({ aktion: "plan_woche_ersetzt", ref: { tags: [tag], datei: klassor.split(/[\\/]/).pop() },
    details: `${tag} posée depuis l'onglet ${ausKlassor.blatt} : ${vorher.kaesten} → ${nachher.kaesten} Kästen, ${vorher.schichten} → ${nachher.schichten} Schichten ; ${matZu.length} matériels rattachés au Lager, ${matOffen.length} laissés ; aucune fiche créée ; photo ${photoKey}`,
    grund: argOf("grund") || "Ordre du Proprietaire du 24.10.2026", vorher: `${tag}:${vorher.kaesten}`, nachher: `${tag}:${nachher.kaesten}` });
  const vp = await verlaufProbe(verlaufPorte(sql, welt), akteurId, [spur]);
  if (!vp.ok) { console.error(`REFUS : la trace serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}\n  Rien n'est écrit.`); process.exit(2); }
  console.log("  essai à blanc de la trace (verlauf_anhaengen, annulé) : acceptée");
  await anlegen(welt, photoKey, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, werkzeug: WERKZEUG,
    grund: argOf("grund") || "Ordre du Proprietaire du 24.10.2026 : la KW 44 remplacée par l'onglet du classeur Dispo (9)", tags: [tag],
    schluessel: { "plan:index": { value: index.value, version: index.version },
      ...(kvWoche ? { [`plan:week:${tag}`]: { value: kvWoche.value, version: kvWoche.version } } : {}) },
    tabellen: { tag, monday: montagIso, woche: amServer ? amServer.woche : null } }));
  const rp = jsonOderNull((await lesen(welt, photoKey) || {}).value);
  if (!rp || !rp.schluessel || !rp.tabellen) { console.error(`REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`); process.exit(1); }
  console.log(`\nPhoto ${photoKey} écrite ET relue.`);

  //  LES TABLES D'ABORD (elles font foi) : la fonction serveur juge
  //  elle-même, Kasten par Kasten, avec les empreintes de NOTRE lecture.
  const r = await wocheSchreibenRpc(welt, tag, kompakt, amServer ? amServer.gelesen : null);
  if (!r || r.ok !== true) { console.error(`REFUS du serveur (${(r && r.code) || "inconnu"}) : la semaine a bougé entre la lecture et l'écriture. Rien n'est écrit — relancer l'outil.`); process.exit(1); }
  console.log(`  · tables : ${tag} écrite par plan_woche_schreiben (version ${r.version})`);

  //  PUIS LA COPIE KV de l'état rendu par le serveur (le geste de `kvKopie`),
  //  et l'index qui porte la navigation.
  const kvNeu = JSON.stringify(r.woche || kompakt);
  if (kvWoche) await schreiben(welt, `plan:week:${tag}`, kvNeu, kvWoche.version);
  else await anlegen(welt, `plan:week:${tag}`, kvNeu);
  console.log(`  · plan:week:${tag} ${kvWoche ? "remplacée" : "créée"} (copie KV de l'état du serveur)`);
  if (!tags.map(String).includes(tag)) {
    await schreiben(welt, "plan:index", JSON.stringify(indexMitTag(tags, tag)), index.version);
    console.log(`  · plan:index : « ${tag} » ajouté à sa place chronologique`);
  }

  //  T44 · eventlog : la trace au Verlauf par la porte de l'app (verlauf_anhaengen,
  //  relue dans event_log) ; un échec garde la trace COMPLÈTE au fichier de secours,
  //  et l'outil finit en rc 1 après la relecture et le rapport.
  let spurFehler = null;
  try { await verlaufAnhaengen(verlaufPorte(sql, welt), akteurId, spur, { schonGetan: `La semaine ${tag} EST écrite. Photo ${photoKey}.` }); }
  catch (e) {
    spurFehler = e && e.message ? e.message : String(e);
    try { secoursSchreiben({ weltKurz, ts, werkzeug: WERKZEUG, akteur: akteurId, photo: photoKey, fehler: spurFehler, spuren: [spur] }); }
    catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}). Trace attendue : ${spur.id} ${spur.aktion}`); }
  }

  //  RELECTURE : la semaine telle que le serveur la rend désormais.
  const nachLesen = await wocheLesen(welt, tag);
  const kontrolle = wocheZaehlen(nachLesen && nachLesen.woche ? nachLesen.woche : {});
  const sdNachher = jsonOderNull((await lesen(welt, "app:stammdaten") || {}).value);
  console.log(`  relu au serveur : ${kontrolle.kaesten} Kästen, ${kontrolle.schichten} Schichten, ${kontrolle.personen} affectations, ${kontrolle.material} matériels`);
  console.log(`  fiches mitarbeiter après : ${sdNachher && Array.isArray(sdNachher.mitarbeiter) ? sdNachher.mitarbeiter.length : "?"} (inchangé, l'outil n'y touche pas)`);
  const rapport = sicherungZiel(`KW44-ERSETZT-${weltKurz}-${ts}.json`);   // T44.15 · QCM F8 : hors du dépôt
  writeFileSync(rapport, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, tag, photo: photoKey,
    vorher, nachher, kontrolle, entschieden, namen, verknuepft: aufgeloest.verknuepft, offen, matZu, matOffen, sids, vergleich,
    absenzen: ausKlassor.absenzen || [],
    rueckweg: `node scripts/dispo/woche-ersetzen-tabellen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden` }, null, 2), "utf8");
  console.log(`\nFait. Rapport : ${rapport}`);
  console.log(`Retour possible : node scripts/dispo/woche-ersetzen-tabellen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`);
  if (spurFehler) { console.error(`ÉCHEC : la semaine ${tag} EST écrite, mais sa trace au Verlauf manque (fichier de secours ci-dessus).`); process.exit(1); }
  process.exit(0);
}

main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
