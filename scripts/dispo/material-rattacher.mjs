// ============================================================
//  REPRISE (18.12.2026) · C27 — RATTACHER UN MATÉRIEL DU PLAN À UN ARTICLE DU LAGER.
//
//  Ordre de la Chefin (18.12) : dans les KW 50, 51, 52 (prod), le matériel écrit
//  « GSM-R » (ou « Gsmr », « GMSR ») doit être rattaché à l'article du Lager
//  « std-gmsr » (« Orange-GSMR », state:material.inventar) ; en KW 52, le « GSM-R »
//  ×1 que l'import Excel du soir a retiré du Kasten Mühlberg (bloc 4, 7 jours)
//  doit être REMIS, rattaché.
//
//  LA RÈGLE DE RATTACHEMENT est celle de l'app (rappelée dans
//  scripts/dispo/kw43-material-artikel.mjs) : une ligne de matériel est à un
//  article par son `artikelId` (index 5 de la ligne compacte), sinon par
//  l'égalité de son nom avec celui de l'article. L'outil pose donc les DEUX :
//  `artikelId` = l'article, nom = l'écriture de l'inventaire, la précision de
//  la ligne gardée entre parenthèses (`einheitlicherName`).
//
//  QUELLES LIGNES : celles dont le nom est l'un des noms donnés (--von, séparés
//  par « | »), à la casse et aux espaces près, ou à leur clé de comparaison
//  près (`materialSchluessel` de la base du nom : « GSM-R », « Gsmr », « GMSR »
//  → « gsmr »). Une ligne qui porte DÉJÀ un autre article (`artikelId` ≠) n'est
//  jamais déplacée : elle est montrée, laissée.
//
//  --ergaenzen=<bloc>:<jours>:<menge> : dans le bloc (index 0, dans l'ordre de
//  la semaine), pour chaque jour (0 = lundi … 6 ; « 0-6 » ou « 0,2,4 ») qui ne
//  porte AUCUNE ligne de cet article (après rattachement), une ligne est
//  ajoutée : l'article, la quantité. --kasten=<texte> (conseillé) : REFUS si le
//  bloc ne contient pas ce texte (adresse ou titres).
//
//  LE PATRON DE SÛRETÉ de woche-ersetzen-tabellen.mjs :
//    · la semaine lue au serveur (plan_woche_lesen, tables qui font foi) ;
//    · sans --anwenden, RIEN ne s'écrit : chaque ligne est montrée avant → après ;
//    · sauvegarde fichier datée (hors du dépôt) écrite PUIS relue ;
//    · --akteur=<uuid> (profil actif) puis la trace éprouvée à blanc (annulée)
//      AVANT toute écriture ;
//    · photo backup:material-rattacher:<ts> dans app_state, écrite PUIS relue ;
//    · plan_woche_schreiben avec les empreintes de NOTRE lecture (compare-and-swap, Kasten par Kasten :
//      un Kasten changé par un autre garde le sien ; la relecture le dit, rc 1, relancer finit) ;
//    · copie KV plan:week:<tag> de l'état rendu par le serveur (version comparée) ;
//    · trace au Verlauf (verlauf_anhaengen, relue ; échec → fichier de secours, rc 1) ;
//    · relecture ; commande de retour imprimée. Aucune cloche, aucune notification.
//
//  Usage :
//    node scripts/dispo/material-rattacher.mjs --welt=staging|prod --woche=<tag>
//         --von="GSM-R|Gsmr|GMSR" --artikel=std-gmsr [--ergaenzen=4:0-6:1 --kasten=Mühlberg]
//         [--anwenden --akteur=<uuid>]
//    node scripts/dispo/material-rattacher.mjs --welt=… --wiederherstellen=<ts> [--anwenden]
//  Codes : 0 fait / rien à faire / essai ; 1 échec après écriture ou course ; 2 refus, rien d'écrit.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { materialSchluessel, materialBasis, einheitlicherName } from "../../src/modules/material/materialName.js";
import { planStandStempeln } from "../../src/lib/planStand.js";
import { verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { verlaufAnhaengen, verlaufPorte, verlaufProbe, akteurPruefen, Ende as RahmenEnde } from "../reparatur/_rahmen.mjs";
import { secoursSchreiben } from "../lib/verlaufSecours.mjs";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";

const APP_STATE = "public.app_state";
export const PHOTO_PREFIX = "backup:material-rattacher:";
const WERKZEUG = "material-rattacher";
const CLAIMS = JSON.stringify({ user_role: "administrator", user_roles: ["administrator"] });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TAG_RE = /^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/;

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
const exakt = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");
const sauber = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

class Ende extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const refus = (msg, code = 2) => { throw new Ende(code, msg); };

/** Les jours d'un --ergaenzen : « 0-6 », « 0,2,4 », « 3 ». */
export function tageLesen(s) {
  const t = new Set();
  for (const teil of String(s || "").split(",")) {
    const m = /^\s*(\d)\s*(?:-\s*(\d)\s*)?$/.exec(teil);
    if (!m) return null;
    const a = Number(m[1]); const b = m[2] == null ? a : Number(m[2]);
    if (a > 6 || b > 6 || b < a) return null;
    for (let d = a; d <= b; d++) t.add(d);
  }
  return t.size ? [...t].sort((x, y) => x - y) : null;
}

/** Une ligne de matériel est-elle l'un des noms donnés ? (nom exact, sinon clé de la base du nom.) */
export function istVon(name, von) {
  const roh = exakt(name);
  if (!roh) return false;
  if (von.some((v) => exakt(v) === roh)) return true;
  const k = materialSchluessel(materialBasis(name).basis);
  return !!k && von.some((v) => materialSchluessel(materialBasis(v).basis) === k);
}

/**
 *  Le cœur, pur : la semaine dépliée → la semaine rattachée (copie), plus le détail.
 *  → { neu, aenderungen:[{block,tag,vorher,nachher}], fremd:[…], ergaenzt:[…] }
 */
export function rattacher(alt, { von, artikel, ergaenzen = null }) {
  const neu = JSON.parse(JSON.stringify(alt));
  const aenderungen = []; const fremd = []; const ergaenzt = [];
  (neu.blocks || []).forEach((b, bi) => {
    for (const z of (b.mat || [])) {
      if (!istVon(z.name, von)) continue;
      const id = sauber(z.artikelId);
      if (id && id !== artikel.id) { fremd.push({ block: bi, tag: z.tag, name: z.name, artikelId: id }); continue; }
      const name = einheitlicherName(z.name, artikel);
      if (id === artikel.id && z.name === name) continue;
      const vorher = { name: z.name, artikelId: id || null };
      z.name = name; z.artikelId = artikel.id;
      aenderungen.push({ block: bi, tag: z.tag, menge: z.menge, vorher, nachher: { name, artikelId: artikel.id } });
    }
  });
  if (ergaenzen) {
    const b = neu.blocks[ergaenzen.block];
    b.mat = Array.isArray(b.mat) ? b.mat : [];
    for (const d of ergaenzen.tage) {
      const da = b.mat.some((z) => Number(z.tag) === d && (sauber(z.artikelId) === artikel.id || (!sauber(z.artikelId) && exakt(z.name) === exakt(artikel.name))));
      if (da) continue;
      b.mat.push({ tag: d, name: sauber(artikel.name), menge: ergaenzen.menge, status: null, standort: null,
        artikelId: artikel.id, empfaengerId: "", empfaenger: "", einheit: "" });
      ergaenzt.push({ block: ergaenzen.block, tag: d, name: sauber(artikel.name), menge: ergaenzen.menge });
    }
  }
  return { neu, aenderungen, fremd, ergaenzt };
}

/** Le Kasten tel que la Dispo le lit : adresse et titres (sans doublon), puis client et heures du premier jour tenu. */
function blockName(b) {
  const teile = [...new Set([b && b.addr, ...((b && Array.isArray(b.titles)) ? b.titles : [])].map(sauber).filter(Boolean))];
  const tag = ((b && Array.isArray(b.days)) ? b.days : []).find((d) => d && (sauber(d.kunde) || sauber(d.uhrzeit)));
  if (tag) teile.push([sauber(tag.kunde), sauber(tag.uhrzeit)].filter(Boolean).join(", "));
  return teile.join(" · ") || "(sans nom)";
}

export async function main(argv = process.argv.slice(2), { sql: sqlFn = null, jetzt = () => new Date(), testkontoErlaubt = false } = {}) {
  const argOf = (nom) => { const a = argv.find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
  const hatFlag = (nom) => argv.includes(`--${nom}`);
  try {
    console.log(`argv : ${argv.join(" ")}`);
    const weltKurz = argOf("welt");
    if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
    const welt = weltKurz === "prod" ? "production" : "staging";
    let sql = sqlFn;
    if (!sql) {
      const m = await import("../v10/balayage/sql-mondes.mjs");
      if (!m.refs[welt]) refus(`REFUS : aucune référence pour « ${welt} » dans le .env du dépôt.`);
      sql = m.sql;
    }
    const lesen = async (key) => {
      const l = await sql(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
      if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible`);
      return l.length ? { value: l[0].value, version: l[0].version } : null;
    };
    const schreiben = async (key, value, version) => {
      const l = await sql(welt, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
         where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
      if (!Array.isArray(l) || l.length !== 1) refus(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien n'est écrasé.`, 1);
    };
    const anlegen = async (key, value) => {
      const l = await sql(welt, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
      if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
    };
    const rpc = async (aufruf) => {
      const l = await sql(welt, `select set_config('request.jwt.claims', ${sqlText(CLAIMS)}, false); select (${aufruf})::text as r;`);
      const z = Array.isArray(l) ? l.filter((x) => x && "r" in x) : [];
      if (z.length !== 1 || z[0].r == null) throw new Error(`la fonction serveur n'a rien rendu : ${aufruf.slice(0, 60)}…`);
      return JSON.parse(z[0].r);
    };
    const wocheLesen = (tag) => rpc(`public.plan_woche_lesen(${sqlText(tag)})`);
    const wocheSchreibenRpc = (tag, kompakt, gelesen) => rpc(
      `public.plan_woche_schreiben(${sqlText(tag)}, ${sqlText(JSON.stringify(kompakt))}::jsonb, ${gelesen == null ? "null" : `${sqlText(JSON.stringify(gelesen))}::jsonb`})`);

    //  ── RETOUR depuis une photo ──
    const zurueck = argOf("wiederherstellen");
    if (zurueck) {
      const key = `${PHOTO_PREFIX}${zurueck}`;
      const photo = await lesen(key);
      if (!photo) refus(`REFUS : la photo ${key} n'est pas dans le monde « ${weltKurz} ».`);
      const p = jsonOderNull(photo.value);
      if (!p || !p.schluessel || !p.tabellen || !p.tabellen.tag || !p.tabellen.woche) refus(`REFUS : ${key} ne porte pas \`schluessel\` et \`tabellen\`.`);
      if (!hatFlag("anwenden")) {
        console.log(`PLAN DE RETOUR depuis ${key} (rien n'est écrit, ajouter --anwenden) :`);
        console.log(`  · tables : ${p.tabellen.tag} reviendrait à la semaine photographiée`);
        for (const [k, v] of Object.entries(p.schluessel)) console.log(`  · ${k} reviendrait au contenu de la version ${v.version}`);
        return 0;
      }
      const l = await wocheLesen(p.tabellen.tag);
      const r = await wocheSchreibenRpc(p.tabellen.tag, p.tabellen.woche, l ? l.gelesen : null);
      if (!r || r.ok !== true) refus(`REFUS du serveur au retour : ${r && r.code}. Rien d'autre n'est touché.`, 1);
      console.log(`  · tables : ${p.tabellen.tag} remises (semaine photographiée, version ${r.version})`);
      for (const [k, v] of Object.entries(p.schluessel)) {
        const jetztKv = await lesen(k);
        if (!jetztKv) refus(`REFUS : ${k} n'existe plus.`, 1);
        await schreiben(k, typeof v.value === "string" ? v.value : JSON.stringify(v.value), jetztKv.version);
        console.log(`  · ${k} remis`);
      }
      console.log(`Retour fait depuis ${key}.`);
      return 0;
    }

    //  ── ARGUMENTS ──
    const tag = argOf("woche");
    if (!TAG_RE.test(tag)) refus("REFUS : --woche=<tag> de la forme JJ.MM-JJ.MM.AA (par ex. 21.12-27.12.26).");
    const von = argOf("von").split("|").map(sauber).filter(Boolean);
    if (!von.length) refus("REFUS : --von=<noms séparés par |> est obligatoire (par ex. \"GSM-R|Gsmr|GMSR\").");
    const artikelId = sauber(argOf("artikel"));
    if (!artikelId) refus("REFUS : --artikel=<id de l'article du Lager> est obligatoire.");
    let ergaenzen = null;
    if (argOf("ergaenzen")) {
      const m = /^(\d+):([0-9,\-]+):(\d+(?:[.,]\d+)?)$/.exec(argOf("ergaenzen"));
      const tage = m ? tageLesen(m[2]) : null;
      const menge = m ? Number(m[3].replace(",", ".")) : 0;
      if (!m || !tage || !(menge > 0)) refus("REFUS : --ergaenzen=<bloc>:<jours>:<menge>, par ex. 4:0-6:1 (bloc 0-indexé, jours 0 = lundi … 6).");
      ergaenzen = { block: Number(m[1]), tage, menge };
    }
    const anwenden = hatFlag("anwenden");
    if (anwenden && !UUID.test(argOf("akteur"))) refus("REFUS : --anwenden exige --akteur=<uuid> (le profil qui porte l'écriture). Rien n'est lu ni écrit.");

    //  ── L'INVENTAIRE ──
    const matRoh = await lesen("state:material");
    const inventar = (jsonOderNull(matRoh && matRoh.value) || {}).inventar || [];
    const artikel = inventar.find((a) => a && a.id === artikelId);
    if (!artikel || !sauber(artikel.name)) refus(`REFUS : l'article « ${artikelId} » n'est pas dans state:material.inventar du monde « ${weltKurz} ». Rien n'est touché.`);
    console.log(`Article : ${artikel.id} « ${sauber(artikel.name)} »`);

    //  ── LA SEMAINE, au serveur ──
    const amServer = await wocheLesen(tag);
    if (!amServer || !amServer.woche || !Array.isArray(amServer.woche.blocks)) refus(`REFUS : la semaine ${tag} n'est pas dans les tables du monde « ${weltKurz} ». Rien n'est touché.`);
    const kvWoche = await lesen(`plan:week:${tag}`);
    const alt = unpackWeek(amServer.woche);
    if (ergaenzen) {
      const b = alt.blocks[ergaenzen.block];
      if (!b) refus(`REFUS : la semaine ${tag} n'a pas de bloc ${ergaenzen.block} (elle en a ${alt.blocks.length}).`);
      const kasten = sauber(argOf("kasten"));
      if (kasten && !exakt(blockName(b)).includes(exakt(kasten))) refus(`REFUS : le bloc ${ergaenzen.block} est « ${blockName(b)} », il ne contient pas « ${kasten} ». Rien n'est touché.`);
      console.log(`Bloc ${ergaenzen.block} : « ${blockName(b)} »`);
    }
    const { neu, aenderungen, fremd, ergaenzt } = rattacher(alt, { von, artikel, ergaenzen });

    console.log(`\nSemaine ${tag} (${weltKurz}) — ${aenderungen.length} ligne(s) rattachée(s), ${ergaenzt.length} ajoutée(s), ${fremd.length} laissée(s) :`);
    for (const a of aenderungen) console.log(`  · bloc ${a.block} « ${blockName(alt.blocks[a.block])} », jour ${a.tag}, ×${a.menge} : « ${a.vorher.name} »${a.vorher.artikelId ? ` [${a.vorher.artikelId}]` : " [sans article]"} → « ${a.nachher.name} » [${a.nachher.artikelId}]`);
    for (const e of ergaenzt) console.log(`  + bloc ${e.block} « ${blockName(alt.blocks[e.block])} », jour ${e.tag} : (rien) → « ${e.name} » ×${e.menge} [${artikel.id}]`);
    for (const f of fremd) console.log(`  ⚠ bloc ${f.block}, jour ${f.tag} : « ${f.name} » porte déjà l'article ${f.artikelId} — laissé`);
    if (!aenderungen.length && !ergaenzt.length) { console.log("\nRien à faire : aucune ligne à rattacher ni à ajouter. Rien n'est écrit."); return 0; }

    const gestempelt = planStandStempeln(alt, neu, { jetzt: jetzt().toISOString(), von: "Dispo (Material zugeordnet)" }).woche;
    const kompakt = packWeek(unpackWeek(packWeek(gestempelt)));

    //  ── SAUVEGARDE FICHIER, écrite puis relue ──
    const ts = jetzt().toISOString().replace(/[:.]/g, "-");
    const sicherung = sicherungZiel(`MATERIAL-SAUVEGARDE-${weltKurz}-${ts}.json`);
    mkdirSync(dirname(sicherung), { recursive: true });
    const sicherungInhalt = { am: jetzt().toISOString(), welt: weltKurz, tag,
      kv: kvWoche ? { version: kvWoche.version, value: kvWoche.value } : null,
      tabellen: { woche: amServer.woche, version: amServer.version ?? null } };
    writeFileSync(sicherung, JSON.stringify(sicherungInhalt), "utf8");
    const relu = JSON.parse(readFileSync(sicherung, "utf8"));
    if (JSON.stringify(relu.tabellen.woche) !== JSON.stringify(amServer.woche)) refus("REFUS : la sauvegarde ne se relit pas à l'identique. Rien n'est touché.", 1);
    console.log(`\nSauvegarde écrite et relue : ${sicherung}`);

    if (!anwenden) { console.log("\nRien n'a été écrit. Ajouter --anwenden --akteur=<uuid> pour appliquer."); return 0; }

    //  ── LE PROFIL, PUIS LA TRACE À BLANC, AVANT TOUTE ÉCRITURE ──
    const akteurId = await akteurPruefen(verlaufPorte(sql, welt), argOf("akteur").toLowerCase(), { testErlaubt: testkontoErlaubt || hatFlag("testkonto-erlaubt") });
    const photoKey = `${PHOTO_PREFIX}${ts}`;
    const spur = verlaufEintrag({ aktion: "plan_material_zugeordnet", ref: { tags: [tag], artikelId: artikel.id }, jetzt: jetzt(),
      details: `${tag} : ${aenderungen.length} Materialzeile(n) dem Artikel « ${sauber(artikel.name)} » zugeordnet, ${ergaenzt.length} ergänzt ; photo ${photoKey}`,
      grund: "Ordre de la Chefin du 18.12.2026", vorher: `${tag}:${aenderungen.length + ergaenzt.length}`, nachher: `${tag}:${artikel.id}` });
    const vp = await verlaufProbe(verlaufPorte(sql, welt), akteurId, [spur]);
    if (!vp.ok) refus(`REFUS : la trace serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}\n  Rien n'est écrit.`);
    console.log("  essai à blanc de la trace (verlauf_anhaengen, annulé) : acceptée");

    //  ── LA PHOTO, écrite puis relue ──
    await anlegen(photoKey, JSON.stringify({ am: jetzt().toISOString(), welt: weltKurz, werkzeug: WERKZEUG,
      grund: `Ordre de la Chefin du 18.12.2026 : matériel rattaché à ${artikel.id}`, tags: [tag],
      schluessel: kvWoche ? { [`plan:week:${tag}`]: { value: kvWoche.value, version: kvWoche.version } } : {},
      tabellen: { tag, monday: amServer.woche.monday || alt.monday || null, woche: amServer.woche } }));
    const rp = jsonOderNull((await lesen(photoKey) || {}).value);
    if (!rp || !rp.schluessel || !rp.tabellen || JSON.stringify(rp.tabellen.woche) !== JSON.stringify(amServer.woche)) refus(`REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`, 1);
    console.log(`Photo ${photoKey} écrite ET relue.`);

    //  ── LES TABLES (compare-and-swap par les empreintes de notre lecture) ──
    const r = await wocheSchreibenRpc(tag, kompakt, amServer.gelesen ?? null);
    if (!r || r.ok !== true) refus(`REFUS du serveur (${(r && r.code) || "inconnu"}) : la semaine a bougé entre la lecture et l'écriture. Rien n'est écrit — relancer l'outil.`, 1);
    console.log(`  · tables : ${tag} écrite par plan_woche_schreiben (version ${r.version})`);

    //  ── LA COPIE KV de l'état rendu par le serveur ──
    const kvNeu = JSON.stringify(r.woche || kompakt);
    if (kvWoche) await schreiben(`plan:week:${tag}`, kvNeu, kvWoche.version);
    else await anlegen(`plan:week:${tag}`, kvNeu);
    console.log(`  · plan:week:${tag} ${kvWoche ? "remplacée" : "créée"} (copie KV de l'état du serveur)`);

    //  ── LA TRACE AU VERLAUF ──
    let spurFehler = null;
    try { await verlaufAnhaengen(verlaufPorte(sql, welt), akteurId, spur, { schonGetan: `La semaine ${tag} EST écrite. Photo ${photoKey}.` }); }
    catch (e) {
      spurFehler = e && e.message ? e.message : String(e);
      try { secoursSchreiben({ weltKurz, ts, werkzeug: WERKZEUG, akteur: akteurId, photo: photoKey, fehler: spurFehler, spuren: [spur] }); }
      catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}). Trace attendue : ${spur.id} ${spur.aktion}`); }
    }

    //  ── RELECTURE ──
    const nach = unpackWeek((await wocheLesen(tag)).woche);
    let zu = 0; let rest = 0;
    for (const b of nach.blocks) for (const z of (b.mat || [])) {
      if (sauber(z.artikelId) === artikel.id) zu++;
      else if (!sauber(z.artikelId) && istVon(z.name, von)) rest++;
    }
    const kvRelu = jsonOderNull((await lesen(`plan:week:${tag}`) || {}).value);
    console.log(`  relu au serveur : ${zu} ligne(s) portent ${artikel.id}, ${rest} ligne(s) « ${von.join(" | ")} » encore sans article ; copie KV ${kvRelu && Array.isArray(kvRelu.blocks) ? "lisible" : "ILLISIBLE"}`);
    const rueckweg = `node scripts/dispo/material-rattacher.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`;
    const rapport = sicherungZiel(`MATERIAL-ERGAENZT-${weltKurz}-${ts}.json`);
    writeFileSync(rapport, JSON.stringify({ am: jetzt().toISOString(), welt: weltKurz, tag, photo: photoKey, artikel: artikel.id,
      aenderungen, ergaenzt, fremd, relu: { zu, rest }, rueckweg }, null, 2), "utf8");
    console.log(`\nFait. Rapport : ${rapport}`);
    console.log(`Retour possible : ${rueckweg}`);
    if (spurFehler) refus(`ÉCHEC : la semaine ${tag} EST écrite, mais sa trace au Verlauf manque (fichier de secours ci-dessus).`, 1);
    //  plan_woche_schreiben juge Kasten par Kasten : un Kasten changé par un autre depuis notre lecture garde SON état.
    if (rest) refus(`ÉCHEC : ${rest} ligne(s) restent sans article à la relecture (un Kasten a changé entre la lecture et l'écriture : le serveur a gardé l'état de l'autre). Relancer la même commande finit le travail.`, 1);
    return 0;
  } catch (e) {
    if (e instanceof Ende || e instanceof RahmenEnde) { console.error(e.message); return e.code || 2; }
    console.error(`REFUS : ${e && e.message ? e.message : e}`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().then((rc) => process.exit(rc));
}
