// ============================================================
//  07.10.2026 · Wortlaut 414, relecture — UN NOM ÉCRIT AUTREMENT PAR L'EXCEL
//  REPREND LE NOM DE SA FICHE.
//
//  La relecture de la fusion des KW 41 et 42 (fenêtre Wochenplan, outil
//  fusion-pruefen-kw41-42) n'a trouvé aucun Kasten doublé et UN cas : en KW 42,
//  mercredi, Kirch Göns 22:00-05:00, poste 250 BAE, l'app portait
//  « Dimitri Deumeni » (fiche Stammdaten 0pufre4) et l'Excel écrit
//  « Demeuni Prado Dimitri » ; la fusion a posé l'écriture de l'Excel. Sous ce
//  nom, la paie, le Nachweis et la Doppelschicht ne retrouvent pas la fiche.
//  le propriétaire, dans la boîte de question du 07.10 au soir : « Écrire « Dimitri
//  Deumeni », le nom de sa fiche ».
//
//  CE QUE FAIT L'OUTIL, ET RIEN D'AUTRE : dans UNE semaine d'UN monde, chaque
//  cellule de personne dont `gemeldet` ou `abgerechnet` est exactement l'ancien
//  nom reçoit le nom de la fiche ET son identifiant (maId / abMaId), rien
//  d'autre ne bouge. Le patron est celui de kw41-42-ersetzen.mjs : deux temps
//  (sans `--anwenden`, rien n'est écrit), `--welt` obligatoire, photo écrite et
//  RELUE avant la première écriture, compare-and-swap sur la version lue,
//  trace au Verlauf, retour par la photo.
//
//  Usage :
//    node scripts/dispo/kw42-name-korrigieren.mjs --welt=prod --woche=12.10-18.10.26 \
//      --von="Demeuni Prado Dimitri" --nach="Dimitri Deumeni" --maId=0pufre4 [--anwenden]
//    node scripts/dispo/kw42-name-korrigieren.mjs --welt=prod --wiederherstellen=<ts> --anwenden
// ============================================================
import { historischGesperrt } from "../lib/historisch.mjs";
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { EVENTLOG_KEY, eventlogAnhaengen, verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";

const WERKZEUG = "scripts/dispo/kw42-name-korrigieren.mjs";
const PHOTO_PREFIX = "backup:kw42-name-korrigieren:";
const REF_NAME = { prod: "production", staging: "staging" };
const argOf = (nom) => {
  const a = process.argv.slice(2).find((x) => x.startsWith(`--${nom}=`));
  return a ? a.slice(nom.length + 3).replace(/^"|"$/g, "") : "";
};
const hatFlag = (nom) => process.argv.slice(2).includes(`--${nom}`);
const t = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const jsonOderNull = (v) => { try { return typeof v === "string" ? JSON.parse(v) : v; } catch { return null; } };

const APP_STATE = "public.app_state";
const sqlText = (v) => `'${String(v).replace(/'/g, "''")}'`;
//  Les trois primitives sont celles, éprouvées, de kw41-42-ersetzen.mjs :
//  même table, même écriture du texte, même compare-and-swap.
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
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien n'a été écrasé.`);
  return Number(version) + 1;
}
async function anlegen(welt, key, value) {
  const l = await sql(welt,
    `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
}

async function wiederherstellen(welt, ts) {
  const key = `${PHOTO_PREFIX}${ts}`;
  const photo = await lesen(welt, key);
  const p = photo && jsonOderNull(photo.value);
  if (!p || !p.schluessel) { console.error(`REFUS : la photo ${key} n'est pas lisible dans « ${welt} ».`); process.exit(2); }
  if (!hatFlag("anwenden")) {
    for (const [k, v] of Object.entries(p.schluessel)) console.log(`  · ${k} reviendrait à la version ${v.version} (rien n'est écrit sans --anwenden)`);
    process.exit(0);
  }
  for (const [k, v] of Object.entries(p.schluessel)) {
    const jetzt = await lesen(welt, k);
    if (!jetzt) { console.error(`REFUS : ${k} n'existe plus.`); process.exit(1); }
    await schreiben(welt, k, typeof v.value === "string" ? v.value : JSON.stringify(v.value), jetzt.version);
    console.log(`  · ${k} remis`);
  }
  console.log(`Retour fait depuis ${key}.`);
}

async function main() {
  const welt = argOf("welt");
  if (!["prod", "staging"].includes(welt)) { console.error("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut."); process.exit(2); }
  const weltName = REF_NAME[welt];
  if (!refs[weltName]) { console.error(`REFUS : aucune référence pour « ${weltName} » dans le .env.`); process.exit(2); }
  const zurueck = argOf("wiederherstellen");
  if (zurueck) return wiederherstellen(weltName, zurueck);

  const woche = argOf("woche"), von = t(argOf("von")), nach = t(argOf("nach")), maId = t(argOf("maId"));
  if (!/^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/.test(woche) || !von || !nach) {
    console.error("REFUS : --woche=JJ.MM-JJ.MM.AA, --von=\"ancien nom\" et --nach=\"nom de la fiche\" sont obligatoires.");
    process.exit(2);
  }
  const key = `plan:week:${woche}`;
  const jetzt = await lesen(weltName, key);
  if (!jetzt) { console.error(`REFUS : ${key} n'est pas dans « ${weltName} ».`); process.exit(1); }
  const w = unpackWeek(jsonOderNull(jetzt.value) || {});
  const treffer = [];
  for (const [bi, b] of (w.blocks || []).entries()) {
    for (const [pi, p] of ((b && b.pers) || []).entries()) {
      for (const [d, x] of ((p && p.perDay) || []).entries()) {
        if (!x) continue;
        let geaendert = false;
        if (t(x.gemeldet) === von) { x.gemeldet = nach; if (maId) x.maId = maId; geaendert = true; }
        if (t(x.abgerechnet) === von) { x.abgerechnet = nach; if (maId) x.abMaId = maId; geaendert = true; }
        if (geaendert) treffer.push({ bi, pi, d, titel: t((b.titles || [])[d] || (b.titles || []).find(Boolean)), funktion: t(x.funktion) });
      }
    }
  }
  console.log(`MONDE « ${welt} », ${key} (version ${jetzt.version}) : ${treffer.length} cellule(s) portent « ${von} ».`);
  for (const x of treffer) console.log(`  · Kasten ${x.bi}, jour ${x.d}, ${x.titel} · ${x.funktion} → « ${nach} »${maId ? ` (${maId})` : ""}`);
  if (!treffer.length) { console.log("Rien à écrire."); process.exit(0); }
  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); process.exit(0); }

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  await anlegen(weltName, photoKey, JSON.stringify({
    am: new Date().toISOString(), welt, werkzeug: WERKZEUG,
    grund: `Wortlaut 414, relecture : « ${von} » reprend le nom de sa fiche « ${nach} »`,
    schluessel: { [key]: { value: jetzt.value, version: jetzt.version } },
  }));
  const relue = await lesen(weltName, photoKey);
  const rp = jsonOderNull(relue && relue.value);
  if (!rp || !rp.schluessel || !rp.schluessel[key]) { console.error(`REFUS : la photo ${photoKey} ne se relit pas. Rien n'est écrit.`); process.exit(1); }
  console.log(`Photo ${photoKey} écrite ET relue.`);
  const neueVersion = await schreiben(weltName, key, JSON.stringify(packWeek(w)), jetzt.version);
  console.log(`  · ${key} écrite (version ${neueVersion})`);
  try {
    const log = await lesen(weltName, EVENTLOG_KEY);
    if (log) {
      const eintrag = verlaufEintrag({
        aktion: "plan_name_korrigiert", ref: { tag: woche, maId: maId || null },
        details: `${treffer.length} Zelle(n) : « ${von} » → « ${nach} »`,
        grund: "Wortlaut 414, relecture de la fusion — décision de le propriétaire du 07.10.2026",
        vorher: von, nachher: nach,
      });
      const { neu } = eventlogAnhaengen(Array.isArray(jsonOderNull(log.value)) ? jsonOderNull(log.value) : [], eintrag);
      await schreiben(weltName, EVENTLOG_KEY, JSON.stringify(neu), log.version);
      console.log("  · trace posée au Verlauf");
    }
  } catch (e) { console.log(`ATTENTION — trace au Verlauf non posée (${e && e.message ? e.message : e}) ; la semaine EST écrite.`); }
  console.log(`Retour possible : node ${WERKZEUG} --welt=${welt} --wiederherstellen=${ts} --anwenden`);
}
historischGesperrt("kw42-name-korrigieren");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
main().catch((e) => { console.error(`REFUS : ${e && e.message ? e.message : e}`); process.exit(2); });
