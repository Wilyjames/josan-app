// SRV2-SCHNELL (24.12.2026) — UNE BASE NEUVE PORTE LES MÊMES FONCTIONS QUE LA PRODUCTION. Empreintes lues en production par COORD2 le 24.12. (du code, aucune donnée) ;
//  « auth » : authenticated peut l'exécuter. Les fichiers qui manquaient sont sans effet là où la fonction existe ; leur retour s'arrête dès qu'il y a une saisie.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

// prettier-ignore
const SOLL = [
  ["f","dokumente_kopf_stand_folgen()","5abb621c4bbb9fc2d7084d2b9f3c893d"],
  ["f","dokumente_kopf_stand_nachfuehren_1223(text,text,text,bigint,timestamp with time zone)","924a8d34ec0fa81430fc2d7913949508"],
  ["f","netz_cockpit_teil()","15339f9dcc935978ce0c69e261683e66 auth"],
  ["f","v2_dossier_mehrere_an()","599fe55d302e492ceb0d3cef15fb2051"],
  ["f","v2_dossier_phasen_an()","4c365af1743c65ba823b6b76a1b10b54"],
  ["f","v2_dossier_phasen_pfeil(text,text)","eae38c569d821138f574db8e12fe86a8"],
  ["f","v2_dossier_statistik_an()","c559c6cddfad20ca1e8fbf359910a9f5"],
  ["f","v2_erinnerungen_zurueckgezogen(date,date)","1add96555bca7bb62e896443f2728210 auth"],
  ["f","v2_ja_veraltet_an()","6b873f3d0a56caeb9665179c6190fa75"],
  ["f","v2_pilot_passage_an()","93a5472dd8aa3e910e81a8c7cb049078 auth"],
  ["f","v2_pilot_passage_darf(text)","8acd6a9506caff6d44dbfdbf75305a97 auth"],
  ["f","v2_pilot_passage_profil(text)","300cd81564d528ccdbee452bf1286783 auth"],
  ["f","v2_pilot_passage_sieht()","eb57d52c8e46b3717390c8ada512205b auth"],
  ["f","v2_pilot_passage_stempel()","3fdda0fbecc0f1018d36232ecafe4949"],
  ["f","v2_praeferenz_loeschen(bigint)","e0cf951fd02ba59764508abcacc75543 auth"],
  ["f","v2_praeferenz_setzen(text,text,text,text)","9f2fa1ecdc57d59dbc40a4a32cb3d81e auth"],
  ["f","v2_praeferenzen_an()","b7cf04d0990b6bdea08d9499a373ebfe auth"],
  ["f","v2_praeferenzen_lesen()","796bd10891eefed8a9430ce0bee9bd51 auth"],
  ["f","v2_sicht_audit_lesen(integer)","91b61f2d5f623644eb8b0d6866590c71 auth"],
  ["f","v2_sicht_audit_purgen(boolean,integer)","ecc5471603575108e0b8f0c575e8872c"],
  ["f","v2_sicht_audit_schreiben(jsonb)","f292ada7f0fc979b25d189030f01ad05 auth"],
  ["f","v2_unterkunft_storno_rest_an()","882ce895cd6bd2b879d97a7396c3cb4a auth"],
  ["f","v2_unterkunft_storno_rest_lesen()","d53965d8702161b043799c084b0e217f auth"],
  ["f","v2_unterkunft_storno_rest_setzen(text,integer)","3c138f2453ff0f1e3de6829063fc60b2 auth"],
  ["f","zwilling_auftrag_ja(uuid)","3808ff47dd60eac9e4b0140862971af0 auth"],
  ["f","zwilling_auftrag_ja_entwerten(uuid,jsonb)","2a8f1dfca39c491ce9eb59470993e8b6 auth"],
  ["f","zwilling_auftrag_ja_version(uuid,jsonb)","b59fa4e0b77eae8a9c206e4d4370dbb0 auth"],
  ["f","zwilling_auftrag_unklar_klaeren(uuid,text)","0f33d5153bfe03d61d9f78a430efb406 auth"],
  ["f","zwilling_auftrag_unklar_lesen()","311557e8c0f230a567e3a1be303f43e4 auth"],
  ["f","zwilling_entscheidung_bezuege_lesen(text[])","64252bfa70470b48ae8dbd959e260820 auth"],
  ["f","zwilling_entscheidung_bezug_setzen(text,text,numeric,text,uuid,uuid)","04f611e4d3ce206661a67b611765f184 auth"],
  ["f","zwilling_entscheidung_operationen_lesen(text[])","649ce8013262e06c96bf48e3f938be37 auth"],
  ["f","zwilling_entscheidung_operationen_melden(text,text,jsonb)","6ed1d52e12e3d2c96860174ef15a701c auth"],
  ["f","zwilling_entscheidung_phase_notieren(text,text,text)","91d9d6305d0489d5c4328d950ff0188e auth"],
  ["f","zwilling_entscheidung_phasen_lesen(text[])","b1a1bdb189e53c1adbdde4dfba7edc9f auth"],
  ["f","zwilling_ja_garde(zwilling_auftraege,text)","bbc87b0d84f42577b3d54504b0ac4708"],
  ["f","zwilling_ja_zeile(zwilling_auftraege)","c11e16d1c763f2a659d4df0be60aaedc"],
  ["f","zwilling_rueck_darf(zwilling_auftraege)","ec674c3274fab07a43dcb306a07fccb5"],
  ["p","public.v2_pilot_passage_validierung/v2_pilot_passage_lesen","13d011c7af45748fb1a56f2b2fe8ae8a"],
  ["p","public.v2_pilot_passage_validierung/v2_pilot_passage_setzen","2c8e53508286e0baf6e132b4fd2ba3d2"],
  ["t","v2_pilot_passage_validierung/v2_pilot_passage_stempel","cefc7b0edd2e321bc1bcd84ce06559b3 O"],
];
const LOTS = [
  ["20261220700100_v2_dossier_phasen_1220", "zwilling_entscheidung_phasen"], ["20261220700200_v2_dossier_mehrere_auftraege_1220", "zwilling_entscheidung_operationen"],
  ["20261220700300_v2_dossier_statistik_1220", "zwilling_entscheidung_bezuege"], ["20261220700400_v2_sicht_audit_1220", "v2_sicht_audit"], ["20261220700500_v2_praeferenzen_1220", "v2_praeferenzen"], ["20261220700600_v2_ja_veraltet_1220", null]];
