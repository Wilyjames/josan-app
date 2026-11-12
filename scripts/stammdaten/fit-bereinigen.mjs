// ============================================================
//  09.10.2026 · APRÈS L'IMPORT FIT_ELBA (clause 529) — DEUX ORDRES DE LE PROPRIÉTAIRE.
//   ① « enlève tout ce qui concerne les 20 fiches dans toute l'app », et
//     Max Mustermann : les fiches sont déjà retirées par le geste de l'écran ;
//     cet outil retire ce que le geste garde (pièces, fonctions, trace de
//     départ, avis de la cloche). Le Verlauf n'est pas touché.
//   ② « les FIT qui sont de 2026… u mets leur date pour le 31.12.2026 ».
//  La logique est dans src/lib/fitElba/bereinigen.js (banc à côté).
//
//  LE PATRON DE SÛRETÉ de woche-ersetzen.mjs : sans --anwenden rien n'est
//  écrit ; photo `backup:fit-bereinigen:<ts>` écrite puis relue ;
//  compare-and-swap par clé ; retour par --wiederherstellen=<ts> --anwenden.
//
//  29.10.2026 · K4-NOTIF-WERKZEUGE — SOUS read_from["notifications:kv"] = "aus"
//  (lu dans app_config, jamais supposé) la copie `state:notifv2` est gelée :
//  l'outil ne la lit ni ne l'écrit plus. Les avis de la cloche se lisent et se
//  retirent dans la TABLE `notifications` (glocke_meldungen /
//  glocke_zurueckziehen, ./glocke-tabelle.mjs) ; la photo porte les ids
//  retirés, et le retour les remet. Sans le Schalter : comme avant.
//
//  USAGE
//    node scripts/stammdaten/fit-bereinigen.mjs --welt=prod
//    node scripts/stammdaten/fit-bereinigen.mjs --welt=prod --anwenden
//    node scripts/stammdaten/fit-bereinigen.mjs --welt=prod --wiederherstellen=<ts> [--anwenden]
// ============================================================
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { refs, sql as sqlMondes } from "../v10/balayage/sql-mondes.mjs";
import { notifKvAus, glockeTabelleLesen, glockeTabelleZurueckziehen, glockeTabelleZurueckholen, weltZeit } from "./glocke-tabelle.mjs";
import { fichesEntfernen, fitAufJahresende, dubletteZusammenfuehren, FIT_JAHRESENDE } from "../../src/lib/fitElba/bereinigen.js";

const APP_STATE = "public.app_state";
const PHOTO_PREFIX = "backup:fit-bereinigen:";
const REF_NAME = { prod: "production", staging: "staging" };
const NOTIF_KEY = "state:notifv2";
const KEYS = ["state:verwaltung", "app:stammdaten", NOTIF_KEY];

//  Les 20 fiches créées par l'import FIT_ELBA le 09.10 à 13 h 01 (photo
//  backup:fit-elba-import:2026-10-09T13-01-09-786Z, 98 fiches avant), et Max
//  Mustermann. Identifiants relus dans la base le 09.10 au soir.
export const ENTFERNT = Object.freeze([
  ["ufpve0w", "Abdulkader Alhoumadi"], ["pwy4u9r", "Abel Zéphyrin Moffo"], ["7amnny9", "Amer Bervary"],
  ["euy2sl4", "Amir Reza Hashemi"], ["702yv1m", "Azem Alija"], ["wgjm9nx", "Darious Fonkou Tchoulla"],
  ["hotodm6", "Hamza Kaddouri"], ["i6ltszy", "Jean Rodrigue Mongo"], ["hnoho9f", "Jimmy Jevremovic"],
  ["f8xkhfw", "Kaan Yilmazer"], ["d4uys0l", "Maarouf Sali"], ["tuh58ev", "Mohamed El-Chafik"],
  ["z7ky8po", "Moses Berket"], ["apuv1mh", "Nick Marvin Müller"], ["mu38e8m", "Patrick Simo Tamo"],
  ["lxmp1rv", "Said Al Shehab"], ["rbuzrnh", "Saif Mohamed"], ["ktyd5v5", "Salim Hamdaoui"],
  ["lojqpyj", "Tugce Krasnici"], ["glbht4h", "Ulrich Dumez Temgoua Koudjou"], ["kis3j31", "Max Mustermann"],
].map(([id, name]) => Object.freeze({ id, name })));

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const argOf = (n) => { const a = process.argv.slice(2).find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : ""; };
const hatFlag = (n) => process.argv.slice(2).includes(`--${n}`);

