// ============================================================
//  WORTLAUT 515 : SUPPRIMER COMPLÈTEMENT TOUTE LA PLANIFICATION DE LA KW 41
//  (05.10 à 11.10.2026) ET TOUT CE QUI S'Y RÉFÈRE.
//
//  L'ORDRE, MOT POUR MOT. le propriétaire, CEO, 08.10.2026 à 17 h 00 : « supprime
//  completement toute la planification du kw41..suoprime complement tout les
//  baustelle tout tout ce qui s y refere pour le kw41 ».
//
//  LE PATRON N'EST PAS INVENTÉ. Il est repris de `kw41-42-ersetzen.mjs`
//  (clause 377) et de son ancêtre `excel-import-zuruecknehmen.mjs` :
//    · DEUX TEMPS : sans `--anwenden`, rien n'est écrit, et le plan s'imprime,
//      clé par clé, avec le compte, la version et le geste ;
//    · `--welt=prod|staging` OBLIGATOIRE, jamais de monde par défaut ;
//    · REFUS si le monde a bougé entre la lecture et l'écriture : la version
//      de chaque clé à écrire est relue juste avant la photo, et une seule
//      divergence arrête tout ;
//    · PHOTO AVANT ÉCRITURE : `backup:kw41-loeschen:<ts>` porte la valeur ET
//      la version de chaque clé réécrite, insérée puis RELUE avant la
//      première écriture ;
//    · COMPARE-AND-SWAP sur chaque clé ;
//    · TRACE AU VERLAUF, dans la forme exacte de `logEreignis` ;
//    · RETOUR : `--welt=<monde> --wiederherstellen=<ts> --anwenden`.
//
//  CE QU'IL TOUCHE ET CE QU'IL GARDE est écrit UNE fois, dans la partie pure
//  `src/lib/dispo/kw41Loeschplan.js`, que le banc lit sans base. Ici : la
//  lecture, l'impression, la photo, l'écriture, la trace.
//
//  LA RÈGLE DE PRUDENCE DE LA CLAUSE : un document déjà SIGNÉ ou un
//  Leistungsnachweis déjà ENVOYÉ au client est listé à part et NON supprimé.
//  `--auch-signierte` le retire aussi ; cette option est un oui séparé de
//  le propriétaire, et elle est refusée par défaut.
//
//  L'ÉCRITURE EN PRODUCTION EST JOUÉE PAR LE PROPRIÉTAIRE LUI-MÊME, commande par
//  commande, comme pour la clause 377. L'outil se livre avec le plan imprimé.
//
//  USAGE
//    node scripts/dispo/kw41-loeschen.mjs --welt=prod                        (le plan, rien d'écrit)
//    node scripts/dispo/kw41-loeschen.mjs --welt=prod --anwenden             (l'écriture)
//    node scripts/dispo/kw41-loeschen.mjs --welt=prod --anwenden --auch-signierte
//    node scripts/dispo/kw41-loeschen.mjs --welt=prod --wiederherstellen=<ts>
//    node scripts/dispo/kw41-loeschen.mjs --welt=prod --wiederherstellen=<ts> --anwenden
//
//  Codes de sortie : 0 le plan est imprimé ou l'écriture a réussi ; 1 le monde
//  a bougé, ou une écriture a échoué ; 2 les arguments ou l'accès sont en cause
//  et rien n'a été touché.
// ============================================================
import { historischGesperrt } from "../lib/historisch.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { unpackWeek } from "../../src/lib/woche.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { kw41Loeschplan, zuLesende, zuSchreibende, glockenZurueckziehenSql } from "../../src/lib/dispo/kw41Loeschplan.js";