const MEHR = ["20261223030100_v2_erinnerungen_wie_produktion_1224", "20261223631100_netz_cockpit_teil_wie_produktion_1224"];
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8")), hin = (n) => W.exec(lies(`supabase/migrations/${n}.sql`)), her = (n) => W.exec(lies(`supabase/rollback/${n}_inverse.sql`));
let W;
const q = async (s, p) => (await W.query(s, p)).rows;
// la même requête que prets/SRV2-SCHNELL-empreintes.sql, celle qui a été lue en production
const IST = `select 'f' as art, p.oid::regprocedure::text as nom, md5(replace(pg_get_functiondef(p.oid), E'\\r', '')) || case when has_function_privilege('anon', p.oid, 'execute') then ' anon' else '' end
    || case when has_function_privilege('authenticated', p.oid, 'execute') then ' auth' else '' end as e from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
  union all select 'p', schemaname || '.' || tablename || '/' || policyname, md5(concat_ws(' | ', cmd, roles::text, permissive, qual, with_check)) from pg_policies
  union all select 't', t.tgrelid::regclass::text || '/' || t.tgname, md5(pg_get_triggerdef(t.oid)) || ' ' || t.tgenabled::text from pg_trigger t where not t.tgisinternal`;
const ist = async () => new Map((await q(IST)).map((x) => [`${x.art} ${x.nom}`, x.e]));
beforeAll(async () => {
  W = await weltAufbauen();
  // clé allumée en production : elle réécrit elle-même une ligne de netz_cockpit_teil
  await W.exec("insert into public.app_config (key, value) values ('read_from', '{\"concept:jumeau_ablaeufe_1216\":\"an\"}'::jsonb) on conflict (key) do update set value = app_config.value || excluded.value; select public.jumeau_nr_filter_setzen(true)");
  await her("20261224001700_ja_recht_zuerst_1224");   // posée le 24.12. à 18:44, après la lecture des empreintes (zwilling_auftrag_ja : le droit d'abord)
  await her("20261224001900_dossier_phase_erste_note_1224");   // posée le 24.12. à 08:30, après la lecture des empreintes
  await her("20261224006400_kv_politik_einmal_1224");   // posée après la lecture des empreintes (AUDIT-SERVEUR V6)
  await her("20261224015800_plaene_behalten_zwei_1224");   // de même (AUDIT-SERVEUR, Z1)
  await her("20261224011900_planspiel_teile_schnell_1224");   // de même (v2_erinnerungen_zurueckgezogen : la période d'abord)
}, 900000);
afterAll(async () => { await W?.close?.(); });

