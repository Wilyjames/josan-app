// ============================================================
//  SEPTEMBRE VIDÉ (06.11.2026) — UNE SEMAINE DU PLAN, OU CERTAINS DE SES
//  JOURS, VIDÉE PAR LE CHEMIN NORMAL. Outil frère de woche-ersetzen.mjs.
//
//  Ordre de Wilfrid, relayé par le coordinateur : « vider septembre dans
//  l'app », PAS le ramener au classeur. Jours : 01.09 → 30.09 (28-30.09
//  compris) ; octobre et novembre ne bougent pas. SEULEMENT LE PLAN : les
//  Kästen et les Schichten disparaissent de plan:week:<tag> ET des tables
//  plan_wochen / plan_bloecke (plan_woche_schreiben) ; state:ist, conf2, ln,
//  warueck, Tankbelege, Durchführung… restent tels quels, sans recalage ni
//  mise de côté. La forme vide est décidée dans src/lib/dispo/wocheLeeren.js
//  (sept jours : la semaine sans Kasten ; une partie : chaque Kasten garde son
//  rang, ses jours vidés deviennent des cases vides).
//
//  LE PATRON DE SÛRETÉ, celui de woche-ersetzen.mjs :
//    · argv imprimé, `--welt=prod|staging` obligatoire ;
//    · sans `--anwenden`, le plan s'imprime (avant → après par jour, ce que
//      portent les dimanches vidés, les clés dépendantes qui restent) ;
//    · `--anwenden` VERROUILLÉ dans le code (LEEREN_FREIGEGEBEN) jusqu'au
//      signal du coordinateur ;
//    · preuve que le rôle voit toute app_state ; ESSAI À BLANC côté serveur
//      (bloc DO annulé) ; sauvegarde fichier écrite puis relue ; PHOTO
//      backup:woche-ersetzen:<ts> insérée puis relue ; compare-and-swap ;
//      tables par plan_woche_schreiben ; trace « woche_geleert » au Verlauf ;
//    · `--pruefen=<ts>` relit (KV, tables, jours hors --tage) : 0 = 0 écart ;
//    · RETOUR par l'outil frère, même photo :
//        node scripts/dispo/woche-ersetzen.mjs --welt=… --wiederherstellen=<ts> [--probe|--anwenden]
//  Une semaine absente de plan:index ou du KV n'est PAS créée : c'est dit.
//  Jamais de DELETE : une semaine vide (ou des jours vides) s'ÉCRIT.
//
//  USAGE
//    node scripts/dispo/woche-leeren.mjs --welt=staging --montag=07.09
//    node scripts/dispo/woche-leeren.mjs --welt=staging --montag=31.08 --tage=1,2,3,4,5,6 [--anwenden]
//    node scripts/dispo/woche-leeren.mjs --welt=staging --pruefen=<ts>
//  Codes : 0 plan / écriture / 0 écart ; 1 le monde a bougé, un écart, une
//  écriture a échoué ; 2 arguments, accès, refus : rien n'est touché.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { unpackWeek } from "../../src/lib/woche.js";
import { ohneStand } from "../../src/lib/planStand.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { tageLesen, EINSATZ_FAMILIEN, PERSONEN_FAMILIEN, KASTEN_FAMILIEN, WERT_FAMILIEN } from "../../src/lib/dispo/wocheUmschluesseln.js";
import { wocheLeeren, tageZaehlen, tagInhalt, ausserhalbGleich, rohAbweichungen, ersterUnterschied } from "../../src/lib/dispo/wocheLeeren.js";
import { planTabellenSchreiben, planTabellenSaetze } from "./plan-tabellen.mjs";
import { appStateCas, appStateAnlegen, probeLaufen, sichtLesen, abweichungen } from "./woche-ersetzen.mjs";

