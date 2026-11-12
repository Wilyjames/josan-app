// ============================================================
//  LES PAS 3 ET 4 DE LA CLAUSE 377 — VIDER LES DEUX SEMAINES, PUIS Y ÉCRIRE
//  LE CLASSEUR.
//
//  L'ORDRE, ET CE QU'IL COÛTE, DIT AVANT LE CODE.
//
//  le propriétaire a vu les chiffres et a tranché : « Supprimer et importer quand
//  même ». La production portait, au moment de la sauvegarde, 60 Kästen et
//  132 personnes pour la semaine du 05.10, et 4 Kästen pour celle du 12.10 ;
//  le classeur en apporte 20 et 7. Cet outil remplace donc 64 Kästen par 27,
//  et le statut « Storniert » de FSG(NW) sur six jours disparaît. Ce n'est pas
//  un effet de bord : c'est l'ordre, et la sauvegarde du pas 1 existe pour
//  qu'il soit réversible.
//
//  LE PATRON N'EST PAS INVENTÉ. Il est repris de l'outil qui a défait l'import
//  du 16.09 en production (`scripts/v10/balayage/excel-import-zuruecknehmen.mjs`),
//  éprouvé sur ce geste exact :
//    · DEUX TEMPS : sans `--anwenden`, rien n'est écrit, et le plan s'imprime ;
//    · `--welt=prod|staging` OBLIGATOIRE, jamais de monde par défaut ;
//    · REFUS si le monde n'est plus celui de la sauvegarde : la version de
//      chaque clé est comparée, et une seule divergence arrête tout. Quelqu'un
//      a pu planifier entre la lecture et l'écriture ;
//    · PHOTO AVANT ÉCRITURE : `backup:kw41-42-ersetzen:<ts>` porte la valeur ET
//      la version de chaque clé réécrite, insérée puis RELUE dans la base avant
//      la première écriture. Une photo qu'on n'a pas relue n'est pas une photo ;
//    · COMPARE-AND-SWAP sur chaque clé : la version doit être encore celle
//      qu'on a lue, sinon l'écriture échoue au lieu d'écraser ;
//    · TRACE AU VERLAUF, dans la forme exacte de `logEreignis` ;
//    · RETOUR : `--welt=<monde> --wiederherstellen=<ts>`.
//
//  CE QU'IL NE TOUCHE PAS : `plan:index` (les étiquettes restent, comme après
//  « Gesamte Einsatzplanung entfernen »), `state:eventlog` autrement qu'en y
//  AJOUTANT la trace, et aucune autre semaine.
//
//  POURQUOI VIDER PUIS ÉCRIRE, ET NON FUSIONNER. `dispoZusammenfuehren` ne
//  duplique pas et n'écrase pas une correction humaine — c'est la bonne porte
//  pour un RÉimport. Mais l'ordre est de remplacer, et une fusion sur 60 Kästen
//  dont les noms ne recoupent pas ceux du classeur poserait des Kästen à CÔTÉ
//  des anciens : la semaine serait doublée, ce que le §3 bis de la procédure
//  nomme comme le risque initial. Vider puis écrire est donc le geste FIDÈLE à
//  l'ordre, et le plus lisible à relire.
//
//  LA FORME ÉCRITE EST CELLE DE LA MAISON. La base garde le produit de
//  `packWeek`, et l'écran fait l'aller-retour `packWeek(unpackWeek(packWeek))`
//  (`loadFile`, `writeWeek`). On fait le même, pour que ce qui entre soit
//  exactement ce que l'écran aurait écrit — et non une forme voisine qui
//  passerait les bancs et casserait un affichage.
//
//  USAGE
//    node scripts/dispo/kw41-42-ersetzen.mjs --welt=prod --sauvegarde=<fichier>
//    node scripts/dispo/kw41-42-ersetzen.mjs --welt=prod --sauvegarde=<fichier> --anwenden
//    node scripts/dispo/kw41-42-ersetzen.mjs --welt=prod --wiederherstellen=<ts>
//
//  Codes de sortie : 0 le plan est imprimé ou l'écriture a réussi ; 1 le monde
//  a bougé, ou une écriture a échoué ; 2 les arguments, l'accès ou le classeur
//  sont en cause et rien n'a été touché.
// ============================================================
import { historischGesperrt } from "../lib/historisch.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as XLSX from "xlsx";
import { readdirSync } from "node:fs";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";   // QCM F8 (Inhaber 30.10.2026) : eine Produktions-Sicherung liegt AUSSERHALB des Depots
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";