it("chaque fonction, garde et déclencheur : l'empreinte de la production", async () => {
  const m = await ist(), anders = SOLL.filter(([a, n, e]) => m.get(`${a} ${n}`) !== e).map(([a, n, e]) => [a, n, e, m.get(`${a} ${n}`) ?? "fehlt"]);
  expect(anders).toEqual([]); expect(SOLL.length).toBe(41);
});

it("tables neuves : fermées au client, classe dite ; reposés là où tout existe, les fichiers ne changent rien", async () => {
  for (const [, t] of LOTS) if (t) {
    const [r] = await q("select c.relrowsecurity rls, has_table_privilege('authenticated', c.oid, 'select, insert, update, delete') auth, has_table_privilege('anon', c.oid, 'select, insert, update, delete') anon, (select count(*)::int from public.tabellen_klassen k where k.tabelle = $1) k from pg_class c where c.oid = ('public.' || $1)::regclass", [t]);
    expect(r, t).toEqual({ rls: true, auth: false, anon: false, k: 1 });
  }
  const vor = [...await ist()]; for (const n of [...LOTS.map((x) => x[0]), ...MEHR]) await hin(n); expect([...await ist()]).toEqual(vor);
});

it("douze index en double absents, comme en production ; chacun est couvert ; retour et repose", async () => {
  // [l'index absent en production, celui qui commence par les mêmes colonnes]
  const INDEXE = [["zuweisungen_schicht_idx","zuweisungen_schicht_id_mitarbeiter_id_key"],["konversationen_baustelle_idx","konversationen_tag_idx"],["plan_bloecke_woche_idx","plan_bloecke_woche_id_block_index_key"],["schichten_woche_idx","schichten_woche_block_tag_idx"],["schicht_zeilen_schicht_idx","schicht_zeilen_schicht_id_zeilen_index_key"],["schicht_bestaetigungen_woche_idx","schicht_bestaetigungen_woche_tag_namens_schluessel_schicht__key"],["bestaetigung_erinnerungen_woche_idx","bestaetigung_erinnerungen_woche_tag_namens_schluessel_erinn_key"],["sakra_kanal_lesungen_nachricht_idx","sakra_kanal_lesungen_nachricht_id_leser_key_key"],["lohn_stundensaetze_ma_idx","lohn_stundensaetze_eindeutig"],["wochenplan_versand_woche_idx","wochenplan_versand_einmal"],["nachtraege_projekt_idx","nachtrag_nr_je_projekt"],["baustellen_hinweise_woche_idx","baustellen_hinweise_woche_tag_block_key"]], N = "20261224001300_index_und_uhr_wie_produktion_1224";
  const da = async () => (await q("select relname::text n from pg_class where relnamespace = 'public'::regnamespace and relkind = 'i'")).map((x) => x.n);
  const erst = await da(); for (const [weg, bleibt] of INDEXE) { expect(erst).not.toContain(weg); expect(erst).toContain(bleibt); }
  await her(N); const mit = await da(); for (const [weg] of INDEXE) expect(mit).toContain(weg);
  const def = async (n) => (await q("select indexdef d from pg_indexes where indexname = $1", [n]))[0].d.replace(/^.*?\((.*?)\).*$/, "$1");
  for (const [weg, bleibt] of INDEXE) expect((await def(bleibt)).startsWith(await def(weg)), weg).toBe(true);
  await hin(N); expect((await da()).sort()).toEqual([...erst].sort()); await hin(N);
});

it("retour puis repose : le même état ; une saisie arrête le retour", async () => {
  const vor = [...await ist()];
  for (const [n] of LOTS) { await her(n); expect([...await ist()].length, n).toBeLessThan(vor.length); await hin(n); expect(new Map(await ist()), n).toEqual(new Map(vor)); }
  await W.exec("begin"); await W.exec("insert into public.v2_praeferenzen (art, ressource_id) values ('fahrzeug', 'erfunden-1')"); await expect(her("20261220700500_v2_praeferenzen_1220")).rejects.toThrow(/hält an/); await W.exec("rollback");
  for (const n of [...MEHR].reverse()) { await her(n); expect([...await ist()], n).not.toEqual(vor); await hin(n); }
}, 300000);