//  Le seul déverrouillage de --anwenden : ce booléen, changé par un commit
//  au signal du coordinateur. (Le banc passe `freigabe` à main.)
export const LEEREN_FREIGEGEBEN = false;
const WERKZEUG = "woche-leeren";
const PHOTO_PREFIX = "backup:woche-ersetzen:";
const REF_NAME = { prod: "production", staging: "staging" };
const GRUND = "ordre de Wilfrid du 06.11.2026 : vider septembre dans l'app (le plan seulement)";
/** Ce qui reste tel quel : relu pour le dire, jamais écrit. */
export const ABHAENGIG = Object.freeze([...new Set([...EINSATZ_FAMILIEN, ...PERSONEN_FAMILIEN, "state:warueck", ...KASTEN_FAMILIEN, ...WERT_FAMILIEN])]);
const TAGNAME = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
class Ende extends Error { constructor(code, text) { super(text); this.code = code; } }
const halt = (code, text) => { throw new Ende(code, text); };

async function leeren(argv, { sqlTuer = null, freigabe = false } = {}) {
  const argOf = (nom) => { const a = argv.find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
  const hatFlag = (nom) => argv.includes(`--${nom}`);
  const pruefenTs = argOf("pruefen");
  if (pruefenTs && hatFlag("anwenden")) halt(2, "REFUS : --pruefen ne fait que lire ; --anwenden y est interdit. Rien n'est lu.");
  if (hatFlag("anwenden") && !(LEEREN_FREIGEGEBEN || freigabe)) halt(2, "REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (LEEREN_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) halt(2, "REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const welt = REF_NAME[weltKurz];
  const SQL = sqlTuer || sql;
  if (!sqlTuer && !refs[welt]) halt(2, `REFUS : aucune référence pour « ${welt} » dans le .env du dépôt.`);
  const lesen = async (key) => {
    let l;
    try { l = await SQL(welt, `select value, version from public.app_state where key = ${sqlText(key)}`); }
    catch (e) { halt(2, `REFUS : lecture de ${key} impossible (${e && e.message ? e.message : e}). Rien n'est écrit.`); }
    if (!Array.isArray(l)) halt(2, `REFUS : lecture de ${key} illisible. Rien n'est écrit.`);
    return l.length ? { value: l[0].value, version: l[0].version } : null;
  };
  if (pruefenTs) return pruefen({ SQL, welt, lesen, ts: pruefenTs });

  const montag = argOf("montag");
  if (!/^\d{2}\.\d{2}$/.test(montag)) halt(2, "REFUS : --montag=JJ.MM (le lundi de la semaine, par ex. 07.09).");
  let tage;
  try { tage = argOf("tage") ? [...tageLesen(argOf("tage"))].sort() : [0, 1, 2, 3, 4, 5, 6]; }
  catch (e) { halt(2, `REFUS : --tage=<liste de 0..6, lundi = 0> : ${e.message}`); }

  //  L'ÉTIQUETTE se LIT dans l'index ; une semaine absente n'est pas créée.
  const index = await lesen("plan:index");
  const idx = jsonOderNull(index && index.value);
  const tags = Array.isArray(idx) ? idx : (idx && Array.isArray(idx.tags) ? idx.tags : []);
  const treffer = tags.map(String).filter((x) => x.startsWith(`${montag}-`));
  if (treffer.length > 1) halt(2, `REFUS : ${treffer.length} étiquettes commencent par « ${montag}- » dans plan:index (${treffer.join(", ")}).`);
  if (!treffer.length) { console.log(`SEMAINE ABSENTE : aucune étiquette « ${montag}-… » dans plan:index. Rien n'est créé, rien n'est écrit.`); return; }
  const tag = treffer[0], key = `plan:week:${tag}`;
  const jetzt = await lesen(key);
  if (!jetzt || jsonOderNull(jetzt.value) == null) { console.log(`SEMAINE ABSENTE : ${key} n'existe pas dans le KV (l'index la nomme). Rien n'est créé, rien n'est écrit.`); return; }
  const altGepackt = jsonOderNull(jetzt.value);
  const neu = wocheLeeren(altGepackt, tage);
  const T = new Set(tage);

  //  LE PLAN.
  console.log(`\nVIDER ${key} · monde « ${weltKurz} » · version ${jetzt.version} · jours ${tage.map((d) => TAGNAME[d]).join(", ")}${T.size === 7 ? " (la semaine entière : la semaine sans Kasten)" : " (chaque Kasten garde son rang)"}`);
  const vor = tageZaehlen(altGepackt), nach = tageZaehlen(neu);
  for (const d of [0, 1, 2, 3, 4, 5, 6]) {
    console.log(`  ${T.has(d) ? "×" : "="} ${TAGNAME[d].padEnd(9)} Schichten ${vor[d].schichten} → ${nach[d].schichten} · affectations ${vor[d].personen} → ${nach[d].personen} · matériel ${vor[d].material} → ${nach[d].material}${T.has(d) ? "" : " (hors --tage : inchangé)"}`);
  }
  if (T.has(6)) {
    const so = tagInhalt(altGepackt, 6);
    console.log(`  CE QUE PORTE LE DIMANCHE (vidé) : ${so.length ? "" : "rien"}`);
    for (const x of so) console.log(`    · Kasten ${x.bi} « ${x.titel || "—"} » ${x.uhrzeit || "sans heure"} · ${x.personen} affectation(s)${x.aktiv ? "" : " (sans Schicht)"}`);
  }
  //  Deux gardes : la forme stockée identique À L'OCTET hors des jours vidés
  //  (premier chemin JSON imprimé), et la lecture case par case.
  const roh = rohAbweichungen(altGepackt, neu, tage);
  if (roh.length) halt(2, `REFUS : la forme vidée change la forme stockée hors des jours vidés ; premier écart : ${roh[0]}${roh.length > 1 ? ` (+${roh.length - 1} : ${roh.slice(1, 6).join(", ")}${roh.length > 6 ? ", …" : ""})` : ""}. Rien n'est écrit.`);
  const fehler = ausserhalbGleich(altGepackt, neu, tage);
  if (fehler.length) halt(2, `REFUS : la forme vidée change des jours hors --tage (${fehler.join(" ; ")}). Rien n'est écrit.`);
  console.log(`  hors des jours vidés : forme stockée identique à l'octet (${T.size === 7 ? "semaine entière" : "t, d, p, m gardé, a, rn"})`);
  //  Les clés dépendantes : relues pour être DITES, jamais écrites.
  const abh = {};
  const motif = new RegExp(`^${tag.replace(/\./g, "\\.")}_\\d+_(\\d)_`);
  for (const k of ABHAENGIG) {
    const r = await lesen(k);
    abh[k] = r ? r.version : null;
    const v = jsonOderNull(r && r.value);
    const n = v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).filter((x) => { const m = motif.exec(x); return m && T.has(Number(m[1])); }).length : 0;
    if (n) console.log(`  ⓘ ${k} : ${n} entrée(s) des jours vidés RESTENT telles quelles (ordre : le plan seulement)`);
  }
  if (JSON.stringify(neu) === JSON.stringify(altGepackt)) { console.log("\nDéjà vide sur ces jours : rien à écrire."); return; }
  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); return; }

  //  L'ÉCRITURE.
  const nochmal = await lesen(key);
  if (!nochmal || Number(nochmal.version) !== Number(jetzt.version)) halt(1, `REFUS : ${key} a bougé pendant le plan (version ${jetzt.version} → ${nochmal && nochmal.version}). Rien n'est écrit.`);
  const sicht = await sichtLesen(SQL, welt);
  if (!sicht.beweis) halt(2, `REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la table app_state${sicht.fehler ? ` (${sicht.fehler})` : ""}. Rien n'est écrit.`);
  const wert = JSON.stringify(neu);
  const pr = await probeLaufen(SQL, welt, [{ key, value: wert, version: jetzt.version }]);
  if (!pr.ok) halt(2, `REFUS : l'essai à blanc est refusé par la base : ${pr.fehler}\n  Rien n'est écrit, aucune photo n'est posée.`);
  console.log("  essai à blanc : le serveur accepte l'écriture (annulée)");
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const sicherung = sicherungZiel(`WOCHE-LEEREN-SAUVEGARDE-${weltKurz}-${ts}.json`);
  mkdirSync(dirname(sicherung), { recursive: true });
  writeFileSync(sicherung, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, key, version: jetzt.version, value: jetzt.value }), "utf8");
  const relu = JSON.parse(readFileSync(sicherung, "utf8"));
  if (relu.key !== key || relu.version !== jetzt.version || relu.value !== jetzt.value) halt(1, `REFUS : la sauvegarde ${sicherung} ne se relit pas. Rien n'est écrit.`);
  console.log(`  sauvegarde fichier : ${sicherung}`);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const photo = { am: new Date().toISOString(), welt: weltKurz, werkzeug: WERKZEUG, grund: GRUND, tags: [tag],
    pruefung: { montag, tage: tage.join(","), versionen: { [key]: jetzt.version, ...abh } },
    schluessel: { [key]: { value: jetzt.value, version: jetzt.version } } };
  await appStateAnlegen(SQL, welt, photoKey, JSON.stringify(photo));
  const rp = jsonOderNull((await lesen(photoKey) || {}).value);
  if (!rp || !rp.schluessel || !rp.schluessel[key] || rp.schluessel[key].value !== jetzt.value) halt(1, `REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`);
  console.log(`  Photo ${photoKey} écrite ET relue.`);
  try { await appStateCas(SQL, welt, key, wert, jetzt.version); console.log(`  · ${key} vidée`); }
  catch (e) { halt(1, `ÉCHEC : ${e && e.message ? e.message : e}. Rien d'autre n'est écrit ; photo ${photoKey}.`); }
  let tabellenOk = false;
  try {
    const r = await planTabellenSchreiben(SQL, welt, tag, neu);
    tabellenOk = r.ok;
    if (r.ok) console.log(`  · plan_wochen/plan_bloecke ${tag} : écrites (plan_woche_schreiben)`);
    else console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${r.code}). Le KV l'est.`);
  } catch (e) { console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${e && e.message ? e.message : e}). Le KV l'est.`); }
  try {
    const log = await lesen(EVENTLOG_KEY);
    if (!log) console.log(`ATTENTION : ${EVENTLOG_KEY} absente, la trace n'est pas posée.`);
    else {
      const liste = Array.isArray(jsonOderNull(log.value)) ? jsonOderNull(log.value) : [];
      const neuLog = eventlogAnhaengen(liste, verlaufEintrag({ aktion: "woche_geleert", ref: { tags: [tag], tage },
        details: `${tag} vidée (${tage.map((d) => TAGNAME[d]).join(", ")}) : ${vor.reduce((n, x) => n + x.schichten, 0)} → ${nach.reduce((n, x) => n + x.schichten, 0)} Schichten ; le plan seulement ; photo ${photoKey}`,
        grund: GRUND, vorher: `${tag}:${vor.reduce((n, x) => n + x.schichten, 0)}`, nachher: `${tag}:${nach.reduce((n, x) => n + x.schichten, 0)}` })).neu;
      await appStateCas(SQL, welt, EVENTLOG_KEY, JSON.stringify(neuLog), log.version);
      console.log("  · trace « woche_geleert » posée au Verlauf");
    }
  } catch (e) { console.log(`ATTENTION : la trace a échoué (${e && e.message ? e.message : e}). La semaine EST vidée.`); }
  console.log(`\nFait. Relecture : node scripts/dispo/woche-leeren.mjs --welt=${weltKurz} --pruefen=${ts}`);
  console.log(`Retour possible : node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`);
  if (!tabellenOk) halt(1, "Les tables ne suivent pas le KV : voir ATTENTION ci-dessus.");
}

