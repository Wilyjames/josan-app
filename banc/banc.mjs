// Banc PGlite de SANTE-PROD.json : schéma complet (tarball de bau.mjs), chaque requête
// dans BEGIN READ ONLY … ROLLBACK ; d'abord base vide, puis fautes injectées (elles DOIVENT se voir) ;
// enfin aucune sortie ne porte d'uuid, d'e-mail ni de nom injecté.
import fs from "node:fs"; import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
const [,, TGZ, JSONF] = process.argv;
const Q = JSON.parse(fs.readFileSync(JSONF, "utf8"));
const db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(TGZ)]) });
const INTERDIT = /\b(insert|update|delete|merge|truncate|alter|create|drop|grant|revoke|copy|call|do|vacuum|analyze|lock|nextval|setval|set_config|pg_terminate_backend|pg_cancel_backend|dblink|lo_import|lo_export|pg_read_file|pg_sleep|refresh|notify|listen|reindex|cluster|comment|security|execute|prepare)\b/i;
let echecs = 0; const ok = (c, m) => { if (!c) { echecs++; console.log("ÉCHEC", m); } };
const lauf = async (id) => { await db.exec("begin read only"); try { return (await db.query(Q[id])).rows; } finally { await db.exec("rollback"); } };
// 1. forme
for (const [id, sql] of Object.entries(Q)) {
  ok(/^(select|with)\s/i.test(sql), `${id} : ne commence pas par select/with`);
  ok(!sql.includes(";"), `${id} : contient ;`);
  const sansChaines = sql.replace(/'(?:[^']|'')*'/g, "''").replace(/\$f\$[\s\S]*?\$f\$/g, (m) => m.replace(/'(?:[^']|'')*'/g, "''"));
  const m = sansChaines.match(INTERDIT); ok(!m || /^(security)$/i.test("x"), `${id} : mot interdit « ${m && m[0]} »`);
}
// 2. base vide
for (const id of Object.keys(Q)) { try { await lauf(id); } catch (e) { ok(false, `${id} (vide) : ${e.message}`); } }
// 3. fautes injectées
const NOM = "Zorro Testperson", MAIL = "zorro@example.org";
const U1 = "11111111-1111-4111-8111-111111111111", U2 = "22222222-2222-4222-8222-222222222222", U3 = "33333333-3333-4333-8333-333333333333";
const ex = (s, p) => db.query(s, p);
await ex(`insert into auth.users (id, email) values ($1, $4), ($2, 'b@example.org'), ($3, 'c@josan-test.invalid')`, [U1, U2, U3, MAIL]);
await ex(`insert into public.profiles (id, email, role, rolle, name, aktiv) values ($1, $2, null, null, $3, true) on conflict (id) do update set role = null, rolle = null`, [U1, MAIL, NOM]);
await ex(`insert into public.profiles (id, email, role, rolle, name, aktiv) values ($1, 'b@example.org', 'chefin', 'mitarbeiter', 'B', true) on conflict (id) do update set role = 'chefin', rolle = 'mitarbeiter'`, [U2]);
await ex(`insert into public.profiles (id, email, role, rolle, name, aktiv, droles) values ($1, 'c@josan-test.invalid', 'administrator', 'administrator', 'C', true, '{master,zzz}') on conflict (id) do update set droles = '{master,zzz}'`, [U3]);
const ev = (am, aktion, details, akteur = U2) => ex(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, payload) values ($1, 'system.' || $2, 'system', $2, $3, $4, jsonb_build_object('details', $5::jsonb))`, [am, aktion, akteur, NOM, JSON.stringify(details)]);
const jetzt = Date.now(), vor = (min) => new Date(jetzt - min * 60000).toISOString();
await ev(vor(30), "ausstand_nachsenden_abgebrochen", { key: `state:dokumente`, grund: "kollision", gesendet: 0, offen: 3, zurueckgehalten: 1, fremd: 0 });
await ev(vor(40), "ausstand_nachsenden_abgebrochen", { key: `plan:week:${U1}`, grund: "kollision", offen: 2 });
for (let i = 0; i < 21; i++) await ev(vor(100 - i), "ausstand_automatisch_zusammengefuehrt", { key: "state:dokumente", konto: U2, ts: "2026-11-06T10:00:00Z", konflikte: i === 0 ? 2 : 0, gewonnen: "server", ueberschrieben: i === 0 ? [{ pfad: "x", vorher: NOM, nachher: MAIL }, { pfad: "y" }] : [] });
await ex(`insert into public.event_log (am, typ, domaene, aktion, akteur, payload) values (now(), 'system.zugriff_verweigert', 'system', 'zugriff_verweigert', $1, '{}')`, [U1]);
await ex(`insert into public.kv_kollision_zaehler (schluessel_gefaltet, tag, n) values ('state:dokumente', current_date, 7), ('plan:week:${U1}', current_date, 2)`);
await ex(`insert into public.kv_spiegel_fehler (am, domaene, schluessel, kv_version, eintrag, sqlstate, meldung) values (now(), 'antraege', 'state:antraege', 5, 'x', '23505', $1)`, [NOM]);
await ex(`insert into cron.job_run_details (jobid, status, return_message, start_time, end_time) select jobid, 'failed', 'ERROR: relation "x" for ''${MAIL}'' ${U1}', now() - interval '1 hour', now() - interval '59 minutes' from cron.job where jobname = 'push-uhr'`);
await ex(`insert into cron.job_run_details (jobid, status, return_message, start_time, end_time) select jobid, 'succeeded', '1 row', now() - interval '2 hour', now() - interval '119 minutes' from cron.job where jobname = 'push-uhr'`);
await ex(`insert into public.notifications (empfaenger_id, typ, titel, text, push_ergebnis, created_at) values ($1, 't', $2, $2, 'ohne_abo', now() - interval '1 hour'), ($1, 't', 'x', 'x', null, now() - interval '1 hour')`, [U2, NOM]);
await ex(`insert into public.push_subscriptions (profile_id, endpoint, keys) values ($1, 'https://push.example/${U1}', '{}')`, [U1]);
await ex(`insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify([{ id: "a1", name: NOM, typ: "urlaub", von: "2026-11-01" }])]);
await ex(`insert into public.app_state (key, value) values ('file:${U1}', 'x') on conflict do nothing`);
// parité : un écart, un surnuméraire, une forme objekt et une forme à id composé
await ex(`insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify([{ id: "a1", name: NOM, typ: "urlaub", von: "2026-11-01" }, { id: "a2", typ: "krank" }, { kein: "id" }])]);
await ex(`insert into public.antraege_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version) values ('state:antraege', '', 'a2', '{"id":"a2","typ":"urlaub"}', 1), ('state:antraege', '', 'zz', '{}', 1)`).catch((e) => ok(false, "seed antraege : " + e.message));
const R = {}; for (const id of Object.keys(Q)) { try { R[id] = await lauf(id); } catch (e) { ok(false, `${id} (fautes) : ${e.message}`); } }
const f = (id, pred, m) => ok((R[id] || []).some(pred), `${id} : ${m}`);
f("E02_bilan_depuis_reference", (r) => r.periode === "c_dernieres_24h" && r.abandons == 2 && r.somme_offen_abandons == 5 && r.fusions == 21 && r.entrees_fusionnees == 1 && r.champs_ecrases == 2 && r.entrees_ecrasees == 1, "bilan 24 h");
f("E01_file_par_jour", (r) => r.aktion === "ausstand_automatisch_zusammengefuehrt" && r.evenements == 21, "fusions du jour");
f("E03_abandons_par_motif_et_famille_7j", (r) => r.famille === "plan:week" && r.motif === "kollision", "famille masquée");
f("E04_ecrasements_par_famille_7j", (r) => r.famille === "state:dokumente" && r.champs == 2, "écrasement");
f("E05_boucle_de_refusion_7j", (r) => r.boucles_20_plus == 1 && r.record == 21, "boucle ≥ 20");
f("E06_collisions_serveur_par_jour", (r) => r.collisions == 9, "collisions");
f("E07_collisions_serveur_top_cles_3j", (r) => r.cle_pliee === "plan:week:{uuid}", "clé masquée");
f("F01_miroirs_echecs", (r) => r.domaene === "antraege" && r.sur_24h == 1, "échec miroir");
f("F03_journal_refus_et_echecs_7j", (r) => r.aktion === "zugriff_verweigert", "refus");
f("C01_cron_24h_par_job", (r) => r.job === "push-uhr" && r.echecs == 1 && r.executions == 2, "cron");
f("C02_cron_echecs_par_motif_24h", (r) => r.job === "push-uhr", "motif cron");
f("C03_cron_jobs_muets", (r) => r.job === "g6-event-log-pflege" && r.dernier_lancement === null, "job muet");
// M01 en SQL pur = la vraie fonction de parité, domaine par domaine (là où M01 mesure)
{
  let compares = 0;
  for (const r of R.M01_parite_tous_domaines || []) {
    if (r.parite?.non_mesure) continue;
    const fn = (await db.query(`select paritaet from public.kv_spiegel_quellen where domaene = $1`, [r.domaene])).rows[0].paritaet;
    const vrai = (await db.query(`select public.${fn}() as v`)).rows[0].v; const ref = r.parite.partiel ? Object.values(vrai).find((x) => x && typeof x === "object" && "tabelle" in x) : vrai;
    for (const k of ["kv", "tabelle", "fehlt", "ueberzaehlig", "abweichend"]) ok(Number(ref[k]) === Number(r.parite[k]), `M01 ${r.domaene}.${k} : SQL pur ${r.parite[k]} ≠ fonction ${ref[k]}`);
    compares++;
  }
  const a = (R.M01_parite_tous_domaines || []).find((r) => r.domaene === "antraege");
  ok(a && a.parite.fehlt == 1 && a.parite.ueberzaehlig == 1 && a.parite.abweichend == 1, "M01 antraege : fehlt/ueberzaehlig/abweichend = 1/1/1");
  console.log(`M01 : ${compares} domaines comparés à leur fonction, ${(R.M01_parite_tous_domaines || []).filter((r) => r.parite?.non_mesure).length} non mesurés`);
}
ok((R.M01_parite_tous_domaines || []).length >= 100, `M01 : ${R.M01_parite_tous_domaines?.length} domaines`);
f("N01_notifications_par_jour", (r) => r.sans_abonnement == 1, "sans abonnement");
f("N04_abonnements_push", (r) => r.abonnements == 1, "abonnements");
f("N05_destinataires_sans_abonnement_7j", (r) => r.sans_abonnement_actif == 1, "destinataire sans abonnement");
f("R02_incoherences_comptes", (r) => r.sans_role >= 1 && r.role_texte_hors_classe >= 1 && r.droles_hors_vocabulaire >= 1, "rôles incohérents");
f("R03_droles_utilises", (r) => r.drole === "master" && r.dont_test == 1, "drôles");
f("H06_kv_plus_grosses_cles", (r) => true, "kv");
ok(!(R.H06_kv_plus_grosses_cles || []).some((r) => /[0-9a-f]{8}-/.test(r.cle)), "H06 : uuid non masqué");
// 4. aucune donnée personnelle en sortie
const tout = JSON.stringify(R);
for (const [k, re] of [["uuid", /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i], ["e-mail", /[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/], ["nom", /Zorro/]]) {
  const m = tout.match(re); ok(!m, `sortie : ${k} trouvé (${m && tout.slice(Math.max(0, m.index - 120), m.index + 40)})`);
}
fs.writeFileSync(JSONF.replace(/\.json$/, ".banc-sortie.json"), JSON.stringify(R, null, 1));
console.log(`${Object.keys(Q).length} requêtes, ${echecs} échec(s)`);
await db.close(); process.exit(echecs ? 1 : 0);