const APP_STATE = "public.app_state";
const PHOTO_PREFIX = "backup:kw41-loeschen:";
const WERKZEUG = "kw41-loeschen";
const TAG = "05.10-11.10.26";
const REF_NAME = { prod: "production", staging: "staging" };
//  Les chroniques : on ne lit que leur taille, elles ne sont pas touchées.
const NUR_GEZAEHLT = ["state:eventlog", "state:kaskade_journal", "state:baustelle_delete_audit"];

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
async function mehrereLesen(welt, keys, { mitWert = true } = {}) {
  const liste = keys.map(sqlText).join(", ");
  const spalten = mitWert ? "key, value, version, length(value) as laenge" : "key, version, length(value) as laenge";
  const l = await sql(welt, `select ${spalten} from ${APP_STATE} where key in (${liste})`, { fristMs: 300_000 });
  if (!Array.isArray(l)) throw new Error("lecture groupée illisible : l'API n'a pas rendu de lignes");
  return new Map(l.map((r) => [r.key, { value: r.value, version: r.version, laenge: r.laenge }]));
}
async function schreiben(welt, key, value, version) {
  const l = await sql(welt,
    `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1)
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base ; quelqu'un a écrit entre-temps. L'outil s'arrête ; relire sans drapeau, ou revenir par --wiederherstellen.`);
}
async function anlegen(welt, key, value) {
  const l = await sql(welt,
    `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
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
    for (const [k, v] of Object.entries(schluessel)) console.log(`  · ${k} reviendrait à la valeur de la version ${v.version}`);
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

// ------------------------------------------------------------
//  L'IMPRESSION DU PLAN. Pas de nom de personne : des clés, des comptes, des
//  identifiants de document.
// ------------------------------------------------------------
const GESTE_WORT = { vider: "VIDER", entfernen: "RETIRER les entrées de la semaine", behalten: "GARDER", unveraendert: "rien à retirer" };
function planDrucken(welt, plan, versionen) {
  const w = plan.woche;
  console.log(`MONDE « ${welt} » ; plan de suppression de la semaine ${plan.merkmale.tag} (${plan.merkmale.montag} au ${plan.merkmale.sonntag}) :`);
  console.log(`  plan:week:${plan.merkmale.tag} (version ${versionen.get(`plan:week:${plan.merkmale.tag}`) ?? "absente"}) : ${w.kaesten} Kästen, ${w.zeilen} lignes, ${w.personen} personnes, ${w.material} matériels, ${w.sids} Schichten avec sid, ${w.titel} titres distincts`);
  console.log("\nCE QUI S'Y RÉFÈRE, clé par clé :");
  for (const f of plan.familien) {
    const v = versionen.get(f.key);
    const kopf = `  · ${f.key}${f.vorhanden ? ` (version ${v ?? "?"})` : " (absente)"} : ${GESTE_WORT[f.geste] || f.geste}`;
    const zahlen = f.vorhanden && f.vorher != null ? ` ; avant ${f.vorher}, retiré ${f.entfernt}, reste ${f.bleibt}` : (f.laenge != null ? ` ; ${f.laenge} octets` : "");
    console.log(kopf + zahlen);
    if (f.motiv) console.log(`      motif : ${f.motiv}`);
    for (const a of f.apart || []) {
      const d = [a.id, a.vorlage, a.zustand, a.zeitraum].filter(Boolean).join(" · ");
      console.log(`      À PART, gardé : ${d} ; ${a.grund}`);
    }
  }
  const schreibt = zuSchreibende(plan);
  console.log(`\n${schreibt.length} clé(s) seraient écrites : ${schreibt.map((f) => f.key).join(", ") || "aucune"}.`);
  const apart = plan.familien.reduce((n, f) => n + (f.apart || []).length, 0);
  if (apart) console.log(`${apart} entrée(s) listée(s) à part et gardée(s).`);
}

async function main() {
  const welt = argOf("welt");
  if (!["prod", "staging"].includes(welt)) {
    console.error(["REFUS : le monde est obligatoire et sans valeur par défaut.", "  --welt=prod   ou   --welt=staging"].join("\n"));
    process.exit(2);
  }
  const weltName = REF_NAME[welt];
  if (!refs[weltName]) {
    console.error(`REFUS : aucune référence pour « ${weltName} » ; le .env du dépôt ne la porte pas.`);
    process.exit(2);
  }
  const zurueck = argOf("wiederherstellen");
  if (zurueck) return wiederherstellen(weltName, zurueck);
  const auchSignierte = hatFlag("auch-signierte");

  //  ① LA LECTURE, groupée : les valeurs des clés que le plan juge, la taille
  //     seule pour les chroniques.
  //  K4-NOTIF-KV-AUS (29.10.2026) : sous read_from["notifications:kv"] = "aus", la
  //  copie state:notifv2 n'est plus tenue — ni lue ni écrite ; les cloches de la
  //  semaine se cherchent dans la TABLE (mêmes critères) et s'y retirent (⑤ bis).
  const schalter = (await sql(weltName, "select value ->> 'notifications' as n, value ->> 'notifications:kv' as kv from public.app_config where key = 'read_from'")) || [];
  const ohneKopie = !!(schalter[0] && schalter[0].n === "tables" && schalter[0].kv === "aus");
  const glockenTabelle = ohneKopie ? ((await sql(weltName, "select distinct on (quelle_id) quelle_id as id, titel, text, ziel from public.notifications where quelle_id is not null and zurueckgezogen_am is null order by quelle_id, created_at desc", { fristMs: 300_000 })) || []) : null;
  if (ohneKopie) console.log(`kvAus : ${glockenTabelle.length} cloche(s) ouverte(s) lue(s) dans la table ; state:notifv2 n'est ni lue ni écrite.`);
  const alleKeys = zuLesende(TAG, { ohneKopie });
  const vollKeys = alleKeys.filter((k) => !NUR_GEZAEHLT.includes(k));
  const gelesen = await mehrereLesen(weltName, vollKeys);
  const gezaehlt = await mehrereLesen(weltName, NUR_GEZAEHLT, { mitWert: false });
  const werte = {};
  const versionen = new Map();
  for (const [k, r] of gelesen) { werte[k] = jsonOderNull(r.value); versionen.set(k, r.version); }
  const nurGezaehlt = {};
  for (const [k, r] of gezaehlt) { nurGezaehlt[k] = { laenge: r.laenge }; versionen.set(k, r.version); }
  if (!gelesen.has(`plan:week:${TAG}`)) {
    console.error(`REFUS : plan:week:${TAG} n'est pas dans le monde « ${welt} ». Rien à supprimer, rien n'est touché.`);
    process.exit(2);
  }

  //  ② LE PLAN, calculé par la partie pure, puis imprimé.
  const plan = kw41Loeschplan({ tag: TAG, werte, unpack: unpackWeek, auchSignierte, nurGezaehlt, glockenTabelle });
  planDrucken(welt, plan, versionen);
  const schreibt = zuSchreibende(plan);
  if (!hatFlag("anwenden")) {
    console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer.");
    process.exit(0);
  }
  if (!schreibt.length) { console.log("\nRien à écrire : le monde ne porte plus rien de cette semaine."); process.exit(0); }

  //  ③ LE MONDE EST-IL ENCORE CELUI QU'ON A LU ? Les versions sont relues
  //     juste avant la photo ; une seule divergence arrête tout.
  const frisch = await mehrereLesen(weltName, schreibt.map((f) => f.key), { mitWert: false });
  for (const f of schreibt) {
    const jetzt = frisch.get(f.key);
    if (!jetzt) { console.error(`REFUS : ${f.key} n'est plus dans la base. Rien n'est écrit.`); process.exit(1); }
    if (Number(jetzt.version) !== Number(versionen.get(f.key))) {
      console.error([
        `REFUS : ${f.key} est passée de la version ${versionen.get(f.key)} à ${jetzt.version} pendant la lecture.`,
        "  Quelqu'un a écrit entre-temps. Rien n'est écrit : relancer sans drapeau,",
        "  relire le plan, et seulement alors relancer avec --anwenden.",
      ].join("\n"));
      process.exit(1);
    }
  }

  //  ④ LA PHOTO, INSÉRÉE PUIS RELUE, AVANT LA PREMIÈRE ÉCRITURE.
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const photo = {
    am: new Date().toISOString(), welt, werkzeug: WERKZEUG, tag: TAG, auchSignierte,
    grund: "Wortlaut 515 (08.10.2026, 17 h 00) : supprimer complètement toute la planification de la KW 41 et tout ce qui s'y réfère",
    schluessel: Object.fromEntries(schreibt.map((f) => [f.key, { value: gelesen.get(f.key).value, version: versionen.get(f.key) }])),
  };
  await anlegen(weltName, photoKey, JSON.stringify(photo));
  const relue = await lesen(weltName, photoKey);
  const rp = jsonOderNull(relue && relue.value);
  if (!rp || !rp.schluessel || Object.keys(rp.schluessel).length !== schreibt.length) {
    console.error(`REFUS : la photo ${photoKey} a été insérée mais ne se relit pas complètement. AUCUNE écriture n'a eu lieu.`);
    process.exit(1);
  }
  console.log(`\nPhoto ${photoKey} écrite ET relue (${Object.keys(rp.schluessel).length} clés).`);

  //  ⑤ L'ÉCRITURE, clé par clé, en compare-and-swap. La semaine en dernier :
  //     si une écriture échoue avant, le plan est encore là pour relire.
  const reihenfolge = [...schreibt.filter((f) => f.geste !== "vider"), ...schreibt.filter((f) => f.geste === "vider")];
  const fait = [];
  for (const f of reihenfolge) {
    try {
      await schreiben(weltName, f.key, JSON.stringify(f.neu), versionen.get(f.key));
      fait.push(f.key);
      console.log(`  · ${f.key} ${f.geste === "vider" ? "vidée" : `: ${f.entfernt} entrée(s) retirée(s)`}`);
    } catch (e) {
      console.error(`\nÉCHEC sur ${f.key} : ${e && e.message ? e.message : e}`);
      console.error(`  ${fait.length} clé(s) déjà écrite(s) : ${fait.join(", ") || "aucune"}.`);
      console.error(`  Retour : node scripts/dispo/kw41-loeschen.mjs --welt=${welt} --wiederherstellen=${ts} --anwenden`);
      process.exit(1);
    }
  }

  //  ⑤ bis (27.10.2026, W2 Glocke) — LES CLOCHES RETIRÉES DU KV LE SONT AUSSI
  //     DE LA TABLE, sinon elles restent ouvertes chez leurs destinataires.
  //     Après les clés : un échec ici ne défait rien et se DIT.
  const glockenSql = glockenZurueckziehenSql(plan.glockenWeg);
  if (glockenSql) {
    try {
      await sql(weltName, glockenSql);
      console.log(`  · ${plan.glockenWeg.length} cloche(s) retirée(s) aussi de la table notifications`);
    } catch (e) {
      console.log(`ATTENTION : les cloches n'ont pas été retirées de la table (${e && e.message ? e.message : e}). Les clés SONT écrites.`);
    }
  }

  //  ⑥ LA TRACE. Son absence ne défait pas l'écriture, mais elle se DIT.
  try {
    const log = await lesen(weltName, EVENTLOG_KEY);
    if (!log) console.log(`ATTENTION : ${EVENTLOG_KEY} est ABSENTE : la trace n'a pas pu être posée.`);
    else {
      const eintrag = verlaufEintrag({
        aktion: "plan_woche_geloescht",
        ref: { tag: TAG, schluessel: schreibt.map((f) => f.key) },
        details: `${TAG} : ${plan.woche.kaesten} Kästen retirés ; ${schreibt.length} clés écrites ; ${schreibt.filter((f) => f.geste === "entfernen").reduce((n, f) => n + f.entfernt, 0)} entrées retirées dans les magasins liés`,
        grund: "Wortlaut 515 : ordre de le propriétaire du 08.10.2026, 17 h 00",
        vorher: `${TAG}:${plan.woche.kaesten}`,
        nachher: `${TAG}:0`,
      });
      const { neu: log2, ueberlauf } = eventlogAnhaengen(Array.isArray(jsonOderNull(log.value)) ? jsonOderNull(log.value) : [], eintrag);
      if (ueberlauf.length) console.log(`NOTE : ${ueberlauf.length} entrée(s) sortent de la fenêtre vive du journal ; elles ne sont pas archivées.`);
      await schreiben(weltName, EVENTLOG_KEY, JSON.stringify(log2), log.version);
      console.log("  · trace posée au Verlauf");
    }
  } catch (e) {
    console.log(`ATTENTION : la trace au Verlauf a échoué (${e && e.message ? e.message : e}). Les clés SONT écrites ; seule la trace manque.`);
  }

  const rapport = resolve(process.cwd(), `docs/AUTOPILOT/KW41-515/GELOESCHT-${welt}-${ts}.json`);
  mkdirSync(dirname(rapport), { recursive: true });
  writeFileSync(rapport, JSON.stringify({
    am: new Date().toISOString(), welt, werkzeug: WERKZEUG, tag: TAG, photo: photoKey, auchSignierte,
    woche: plan.woche,
    familien: plan.familien.map((f) => ({ key: f.key, geste: f.geste, vonVersion: versionen.get(f.key) ?? null, vorher: f.vorher, entfernt: f.entfernt, bleibt: f.bleibt, apart: (f.apart || []).length })),
    rueckweg: `node scripts/dispo/kw41-loeschen.mjs --welt=${welt} --wiederherstellen=${ts} --anwenden`,
  }, null, 2), "utf8");
  console.log(`\nFait. Rapport : ${rapport}`);
  console.log(`Retour possible : node scripts/dispo/kw41-loeschen.mjs --welt=${welt} --wiederherstellen=${ts} --anwenden`);
  process.exit(0);
}

historischGesperrt("kw41-loeschen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