/** --pruefen=<ts> : LECTURE SEULE. KV, tables (plan_woche_lesen), jours hors --tage. */
async function pruefen({ SQL, welt, lesen, ts }) {
  const sicht = await sichtLesen(SQL, welt);
  if (!sicht.beweis) halt(2, `REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la base. Rien n'est comparé.`);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const p = jsonOderNull((await lesen(photoKey) || {}).value);
  if (!p || p.werkzeug !== WERKZEUG || !p.schluessel || !p.pruefung) halt(2, `REFUS : ${photoKey} est absente ou n'est pas une photo de ${WERKZEUG}. Rien n'est comparé.`);
  const [key] = Object.keys(p.schluessel), tag = key.slice("plan:week:".length);
  const vorher = jsonOderNull(p.schluessel[key].value), tage = p.pruefung.tage;
  const soll = wocheLeeren(vorher, tage);
  const ecarts = [];
  const woche = (v) => ohneStand(unpackWeek(jsonOderNull(v) || {}));
  const diff = (wo, a, b) => { for (const x of abweichungen(a, b)) ecarts.push(`${wo} ${x.pfad} : attendu ${JSON.stringify(x.soll)}, lu ${JSON.stringify(x.ist)}`); };
  const wk = await lesen(key);
  if (!wk || Number(wk.version) !== Number(p.schluessel[key].version) + 1) ecarts.push(`${key} : version ${wk ? wk.version : "absente"}, attendue ${Number(p.schluessel[key].version) + 1} (une seule écriture, celle de l'outil)`);
  const kv = wk ? jsonOderNull(wk.value) : null;
  diff(`${key} (KV)`, woche(soll), kv ? woche(kv) : null);
  for (const f of ausserhalbGleich(vorher, kv, tage)) ecarts.push(`${key} (KV) hors --tage : ${f}`);
  const brut = ersterUnterschied(soll, kv);
  if (brut) ecarts.push(`${key} (KV, forme stockée) : premier écart à ${brut}`);
  const ak = (await SQL(welt, planTabellenSaetze(tag, soll, "-").akteur))[0];
  if (!ak || !ak.id) ecarts.push(`${key} (plan_woche_lesen) : aucun profil master actif pour lire les tables`);
  else {
    const r = jsonOderNull(((await SQL(welt, planTabellenSaetze(tag, soll, ak.id).lesen))[0] || {}).r);
    diff(`${key} (plan_woche_lesen)`, woche(soll), r && r.woche ? woche(r.woche) : null);
  }
  console.log(`PRÜFUNG ${photoKey} : ${key}, jours ${tage}`);
  //  Les clés dépendantes : l'outil ne les écrit pas. Une version qui a bougé
  //  est une écriture de l'app depuis : DITE, pas comptée.
  for (const [k, v] of Object.entries(p.pruefung.versionen || {})) {
    if (k === key) continue;
    const j = await lesen(k);
    if ((j ? j.version : null) !== v) console.log(`  ⓘ ${k} : version ${v ?? "absente"} → ${j ? j.version : "absente"} (écrite depuis par l'app ; l'outil ne l'écrit pas)`);
  }
  console.log(`  ${ecarts.length} écart(s)`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  if (ecarts.length) halt(1, "");
}

/** Lance l'outil : argv imprimé, `Ende` traduit en code de sortie. */
export async function main(argv = process.argv.slice(2), opts = {}) {
  console.log(`argv : ${argv.join(" ")}`);
  try { await leeren(argv, opts); return 0; }
  catch (e) {
    if (e instanceof Ende) { if (e.message) (e.code === 0 ? console.log : console.error)(e.message); return e.code; }
    console.error(`ÉCHEC : ${e && e.message ? e.message : e}`); return 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