/** Die Türen des Werkzeugs zu einem Monde : `sql(welt, text)` = sql-mondes
 *  (die Bank fit-bereinigen-glocke-pglite.test.js reicht PGlite herein). */
function tueren(sql, welt) {
  return {
    async lesen(key) {
      const l = await sql(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
      if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible`);
      return l.length ? { value: l[0].value, version: l[0].version } : null;
    },
    async schreiben(key, value, version) {
      const l = await sql(welt, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
      if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${key} : la version ${version} a bougé. Rien n'est écrasé.`);
    },
    async anlegen(key, value) {
      const l = await sql(welt, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
      if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
    },
  };
}

/** Le déroulé, sans process : rend le code de sortie (0 fait/à blanc, 1 échec d'écriture, 2 refus). */
export async function fitBereinigen({ sql, welt, weltKurz, anwenden = false, wiederherstellen = "", log = console.log, fehler = console.error }) {
  const { lesen, schreiben, anlegen } = tueren(sql, welt);
  const zurueck = wiederherstellen;
  if (zurueck) {
    const photo = await lesen(PHOTO_PREFIX + zurueck);
    if (!photo) { fehler(`REFUS : photo ${PHOTO_PREFIX + zurueck} absente.`); return 2; }
    const p = json(photo.value);
    //  Sous « aus », une photo d'avant le Schalter ne remet pas la copie gelée.
    const aus = await notifKvAus(sql, welt);
    const eintraege = Object.entries(p.schluessel || {}).filter(([k]) => !(aus && k === NOTIF_KEY));
    if (aus && p.schluessel && p.schluessel[NOTIF_KEY]) log(`  · ${NOTIF_KEY} n'est pas remise : notifications:kv = aus, la copie est gelée`);
    const glocke = p.glocke && Array.isArray(p.glocke.ids) ? p.glocke : null;
    if (!anwenden) {
      for (const [k, v] of eintraege) log(`  · ${k} reviendrait à la version ${v.version}`);
      if (glocke) log(`  · ${glocke.ids.length} avis de la cloche reviendraient dans la table notifications`);
      log("Rien n'a été écrit."); return 0;
    }
    for (const [k, v] of eintraege) { const j = await lesen(k); await schreiben(k, v.value, j.version); log(`  · ${k} remis`); }
    if (glocke) log(`  · table notifications : ${await glockeTabelleZurueckholen(sql, welt, glocke.ids, glocke.ab)} ligne(s) d'avis remise(s)`);
    return 0;
  }

  //  Le Schalter, lu : sous « aus » la cloche vient de la table, la copie n'est pas touchée.
  const aus = await notifKvAus(sql, welt);
  const keys = aus ? KEYS.filter((k) => k !== NOTIF_KEY) : KEYS;
  const gelesen = {};
  for (const k of keys) { gelesen[k] = await lesen(k); if (!gelesen[k]) { fehler(`REFUS : ${k} absente.`); return 2; } }
  const sd = json(gelesen["app:stammdaten"].value);
  const encore = (sd.mitarbeiter || []).filter((m) => ENTFERNT.some((e) => e.id === m.id));
  if (encore.length) { fehler(`REFUS : ces fiches sont encore dans la liste, à retirer d'abord par l'écran : ${encore.map((m) => m.name).join(", ")}`); return 2; }

  const glocken = aus ? await glockeTabelleLesen(sql, welt) : null;
  const eins = fichesEntfernen({ verwaltung: json(gelesen["state:verwaltung"].value), stammdaten: sd, notifv2: aus ? glocken : json(gelesen[NOTIF_KEY].value) }, ENTFERNT);
  const zwei = fitAufJahresende(eins.verwaltung, FIT_JAHRESENDE);
  //  ③ « corrige le doublon » : la fiche de l'import reste, l'ancienne part.
  const drei = dubletteZusammenfuehren(eins.stammdaten, "ok1g861", "nietcho-callicles-merlo");
  const ende = fichesEntfernen({ verwaltung: zwei.verwaltung, stammdaten: drei.stammdaten, notifv2: eins.notifv2 },
    drei.entfernt ? [{ id: "nietcho-callicles-merlo", name: "Nietcho Callicles Merlo" }] : []);
  const typen = {};
  for (const g of zwei.geaendert) typen[g.typ] = (typen[g.typ] || 0) + 1;
  const namen = new Map((sd.mitarbeiter || []).map((m) => [m.id, m.name]));
  const bleiben = new Set((ende.notifv2 || []).map((n) => n.id));
  const glockeWeg = aus ? glocken.filter((n) => !bleiben.has(n.id)).map((n) => n.id) : [];

  log(`\nMONDE « ${weltKurz} » — fiches : ${(sd.mitarbeiter || []).length}`);
  log(`\n① CE QUI NOMME LES ${ENTFERNT.length} FICHES RETIRÉES, retiré :`);
  log(`   pièces de la Verwaltung : ${eins.zaehler.dokumente} · fonctions : ${eins.zaehler.funktionen} · traces de départ : ${eins.zaehler.austritte} · avis de la cloche${aus ? " (table notifications)" : ""} : ${eins.zaehler.notifikationen}`);
  log(`\n② PIÈCES FIT DE L'IMPORT DATÉES DE 2026 → ${FIT_JAHRESENDE} : ${zwei.geaendert.length}`);
  for (const [t, n] of Object.entries(typen)) log(`   ${t} : ${n}`);
  for (const g of zwei.geaendert) log(`   · ${namen.get(g.mitarbeiterId) || g.mitarbeiterId} · ${g.typ} : ${g.vorher} → ${g.nachher}`);

  log(`\n③ DOUBLON « Nietcho Callicles Merlo » → « Callicles Merlo Nietcho » (ok1g861) : ${drei.entfernt ? `ancienne fiche retirée, champs reportés : ${drei.uebernommen.join(", ") || "aucun"}` : "déjà fait"}`);
  log(`\nFICHES APRÈS : ${ende.stammdaten.mitarbeiter.length}`);

  if (!anwenden) { log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); return 0; }

  const ab = aus ? await weltZeit(sql, welt) : null;
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const photoKey = PHOTO_PREFIX + ts;
  await anlegen(photoKey, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, werkzeug: "fit-bereinigen",
    grund: "le propriétaire 09.10 : les 20 fiches FIT_ELBA et Max Mustermann retirés partout ; FIT 2026 au 31.12.2026",
    schluessel: Object.fromEntries(keys.map((k) => [k, { value: gelesen[k].value, version: gelesen[k].version }])),
    ...(aus ? { glocke: { quelle: "tabelle", ab, ids: glockeWeg } } : {}) }));
  const relu = json((await lesen(photoKey) || {}).value);
  if (!relu || !relu.schluessel || keys.some((k) => !relu.schluessel[k]) || (aus && !(relu.glocke && Array.isArray(relu.glocke.ids)))) { fehler("REFUS : la photo ne se relit pas. AUCUNE écriture."); return 1; }
  log(`\nPhoto ${photoKey} écrite ET relue.`);
  const neu = { "state:verwaltung": ende.verwaltung, "app:stammdaten": ende.stammdaten, [NOTIF_KEY]: ende.notifv2 };
  const retour = `Retour : node scripts/stammdaten/fit-bereinigen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`;
  for (const k of keys) {
    try { await schreiben(k, JSON.stringify(neu[k]), gelesen[k].version); log(`  · ${k} écrite`); }
    catch (e) { fehler(`ÉCHEC sur ${k} : ${e.message}\n${retour}`); return 1; }
  }
  if (aus) {
    try { log(`  · table notifications : ${glockeWeg.length} avis retiré(s), ${await glockeTabelleZurueckziehen(sql, welt, glockeWeg)} ligne(s)`); }
    catch (e) { fehler(`ÉCHEC sur la table notifications : ${e.message}\n${retour}`); return 1; }
  }
  log(`\nFait. Retour possible : node scripts/stammdaten/fit-bereinigen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden`);
  return 0;
}

async function main() {
  console.log(`argv : ${process.argv.slice(2).join(" ")}`);
  const weltKurz = argOf("welt");
  if (!REF_NAME[weltKurz]) { console.error("REFUS : --welt=prod ou --welt=staging est obligatoire."); process.exit(2); }
  const welt = REF_NAME[weltKurz];
  if (!refs[welt]) { console.error(`REFUS : le monde « ${welt} » n'a pas d'adresse dans .env.`); process.exit(2); }
  process.exit(await fitBereinigen({ sql: sqlMondes, welt, weltKurz, anwenden: hatFlag("anwenden"), wiederherstellen: argOf("wiederherstellen") }));
}

//  Lancé à la main seulement : la bank importe `fitBereinigen` sans rien démarrer.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
}
