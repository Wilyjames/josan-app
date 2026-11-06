// ============================================================
//  R3 — LES FICHES DE state:dokumente ÉCRASÉES LE 30.10 PAR UNE FUSION
//  AUTOMATIQUE, REPOSÉES PAR dokument_setzen (CAS PAR FICHE) QUAND LA v2
//  MANQUE AUSSI EN LIGNE (ausgangsdokumente). Décision :
//  src/lib/reparatur/r3Dokumente.js. Cadre : ./_rahmen.mjs.
//
//  USAGE (la fenêtre du journal est obligatoire, en ISO)
//    node scripts/reparatur/r3-dokumente.mjs --abfragen --von=2026-10-30T07:50:00Z --bis=2026-10-30T08:00:00Z
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=… --bis=… [--erwartet=2] --lesen-aus=<f.json>
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=… --bis=… [--erwartet=2]             (plan)
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=… --bis=… [--erwartet=2] --anwenden  (VERROUILLÉ)
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --pruefen=<ts>
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { r3Plan, gleich } from "../../src/lib/reparatur/r3Dokumente.js";

const WERKZEUG = "r3-dokumente";
const KEY = "state:dokumente";
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export function r3Abfragen(von, bis) {
  const filt = `aktion = 'ausstand_automatisch_zusammengefuehrt' and coalesce(ref_text, payload->>'ref', payload->'details'->>'key') = ${lit(KEY)} and am >= ${lit(von)}::timestamptz and am < ${lit(bis)}::timestamptz`;
  const ub = "coalesce(ev.payload->'details', ev.payload)->'ueberschrieben'";
  const ids = `select distinct substring(u->>'pfad' from '^\\[([^\\]]+)\\]') from public.event_log ev, jsonb_array_elements(case when jsonb_typeof(${ub}) = 'array' then ${ub} else '[]'::jsonb end) u where ${filt}`;
  return {
    ereignisse: `select id::text as id, am, rolle, payload from public.event_log where ${filt} order by am, id`,
    version: `select version from public.app_state where key = ${lit(KEY)}`,
    fichen: `select e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = ${lit(KEY)} and e->>'id' in (${ids})`,
    zeilen: `select id, version, updated_at, daten from public.ausgangsdokumente where id in (${ids}) order by id`,
    akteur: "select id from public.profiles where role = 'disposition' and drole = 'master' and aktiv order by created_at nulls last, id limit 1",
  };
}
const claims = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(id), role: "authenticated" }))}, true) as x)`;

async function r3(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  const von = argOf("von"), bis = argOf("bis");
  const lesenAus = argOf("lesen-aus"), pruefen = argOf("pruefen");
  if (hatFlag("abfragen")) {
    if (!ISO.test(von) || !ISO.test(bis)) refus("REFUS : --abfragen demande --von et --bis en ISO (ex. 2026-10-30T07:50:00Z).");
    console.log(JSON.stringify(r3Abfragen(von, bis), null, 2)); return;
  }
  if (lesenAus && (hatFlag("anwenden") || pruefen)) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden et --pruefen y sont interdits. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);

  if (pruefen) {
    const photoKey = `${PHOTO_PREFIX}r3:${pruefen}`;
    const p = await photoFuerPruefen(porte, photoKey);
    const ak = await porte.abfrage("akteur", r3Abfragen("2000-01-01T00:00Z", "2000-01-01T00:00Z").akteur);
    const ecarts = [];
    for (const f of (p.plan || []).filter((x) => x.art === "reposer")) {
      const kv = await porte.abfrage(`kv:${f.id}`, `select e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = ${lit(KEY)} and e->>'id' = ${lit(f.id)}`);
      if (kv.length !== 1) ecarts.push(`${f.id} : ${kv.length} fiche(s) dans ${KEY}`);
      else if (!gleich(jsonOderNull(kv[0].fiche), f.v2)) ecarts.push(`${f.id} : la fiche du KV n'est pas la v2`);
      if (!ak[0]) { ecarts.push(`${f.id} : aucun profil master pour lire par dokument_lesen`); continue; }
      const r = await porte.abfrage(`lesen:${f.id}`, `${claims(ak[0].id)} select public.dokument_lesen(${lit(f.id)}) as r from c`);
      const d = jsonOderNull(r[0] ? r[0].r : null);
      if (!d || !d.da) ecarts.push(`${f.id} : dokument_lesen ne la trouve pas`);
      else if (!gleich(d.dokument, f.v2)) ecarts.push(`${f.id} : dokument_lesen (quelle ${d.quelle}) ne rend pas la v2`);
    }
    console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${(p.plan || []).filter((x) => x.art === "reposer").length} fiche(s) reposée(s))`);
    for (const e of ecarts) console.log(`  ✗ ${e}`);
    if (ecarts.length) refus("", 1);
    return;
  }

  if (!ISO.test(von) || !ISO.test(bis)) refus("REFUS : --von et --bis (ISO) bornent les lignes du journal ; sans fenêtre, rien n'est lu.");
  const Q = r3Abfragen(von, bis);
  const ereignisse = await porte.abfrage("ereignisse", Q.ereignisse);
  const ver = await porte.abfrage("version", Q.version);
  const fichen = (await porte.abfrage("fichen", Q.fichen)).map((r) => jsonOderNull(r.fiche));
  const zeilen = await porte.abfrage("zeilen", Q.zeilen);
  const plan = r3Plan({ ereignisse, fichen, zeilen });
  console.log(`\nR3 · monde « ${weltKurz} » · ${KEY} version ${ver[0] ? ver[0].version : "absente"} · journal ${von} → ${bis} : ${ereignisse.length} ligne(s) (${[...new Set(ereignisse.map((e) => e.rolle || "?"))].join(", ") || "aucune"})`);
  for (const f of plan) console.log(`  ${{ reposer: "+", rien: "=", beiseite: "!" }[f.art]} ${f.id} : ${f.art === "beiseite" ? "MISE DE CÔTÉ pour Wilfrid — " : ""}${f.grund}${f.pfade ? ` [${f.pfade.join(", ")}]` : ""}`);
  const erwartet = argOf("erwartet");
  if (erwartet && Number(erwartet) !== plan.length) refus(`REFUS : ${plan.length} fiche(s) nommée(s) par le journal, --erwartet=${erwartet}. Rien n'est écrit.`);
  const zuSetzen = plan.filter((f) => f.art === "reposer");
  if (!hatFlag("anwenden")) { console.log(`\n${zuSetzen.length} fiche(s) à reposer. Rien n'a été écrit. Ajouter --anwenden pour appliquer.`); return; }
  if (!zuSetzen.length) { console.log("Rien à reposer."); return; }
  if (!ver[0]) refus(`REFUS : ${KEY} est absente.`);

  await sichtBeweisen(porte, { freigabe });
  const ak = await porte.abfrage("akteur", Q.akteur);
  if (!ak[0]) refus("REFUS : aucun profil disposition/master actif pour porter l'écriture. Rien n'est écrit.");
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r3:${ts}`;
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am: new Date().toISOString(), welt: weltKurz,
    grund: "R3 : fiches de state:dokumente écrasées par une fusion automatique, v2 reposée", von, bis, version: ver[0].version,
    plan: plan.map((f) => ({ id: f.id, art: f.art, grund: f.grund, aktuell: f.aktuell || null, v2: f.v2 || null })) });
  let version = Number(ver[0].version);
  const fertig = [];
  for (const f of zuSetzen) {
    //  La fiche relue juste avant : si elle a bougé depuis le plan, on s'arrête.
    const jetzt = await porte.abfrage(`jetzt:${f.id}`, `select a.version, e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = ${lit(KEY)} and e->>'id' = ${lit(f.id)}`);
    if (jetzt.length !== 1 || !gleich(jsonOderNull(jetzt[0].fiche), f.aktuell)) refus(`ARRÊT : ${f.id} a bougé depuis le plan. Reposées : ${fertig.join(", ") || "aucune"}. Photo ${photoKey}.`, 1);
    const r = await porte.schreiben(`${claims(ak[0].id)} select public.dokument_setzen(${lit(KEY)}, ${lit(JSON.stringify(f.v2))}, ${Number(jetzt[0].version)}) as r from c`);
    const e = jsonOderNull(r && r[0] ? r[0].r : null) || {};
    if (!e.ok) refus(`ARRÊT : dokument_setzen a refusé ${f.id} (${JSON.stringify(e)}). Reposées : ${fertig.join(", ") || "aucune"}. Photo ${photoKey}.`, 1);
    version = e.version ?? version;
    fertig.push(f.id);
    console.log(`  · ${f.id} reposée (version ${version}${e.cas ? `, CAS ${e.cas}` : ""})`);
  }
  console.log(`\nFait : ${fertig.length} fiche(s) reposée(s). Relecture : node scripts/reparatur/r3-dokumente.mjs --welt=${weltKurz} --pruefen=${ts}`);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r3, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