const APP_STATE = "public.app_state";
const PHOTO_PREFIX = "backup:kw41-42-ersetzen:";
const WERKZEUG = "kw41-42-ersetzen";
const KLASSOR_PAR_DEFAUT = "C:/Users/wilfr/Downloads/Einsatzplanung Dispo 2026 (3).xlsx";
const FENSTER = { von: "2026-10-05", bis: "2026-10-18" };
const REF_NAME = { prod: "production", staging: "staging" };

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => {
  if (v == null) return null;
  if (typeof v === "object") return v;
  try { return JSON.parse(v); } catch { return null; }
};
const argOf = (nom) => {
  const a = process.argv.slice(2).find((x) => x.startsWith(`--${nom}=`));
  return a ? a.slice(nom.length + 3) : "";
};
const hatFlag = (nom) => process.argv.slice(2).includes(`--${nom}`);

async function lesen(welt, key) {
  const l = await sql(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
  if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible : l'API n'a pas rendu de lignes`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}
async function schreiben(welt, key, value, version) {
  const l = await sql(welt,
    `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1)
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base — quelqu'un a écrit entre-temps. L'outil s'arrête ; relire sans drapeau, ou revenir par --wiederherstellen.`);
}
async function anlegen(welt, key, value) {
  const l = await sql(welt,
    `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
}

/** Le compte des deux grandeurs, sur une semaine COMPACTE. */
function zaehlen(kompakt) {
  const w = unpackWeek(kompakt || {});
  const blocks = (w && w.blocks) || [];
  const zeilen = new Set();
  let ohne = 0, personen = 0, material = 0, mitId = 0;
  for (const b of blocks) {
    const z = String((b && b.zeile) || "").trim();
    if (z) zeilen.add(z); else ohne += 1;
    let id = false;
    for (const p of (b && b.pers) || []) for (const x of (p && p.perDay) || []) {
      if (String((x && x.gemeldet) || "").trim() || String((x && x.abgerechnet) || "").trim()) personen += 1;
      if (String((x && x.maId) || "").trim() || String((x && x.abMaId) || "").trim()) id = true;
    }
    if (id) mitId += 1;
    material += ((b && b.mat) || []).filter((m) => String((m && m.name) || "").trim()).length;
  }
  return { kaesten: blocks.length, zeilen: zeilen.size + ohne, personen, material, kaestenMitIdentifikator: mitId };
}

// ------------------------------------------------------------
//  LE RETOUR, écrit AVANT l'aller : on ne part pas sans savoir rentrer.
// ------------------------------------------------------------
async function wiederherstellen(welt, ts) {
  const key = `${PHOTO_PREFIX}${ts}`;
  const photo = await lesen(welt, key);
  if (!photo) { console.error(`REFUS : la photo ${key} n'est pas dans le monde « ${welt} ».`); process.exit(2); }
  const p = jsonOderNull(photo.value);
  const schluessel = (p && p.schluessel) || null;
  if (!schluessel) { console.error(`REFUS : ${key} ne porte pas de table \`schluessel\`.`); process.exit(2); }
  if (!hatFlag("anwenden")) {
    console.log(`PLAN DE RETOUR depuis ${key} (rien n'est écrit, ajouter --anwenden) :`);
    for (const [k, v] of Object.entries(schluessel)) console.log(`  · ${k} reviendrait à la version ${v.version}`);
    process.exit(0);
  }
  for (const [k, v] of Object.entries(schluessel)) {
    const jetzt = await lesen(welt, k);
    if (!jetzt) { console.error(`REFUS : ${k} n'existe plus. Retour interrompu, rien d'autre n'est touché.`); process.exit(1); }
    await schreiben(welt, k, typeof v.value === "string" ? v.value : JSON.stringify(v.value), jetzt.version);
    console.log(`  · ${k} remis`);
  }
  console.log(`Retour fait depuis ${key}.`);
  process.exit(0);
}

async function main() {
  const welt = argOf("welt");
  if (!["prod", "staging"].includes(welt)) {
    console.error([
      "REFUS : le monde est obligatoire et sans valeur par défaut.",
      "  --welt=prod   ou   --welt=staging",
    ].join("\n"));
    process.exit(2);
  }
  const weltName = REF_NAME[welt];
  if (!refs[weltName]) {
    console.error(`REFUS : aucune référence pour « ${weltName} » — le .env du dépôt ne la porte pas.`);
    process.exit(2);
  }

  const zurueck = argOf("wiederherstellen");
  if (zurueck) return wiederherstellen(weltName, zurueck);

  const sauvegardePfad = argOf("sauvegarde");
  if (!sauvegardePfad) {
    console.error([
      "REFUS : la sauvegarde du pas 1 est obligatoire.",
      "  --sauvegarde=<$JOSAN_SICHERUNG_DIR/CLAUSE-377-SAUVEGARDE-prod-....json>",   // QCM F8 : hors du dépôt (scripts/lib/sicherungAblage.mjs)
      "  Elle n'est pas un confort : c'est elle qui porte les VERSIONS lues, et",
      "  c'est en les comparant qu'on sait si quelqu'un a planifié depuis.",
    ].join("\n"));
    process.exit(2);
  }
  let sauvegarde;
  try { sauvegarde = JSON.parse(readFileSync(sauvegardePfad, "utf8")); }
  catch (e) { console.error(`REFUS : la sauvegarde ne se lit pas.\n  ${sauvegardePfad}\n  ${e && e.message ? e.message : e}`); process.exit(2); }
  if (sauvegarde.welt !== welt) {
    console.error(`REFUS : la sauvegarde a été prise sur « ${sauvegarde.welt} » et on écrit sur « ${welt} ». Une photo d'un autre monde ne protège rien.`);
    process.exit(2);
  }
  const gesichert = (sauvegarde.wochen || []).filter((w) => w.tag);
  if (gesichert.length !== 2) {
    console.error(`REFUS : la sauvegarde porte ${gesichert.length} semaine(s) au lieu de deux.`);
    process.exit(2);
  }

  //  ① LE CLASSEUR, LU AVANT DE TOUCHER AU MONDE. S'il ne se lit pas, rien
  //     n'est vidé : une semaine vidée sans rien à y remettre est le pire des
  //     deux états.
  // ------------------------------------------------------------
  //  07.10.2026 · Wortlaut 414 — « Excel fait foi, vécu gardé ». La décision
  //  de le propriétaire n'est plus « vider puis écrire le classeur » mais la FUSION
  //  calculée à blanc par scripts/dispo-fusion-kw41-42.mjs sur la sauvegarde
  //  du pas 1. Avec `--fusion=<dossier>`, ce qui s'écrit est ce que ce dossier
  //  porte (woche-*.json : { key, basisVersion, week }), et rien d'autre ; le
  //  classeur n'est pas relu ici. La `basisVersion` de chaque semaine doit
  //  être la version de la sauvegarde : une fusion calculée sur un autre état
  //  de la base n'écrit rien. Tout le reste (photo relue, compare-and-swap,
  //  trace, chemin de retour) est inchangé.
  // ------------------------------------------------------------
  const fusionDir = argOf("fusion");
  const neu = new Map();
  if (fusionDir) {
    let dateien = [];
    try { dateien = readdirSync(fusionDir).filter((f) => /^woche-.*\.json$/.test(f)); }
    catch (e) { console.error(`REFUS : le dossier de la fusion ne se lit pas.\n  ${fusionDir}\n  ${e && e.message ? e.message : e}`); process.exit(2); }
    for (const f of dateien) {
      let roh;
      try { roh = JSON.parse(readFileSync(resolve(fusionDir, f), "utf8")); }
      catch (e) { console.error(`REFUS : ${f} ne se lit pas : ${e && e.message ? e.message : e}`); process.exit(2); }
      const tagAusKey = String(roh.key || "").replace(/^plan:week:/, "");
      const m = /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})$/.exec(tagAusKey);
      if (!m || !roh.week) { console.error(`REFUS : ${f} ne porte pas une clé plan:week:JJ.MM-JJ.MM.AA et une semaine.`); process.exit(2); }
      const montag = `20${m[3]}-${m[2]}-${m[1]}`;
      const kompakt = packWeek(unpackWeek(roh.week));
      neu.set(montag, { montag, blatt: `Fusion « Excel fait foi, vécu gardé » (${f})`, kompakt, basisVersion: roh.basisVersion });
    }
    if (neu.size !== 2) {
      console.error(`REFUS : le dossier de la fusion rend ${neu.size} semaine(s) au lieu de deux.`);
      process.exit(2);
    }
  } else {
    const klassor = argOf("klassor") || KLASSOR_PAR_DEFAUT;
    let lese;
    try {
      lese = dispoLesen(XLSX.read(readFileSync(klassor), { type: "buffer" }), FENSTER);
    } catch (e) {
      console.error(`REFUS : le classeur n'a pas pu être lu, donc rien n'est vidé.\n  ${klassor}\n  ${e && e.message ? e.message : e}`);
      process.exit(2);
    }
    for (const w of lese.wochen || []) {
      const kompakt = packWeek(unpackWeek(packWeek(w.week)));
      neu.set(String(w.montag || ""), { montag: w.montag, blatt: w.blatt, kompakt });
    }
    if (neu.size !== 2) {
      console.error(`REFUS : le classeur rend ${neu.size} semaine(s) dans la fenêtre ${FENSTER.von}..${FENSTER.bis} au lieu de deux.`);
      process.exit(2);
    }
  }

  //  ② LE MONDE EST-IL ENCORE CELUI DE LA SAUVEGARDE ?
  const plan = [];
  for (const g of gesichert) {
    const key = g.key || `plan:week:${g.tag}`;
    const jetzt = await lesen(weltName, key);
    if (!jetzt) { console.error(`REFUS : ${key} n'est plus dans la base.`); process.exit(1); }
    if (Number(jetzt.version) !== Number(g.version)) {
      console.error([
        `REFUS : ${key} est passée de la version ${g.version} à ${jetzt.version}.`,
        "  Quelqu'un a planifié depuis la sauvegarde. Rien n'est écrit : reprendre",
        "  le pas 1 (une sauvegarde fraîche), relire le pas 2, et seulement alors",
        "  relancer. Écrire par-dessus effacerait un travail qu'on n'a pas vu.",
      ].join("\n"));
      process.exit(1);
    }
    //  L'ÉTIQUETTE ET LE LUNDI NE S'ÉCRIVENT PAS PAREIL, et l'appariement se
    //  fait sur le FAIT, pas sur l'ordre des deux listes. Une étiquette
    //  « 05.10-11.10.26 » porte son lundi en tête, jour puis mois ;
    //  `dispoLesen` rend « 2026-10-05 ». On convertit, et l'année vient de
    //  l'étiquette elle-même (ses deux derniers caractères) plutôt que d'être
    //  supposée : un import de janvier sur une étiquette de décembre serait
    //  invisible autrement.
    const m = /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})$/.exec(g.tag);
    if (!m) {
      console.error(`REFUS : l'étiquette « ${g.tag} » n'a pas la forme JJ.MM-JJ.MM.AA. Rien n'est écrit.`);
      process.exit(1);
    }
    const montagIso = `20${m[3]}-${m[2]}-${m[1]}`;
    const ausKlassor = [...neu.values()].find((n) => String(n.montag || "") === montagIso);
    if (!ausKlassor) {
      console.error([
        `REFUS : aucune semaine du classeur n'a le lundi ${montagIso} (étiquette ${g.tag}).`,
        `  Le classeur rend : ${[...neu.values()].map((n) => n.montag).join(", ")}.`,
        "  Rien n'est écrit : écrire la mauvaise semaine dans la mauvaise clé est",
        "  la seule faute que la sauvegarde ne rattraperait pas d'elle-même.",
      ].join("\n"));
      process.exit(1);
    }
    if (fusionDir && Number(ausKlassor.basisVersion) !== Number(g.version)) {
      console.error([
        `REFUS : la fusion de ${g.tag} a été calculée sur la version ${ausKlassor.basisVersion}, la sauvegarde porte la ${g.version}.`,
        "  Rejouer la fusion sur la sauvegarde fraîche avant d'écrire. Rien n'est écrit.",
      ].join("\n"));
      process.exit(1);
    }
    plan.push({ key, tag: g.tag, version: jetzt.version, vorher: zaehlen(jsonOderNull(jetzt.value)), nachher: zaehlen(ausKlassor.kompakt), kompakt: ausKlassor.kompakt, blatt: ausKlassor.blatt, rohJetzt: jetzt.value });
  }

  //  ③ LE PLAN, IMPRIMÉ. Sans --anwenden, on s'arrête ici.
  console.log(`MONDE « ${welt} » — plan ${fusionDir ? "de FUSION (Excel fait foi, vécu gardé)" : "de remplacement"} des deux semaines :`);
  for (const p of plan) {
    console.log(`  · ${p.key} (version ${p.version})`);
    console.log(`      avant  : ${p.vorher.kaesten} Kästen, ${p.vorher.zeilen} lignes, ${p.vorher.personen} personnes, ${p.vorher.material} matériels, ${p.vorher.kaestenMitIdentifikator} avec identifiant`);
    console.log(`      après  : ${p.nachher.kaesten} Kästen, ${p.nachher.zeilen} lignes, ${p.nachher.personen} personnes, ${p.nachher.material} matériels   (onglet « ${p.blatt} »)`);
    const perte = p.vorher.kaesten - p.nachher.kaesten;
    if (perte > 0) console.log(`      PERTE  : ${perte} Kästen et ${Math.max(0, p.vorher.personen - p.nachher.personen)} personnes ne seront plus là`);
  }
  if (!hatFlag("anwenden")) {
    console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer.");
    process.exit(0);
  }

  //  ④ LA PHOTO, INSÉRÉE PUIS RELUE, AVANT LA PREMIÈRE ÉCRITURE.
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const photo = {
    am: new Date().toISOString(), welt, werkzeug: WERKZEUG,
    grund: fusionDir
      ? "Wortlaut 414 — le propriétaire : « Excel fait foi, vécu gardé », « Oui, écris-la » ; fusion calculée à blanc sur la sauvegarde du pas 1"
      : "Wortlaut 377 — le propriétaire : supprimer et importer quand même, après avoir vu 64 Kästen contre 27",
    tags: plan.map((p) => p.tag),
    schluessel: Object.fromEntries(plan.map((p) => [p.key, { value: p.rohJetzt, version: p.version }])),
  };
  await anlegen(weltName, photoKey, JSON.stringify(photo));
  const relue = await lesen(weltName, photoKey);
  const rp = jsonOderNull(relue && relue.value);
  if (!rp || !rp.schluessel || Object.keys(rp.schluessel).length !== plan.length) {
    console.error(`REFUS : la photo ${photoKey} a été insérée mais ne se relit pas complètement. AUCUNE écriture n'a eu lieu.`);
    process.exit(1);
  }
  console.log(`\nPhoto ${photoKey} écrite ET relue (${Object.keys(rp.schluessel).length} clés).`);

  //  ⑤ L'ÉCRITURE, clé par clé, en compare-and-swap.
  const fait = [];
  for (const p of plan) {
    try {
      await schreiben(weltName, p.key, JSON.stringify(p.kompakt), p.version);
      fait.push(p.key);
      console.log(`  · ${p.key} remplacée`);
    } catch (e) {
      console.error(`\nÉCHEC sur ${p.key} : ${e && e.message ? e.message : e}`);
      console.error(`  ${fait.length} clé(s) déjà écrite(s) : ${fait.join(", ") || "aucune"}.`);
      console.error(`  Retour : node scripts/dispo/kw41-42-ersetzen.mjs --welt=${welt} --wiederherstellen=${ts} --anwenden`);
      process.exit(1);
    }
  }

  //  ⑥ LA TRACE. Son absence ne défait pas l'écriture, mais elle se DIT.
  try {
    const log = await lesen(weltName, EVENTLOG_KEY);
    if (!log) console.log(`ATTENTION — ${EVENTLOG_KEY} est ABSENTE : la trace n'a pas pu être posée.`);
    else {
      const eintrag = verlaufEintrag({
        aktion: "plan_woche_ersetzt",
        ref: { tags: plan.map((p) => p.tag) },
        details: plan.map((p) => `${p.tag} : ${p.vorher.kaesten} → ${p.nachher.kaesten} Kästen`).join(" ; "),
        grund: fusionDir ? "Wortlaut 414 — « Excel fait foi, vécu gardé », ordre de le propriétaire du 07.10.2026" : "Wortlaut 377 — ordre de le propriétaire du 07.10.2026",
        vorher: plan.map((p) => `${p.tag}:${p.vorher.kaesten}`).join(","),
        nachher: plan.map((p) => `${p.tag}:${p.nachher.kaesten}`).join(","),
      });
      const { neu: log2, ueberlauf } = eventlogAnhaengen(Array.isArray(jsonOderNull(log.value)) ? jsonOderNull(log.value) : [], eintrag);
      if (ueberlauf.length) console.log(`NOTE : ${ueberlauf.length} entrée(s) sortent de la fenêtre vive du journal ; elles ne sont pas archivées.`);
      await schreiben(weltName, EVENTLOG_KEY, JSON.stringify(log2), log.version);
      console.log("  · trace posée au Verlauf");
    }
  } catch (e) {
    console.log(`ATTENTION — la trace au Verlauf a échoué (${e && e.message ? e.message : e}). Les deux semaines SONT écrites ; seule la trace manque.`);
  }

  const rapport = sicherungZiel(`CLAUSE-377-ERSETZT-${welt}-${ts}.json`);   // QCM F8 : hors du dépôt
  mkdirSync(dirname(rapport), { recursive: true });
  writeFileSync(rapport, JSON.stringify({
    am: new Date().toISOString(), welt, werkzeug: WERKZEUG, photo: photoKey,
    wochen: plan.map((p) => ({ tag: p.tag, vonVersion: p.version, vorher: p.vorher, nachher: p.nachher, blatt: p.blatt })),
    rueckweg: `node scripts/dispo/kw41-42-ersetzen.mjs --welt=${welt} --wiederherstellen=${ts} --anwenden`,
  }, null, 2), "utf8");
  console.log(`\nFait. Rapport : ${rapport}`);
  console.log(`Retour possible : node scripts/dispo/kw41-42-ersetzen.mjs --welt=${welt} --wiederherstellen=${ts} --anwenden`);
  process.exit(0);
}

historischGesperrt("kw41-42-ersetzen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
