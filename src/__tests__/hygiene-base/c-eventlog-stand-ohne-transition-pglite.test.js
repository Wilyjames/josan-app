// ============================================================
//  HYGIÈNE BASE · C — 20261106150330 : le compteur du journal sans table de
//  transition. DEUX mondes PGlite, la même chaîne, l'un SANS 150330 (l'ancien
//  comportement), l'autre AVEC 150330 jouée DEUX fois. Le même scénario dans les
//  deux ; à chaque pas, state:eventlog_stand doit porter le même `anzahl`, le
//  même marqueur `server` et la même version :
//   ① une tranche du jour, puis des tranches de jours ; une autre clé ne bouge rien ;
//   ② 2 000 tranches en UNE instruction : UN recomptage (version + 1) ;
//   ③ suppression d'une tranche, recomptée ;
//   ④ le chemin incrémental (josan.eventlog_stand_inkrementell = txid) : aucun
//     recomptage, et rien ne traîne jusqu'à l'instruction suivante ;
//   ⑤ structure : aucune table de transition sur app_state, 109 déclencheurs (nommés en ⑤) ;
//     écrire une autre clé ne pose aucune marque ; la marque d'une tranche est
//     consommée dans la même instruction.
//   c8 un UPDATE qui renomme une clé en tranche est compté ; c9 un recomptage en panne
//     retire le marqueur server, comme avant.
//  Seule différence voulue, mesurée en ⑥ : un upsert qui insère ET met à jour des
//  tranches dans la même instruction recomptait deux fois (une par événement) ;
//  il recompte une fois. Même `anzahl`.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const C = "20261106150330_hygiene_c_eventlog_stand_ohne_transition.sql";
let alt, neu;
async function welt(mitC) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste).toContain(C);
  for (const f of liste) if (mitC || f !== C) await spielen(db, f);
  if (mitC) await spielen(db, C);   // ZWEITES Mal
  return db;
}
const tranche = (n, p) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ id: `${p}${i}`, ts: "2026-11-06T10:00:00.000Z", aktion: "t" })));
const stand = async (db) => {
  const r = (await db.query("select value, version from public.app_state where key = 'state:eventlog_stand'")).rows;
  if (!r.length) return null;
  const v = JSON.parse(r[0].value);
  return { anzahl: v.anzahl, server: v.server === true, version: Number(r[0].version) };
};
async function beide(sql, params) {
  for (const db of [alt, neu]) await db.query(sql, params);
  const a = await stand(alt); const b = await stand(neu);
  expect(b).toEqual(a);
  return b;
}
const setze = "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1";

beforeAll(async () => { alt = await welt(false); neu = await welt(true); }, 900000);
afterAll(async () => { for (const db of [alt, neu]) if (db) await db.close(); });

describe("C · même compteur, sans table de transition", () => {
  it("① tranches et autres clés", async () => {
    const s0 = await stand(neu);
    expect(await stand(alt)).toEqual(s0);
    const s1 = await beide(setze, ["state:eventlog", tranche(3, "a")]);
    expect(s1.anzahl).toBe((s0 ? s0.anzahl : 0) + 3);
    expect(s1.server).toBe(true);
    const s2 = await beide(setze, ["state:eventlog_tag_2026-11-05", tranche(4, "b")]);
    expect(s2.anzahl).toBe(s1.anzahl + 4);
    const s3 = await beide(setze, ["state:anderes", '{"x":1}']);
    expect(s3).toEqual(s2);
    const s4 = await beide(setze, ["state:eventlog_stand_nicht_tranche", "[1,2]"]);
    expect(s4).toEqual(s2);
  });

  it("② 2 000 tranches en une instruction : un seul recomptage", async () => {
    const vorher = await stand(neu);
    const s = await beide(`insert into public.app_state (key, value, version)
      select 'state:eventlog_tag_2025-' || lpad(g::text, 5, '0'), '[{"id":"m' || g || '","ts":"2025-01-01T00:00:00Z"}]', 1
      from generate_series(1, 2000) g`);
    expect(s.anzahl).toBe(vorher.anzahl + 2000);
    expect(s.version).toBe(vorher.version + 1);
  }, 120000);

  it("③ suppression recomptée", async () => {
    const vorher = await stand(neu);
    const s = await beide("delete from public.app_state where key = 'state:eventlog_tag_2026-11-05'");
    expect(s.anzahl).toBe(vorher.anzahl - 4);
    const s2 = await beide("delete from public.app_state where key = 'state:anderes'");
    expect(s2).toEqual(s);
  });

  it("④ chemin incrémental : pas de recomptage, rien ne traîne", async () => {
    const vorher = await stand(neu);
    for (const db of [alt, neu]) {
      await db.exec("begin");
      await db.query("select set_config('josan.eventlog_stand_inkrementell', txid_current()::text, true)");
      await db.query(setze, ["state:eventlog", tranche(5, "i")]);
      await db.query("select set_config('josan.eventlog_stand_inkrementell', '', true)");
      await db.query(setze, ["state:anderes2", '{"y":2}']);
      await db.exec("commit");
    }
    const a = await stand(alt); const b = await stand(neu);
    expect(b).toEqual(a);
    expect(b).toEqual(vorher);   // le rattrapage incrémental, non simulé ici, aurait tenu le compteur
  });

  it("⑤ structure : 0 table de transition, 109 déclencheurs ; une autre clé ne pose aucune marque", async () => {
    const t = (await neu.query(`select count(*)::int n, count(*) filter (where tgnewtable is not null or tgoldtable is not null)::int tr,
      count(*) filter (where tgtype & 1 = 0)::int instr from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal`)).rows[0];
    // B · 09.11.2026 (audit-decisions, décisions de Proprietaire) : 69 → 71, deux gardes nommées et vérifiées par leur nom :
    // trg_05_journal_nur_anhaengen (G41, 20261109110100) et trg_18b_app_state_nachtrag_archiv (G25, 20261109110200).
    // A · 08.11.2026 (suite complète, train-ecrans-1) : 66 → 69, trois gardes déjà dans l'arbre, nommées et vérifiées par leur nom :
    // trg_15v_app_state_antraege_ma (20261108250600), trg_15t_kraftstoff_werkstatt_termin (20261108250700) — repris de B.sondes 88ee —
    // et trg_95k_kraftstoff_anfrage_nummer (20261108250900_kraftstoff_anfrage_nummer).
    // Train 26 · 07.11.2026 : 64 → 66, deux déclencheurs de gf-projekte (dfb1b45ba, ACCEPTÉ C.aud-gf 4w4h ; sorti du train 25, repris en train 26) : trg_18_gf03_koordination_zuweisen (20261108209800) et trg_18_pj02_nachtrag_schreiben (20261108209810).
    // Train 25 · 07.11.2026 : 62 → 64, deux déclencheurs du lot lohn-droits (cf8270e47, ACCEPTÉ) : trg_17_lohndroits_kraftstoff_konto (20261107152700) et trg_17_lohndroits_lohnabzug_monat (20261107152900).
    // Train 24 · 07.11.2026 : 53 → 62. Trois viennent de la prod (dispoteam 20261106150400, garde dispomsgs, ligne sans transition) :
    // trg_00_dispomsgs_garde, trg_00_dispomsgs_garde_neu, trg_00_dispomsgs_garde_weg ; et six déclencheurs posés par des lots acceptés, chacun nommé :
    // trg_13_notifv2_ohne_stueck (droits-fuites 20261106120500), trg_16_d4_datei_autor et
    // trg_16_d4_datei_fremd (doku-d123 20261107115100), trg_14n_notation_ma_vorschlag (notation-brett
    // 20261107132500), trg_15y_conf_v1 (ps01 20261107180000), trg_15w_app_state_ln_ma_inhalt (ln-l123 20261107192500).
    // Train 37 · G20 · 418630 (13.11.2026, M1.ba-20, merge de a/train36-1112 dans m1/ba-15-g20-1112 ; ACTE DE REGISTRE À VALIDER par A.chef-train) : 94 → 95 = UNION,
    // aucun côté pris — trg_14_nk_zweite_meldung (20261113432270, BEFORE UPDATE ligne, WHEN claims non vides et rôle ≠ service_role, sans table de transition ;
    // n'agit que sur state:nichtkonformitaeten ; interrupteur nk:zweite_meldung AUS ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen() en fin de migration).
    expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_14_nk_zweite_meldung'`)).rows[0].n).toBe(1);
    // Train 36 · 13.11.2026 (acte de registre UNIQUE, M2.chef-36, après kette.sh) : 94 → 95. Un déclencheur de la FILE-36, nommé et vérifié par son nom :
    // trg_19z_zb_abrechnung_nur_lohn (20261112431400 lohn-05, BEFORE ligne sur state:zeitbefunde, sans table de transition ; interrupteur lohn:abrechnung_nur_lohn AUS = rien ne change). Toujours 0 table de transition.
    // Train 37 · ACTE DE REGISTRE UNIQUE sur la tête gelée (M2.chef-37, OUI M1 13.11 07:33Z) : 94 → 97, trois déclencheurs neufs nommés avec leur migration :
    // trg_14_nk_zweite_meldung (20261113432270 G20), trg_19z_zb_abrechnung_nur_lohn (20261112431400 lohn-05), trg_00_pruefer_schreibsperre (20261112431120 T38/R16). Aucune assertion retirée.
    // Train 35 · 12.11.2026 (acte de registre UNIQUE, A.chef-train, après kette.sh) : 85 → 94. Les 85 comptaient déjà, depuis itfails-c2 (82 → 85),
    // trg_18c_pd05_projekt_loeschen (418620) et trg_98_version_halten, trg_98_doku_linie_einmal (418580). Neuf déclencheurs de la FILE-35 (VC39 + 431340), chacun nommé :
    // trg_41b_ln_signatur_konto (20261112402150), trg_15z_conf2_ad5_stellvertretend (418430), trg_15c_chat_nach_abschluss (418440),
    // trg_17_sakrakanal_zurueck_nur_autor (418500), trg_17_fuhrpark_protokoll_datum (418510), trg_15f_app_state_foto_eigen (418540),
    // trg_14_plan_week_monat_zu et trg_14_plan_week_monat_zu_weg (431130), trg_15u_kraftstoff_motiv_pflicht (431330). Toujours 0 table de transition.
    // Train 38 · b1 ⑥ : 97 → 99 (UNION avec le 37 ; acte de registre, OUI M4 …ohwa, chef-38 …s3w3) : trg_98_ma_zellen et trg_98_ma_zellen_weg (20261113432580, interrupteur read_from["ma_wochen_index"] AUS = rien ne change), nommés et vérifiés par leur nom ci-dessous. Toujours 0 table de transition. Train 38 · GEL (acte de registre UNIQUE sur la tête gelée, M1.ba-24 chef-38) : 99 → 101 : trg_15f_app_state_fuhrpark_schaden (T02, 20261113432330) et trg_97_app_state_datei_waise_demarque (A2', 20261113432750, déjà vérifié par son nom plus bas), nommés et vérifiés par leur nom. Toujours 0 table de transition. — Train 38 · regel 14.11.2026 (acte de registre, OUI M4 …a2e6, M2.chef-serveur-2) : 101 → 102, trg_15u_kraftstoff_schicht_neu (20261113432670, hotfix tank posé en prod le 13.11 22:32Z, venu par le merge de la prod 4220f6b695), nommé et vérifié ci-dessous ; prod : 97 → 98 au même titre, rouge ANCIEN déclaré jusqu'à la pose du 38. Train 39 · D4 rueckzahlung-garde (acte de registre À VALIDER par M4, M2.s-wagons37b 14.11, travail B) : 102 → 103 — trg_12_fuelreq_rueckzahlung_genehmigt (20261113432930, merge ec626b1503 de m2/a2-droits-d4-39-1113 @c7f7bbaece, interrupteur read_from["kraftstoff:rueckzahlung_nur_genehmigt"] AUS = le déclencheur rend NEW), nommé et vérifié par son nom ; toujours 0 table de transition. Aucune assertion retirée. Train 40 · 432990 (14.11.2026, acte de registre, ordre M4 13:59Z, ASM-40) : 103 → 104 — trg_19b_app_state_buero_ueberlappung (20261113432990_e7_w1d1_buero_ueberlappung_server, interrupteur read_from["lohn:buero_ueberlappung_server"] AUS), nommé et vérifié par son nom ; toujours 0 table de transition. Aucune assertion retirée.
    // Train 39 · E7 (M1.a3-sql, 13.11, ACTE DE REGISTRE À VALIDER par le chef) : 102 → 104 (UNION avec le 38 posé, merge 39 @bfb0ff2e17), deux déclencheurs nommés et vérifiés par leur nom : trg_19_app_state_notation_korrektur (20261113432980) et trg_19b_app_state_buero_ueberlappung (20261113432990), BEFORE ligne, sans table de transition, interrupteurs AUS = rien ne change ; jumeaux probe_* réalignés par dokumente_probe_wachen_angleichen() dans chaque migration. — Train 41 (ASM-41-42, UNION avec le 40 : D4 trg_12 ET E7 trg_19/trg_19b, aucun côté pris ; 102 → 106 mesuré : trg_12_fuelreq_rueckzahlung_genehmigt (432930), trg_19_app_state_notation_korrektur (432980), trg_19b_app_state_buero_ueberlappung (432990, venu au 40), trg_17_urlaubkuerzung_garde (B5 433310, ex-433060), chacun vérifié par son nom ; toujours 0 table de transition ; ACTE DE REGISTRE À VALIDER par M4). Aucune assertion retirée.
    // Train 41 (ASM-41-42, acte de registre VALIDÉ par M4 14:00Z sous condition de liste nommée) : 104 → 106 — trg_19_app_state_notation_korrektur (20261113432980_e7_k27_6b_note_korrigieren_server, E7, interrupteur read_from["notation:note_korrigieren_server"] AUS) et trg_17_urlaubkuerzung_garde (20261113433310_b5_urlaubkuerzung_entscheidung, B5 ex-433060, interrupteur read_from["lohn:urlaub_kuerzung_entscheidung"] AUS), nommés et vérifiés par leur nom ; liste nommée des 106 au RENDU à CTRL ; toujours 0 table de transition. Aucune assertion retirée.
    // Train 42 (ASM-41-42, acte de registre au feu SQL 42 de M4 16:58Z) : 106 → 109 — trg_17_lohneinstellungen_garde et trg_17_lohneinstellungen_garde_neu (20261113433315_p49_lohneinstellungen, P49 v4, garde de state:lohneinstellungen) et trg_99y_kv_blob_aus (20261113433660_e3_zeile_c_blob_aus, E3, marque kv_blob_aus vide = inerte), nommés et vérifiés par leur nom ; trg_15_a21_teamchat_garde (433740) est sur team_gruppen_nachrichten, hors de ce compte ; toujours 0 table de transition. Aucune assertion retirée.
    /* Train 33 · 420900 (12.11.2026, acte de registre, A.chef-train …lddz) : 76 → 77 — trg_17_lohn_freigabe_monat_garde (20261111420900 s-lohn-freigabe, OUI d'A, interrupteur AUS ; BEFORE ligne, WHEN key state:lohnfreigabe/demo:, sans table de transition ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen() en fin de migration) */ /* v8f4 · 21.11.2026 (acte de registre, attribution CTRL kwjt, étage n°143) : 114 → 115 — trg_18_fuelreq_chats_garde (20261121120000_n143_fuelreq_chats_garde, interrupteur read_from["eigen_eintrag.chats_autor"] AUS ; sans table de transition ; migration non posée en prod), vérifié par son nom : */ /* 29.11.2026 (M9, relevé des rouges préexistants du train38, M3 t38p) : 115 → 122 — sept déclencheurs de lots posés, chacun BEFORE ligne, sans table de transition, vérifiés par leur nom ci-dessous : trg_13_fuelreq_beleg_stellvertretend, trg_13_datei_beleg_stellvertretend, trg_13_datei_beleg_stellvertretend_del (20261127140000_kraftstoff_beleg_stellvertretend) ; trg_13_fuelreq_beleg_ablehnung, trg_13_datei_beleg_ablehnung, trg_13_datei_beleg_ablehnung_del (20261128180000_kraftstoff_beleg_ablehnen) ; trg_97_ln_ma_eingang_glocke (20261128210000_ln_ma_eingang_glocke). */ /* audit L6 (30.11.2026) : 122 → 123 — trg_17_fuhrpark_protokoll_pflicht (20261130160000_fuhrpark_protokoll_pflicht_server : PV neuf sans Unterschrift refusé ; permis expiré sous fuhrpark:fs_sperre_server_1130 AUS ; BEFORE ligne, WHEN key state:fuhrpark/demo:, sans table de transition ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen()) */ /* NUIT 30.11 · L3 (C19-PRJG, relecture M3) : 123 → 124 (UNION train52 avec audit L6 trg_17_fuhrpark_protokoll_pflicht) — trg_18p_projektierung_vier_augen (20261130120000_projektierung_vier_augen_server, corps remplacé par 20261130122000 sans déclencheur neuf ; BEFORE INSERT OR UPDATE ligne, WHEN key projektierung:dossier:* / demo:, sans table de transition ; interrupteur read_from["projektierung:vier_augen_server_1130"] AUS = rend NEW), vérifié par son nom : */ /* 04.12 · M13 (acte de registre, demandé par M3) : 124 → 125 — trg_13_fuelreq_beleg_teile (20261201005000_kraftstoff_mehrere_belege, garde des Teile d'un Tankbeleg ; BEFORE INSERT OR UPDATE ligne, WHEN key in (state:fuelreq, demo:state:fuelreq), sans table de transition ; jumeau probe_* suivi dans la migration), posé en base sans inscription ici. trg_96_kraftstoff_lexoffice (005100/005130) vit sur kraftstoff_kv_eintraege, hors de ce compte. Les +1 de M9 et M11 s'inscrivent dans leurs branches. Aucune assertion retirée. */ /* OF-1 Offenbach (03.12.2026, M9, acte de registre autorisé par M3) : 125 → 127 (train M3 04.12 : base 125 avec le +1 de M13) ; OF-1 ajoute trg_18d_ln_projekt_buero_felder (20261203000700) et trg_18e_ln_buchstabe (20261203004300), BEFORE ligne, WHEN key state:projekte / demo:, sans table de transition, vérifiés par leur nom : */ /* M11 · NACHTRAG-MODELL-1203 (03.12.2026, demande M3) : +1 — trg_18f_nachtrag_motiv_server (20261203004200_nachtrag_motiv_server, BEFORE INSERT OR UPDATE ligne, WHEN key state:nachtraege / demo:, sans table de transition ; interrupteur read_from["projekte:nachtrag_motiv_server_1203"] AUS = rend NEW ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen()), vérifié par son nom. Seul le +1 de M11 est compté ici (les 2 de M9 et le +1 de M13 sont à leurs postes). */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_18f_nachtrag_motiv_server' and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_18f_nachtrag_motiv_server"]); /* M3 · NACHTRAG TERRAIN (08.12.2026, acte de registre) : 128 → 129 — trg_18n_nachtrag_terrain (20261208011700_nachtrag_terrain_nachweis, BEFORE INSERT OR UPDATE ligne, WHEN key state:nachtraege / state:mehrleistungen / demo:, sans table de transition ; clé read_from['projekte:nachtrag_terrain_1208'] absente = AUS ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen()), vérifié par son nom. Aucune assertion retirée. */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_18n_nachtrag_terrain' and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_18n_nachtrag_terrain"]); /* train M3 04.12 : 125 (base, +1 M13) + 2 (M9) + 1 (M11) = 128 ; + 1 (M3 nachtrag terrain 08.12) = 129 ; + 1 (Z1 F5b 13.12 : trg_19v_app_state_zwilling_vorhersage, 20261213710000, BEFORE UPDATE OR DELETE ligne, WHEN old.key state:zwilling-vorhersage / demo:, sans table de transition ; jumeau probe_* réaligné) = 130 ; + 1 (Z1 N3 13.12 lignes 19/94 : trg_99n3_abwesenheit_ausfall, 20261213731400, UNION avec F5b) = 131 */ /* ULTRA · 14.12.2026 (zwilling:uploads_verbunden_1214, acte de registre) : 131 → 132 — trg_98_zwilling_uploads (20261214200000_zwilling_uploads_verbunden, AFTER INSERT OR UPDATE OF value ligne, WHEN key in state:fuhrpark / state:qualis / state:verwaltung, sans table de transition ; clé absente = AUS, la fonction rend sans rien écrire ; ne bloque jamais une écriture), vérifié par son nom. Aucune assertion retirée. */ /* V2-TERRAIN L3 · 18.12.2026 (concept:v2_erinnerung_sofort_1218, acte de registre) : 132 → 133 — v2_erinnerung_sofort (20261218520000_v2_erinnerung_sofort_l3, AFTER INSERT OR UPDATE OF value ligne, WHEN key state:conf2, sans table de transition, clé AUS = rien lu, ne bloque jamais une écriture), vérifié par son nom. Aucune assertion retirée. */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'v2_erinnerung_sofort' and tgtype & 1 = 1 and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["v2_erinnerung_sofort"]); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_42_exklusiv_a4' and tgtype & 1 = 1 and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_42_exklusiv_a4"]); expect(t).toEqual({ n: 137, tr: 0, instr: 1 });   /* A4 V2-TERRAIN 19.12 · 20261219510000 : 133 → 134 — trg_42_exklusiv_a4 (BEFORE ligne, sans table de transition, clé fix:exklusiv_ressource_1219 AUS ; jumeau probe_* réaligné) */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_98_zwilling_uploads' and tgtype & 1 = 1 and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_98_zwilling_uploads"]); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_19v_app_state_zwilling_vorhersage' and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_19v_app_state_zwilling_vorhersage"]); expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_99n3_abwesenheit_ausfall' and tgtype & 1 = 1 and tgnewtable is null`)).rows[0].n).toBe(1);   /* Z1 N3 · 13.12.2026 (lignes 19/94, acte de registre) : 129 → 130 (sur la fusion : 130 → 131, UNION avec F5b 710000) — trg_99n3_abwesenheit_ausfall (20261213731400_n3_krank_ausfall, AFTER INSERT OR UPDATE OF value ligne, WHEN key state:antraege, sans table de transition ; clé read_from['n3:q2_reste_1213'] absente = AUS, la fonction rend sans rien lire), vérifié par son nom */ expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_13_fuelreq_beleg_teile'`)).rows[0].n).toBe(1); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgnewtable is null and tgoldtable is null and tgname in ('trg_18d_ln_projekt_buero_felder', 'trg_18e_ln_buchstabe') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_18d_ln_projekt_buero_felder", "trg_18e_ln_buchstabe"]); expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_17_fuhrpark_protokoll_pflicht'`)).rows[0].n).toBe(1); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_18p_projektierung_vier_augen' and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_18p_projektierung_vier_augen"]); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgnewtable is null and tgoldtable is null and tgtype & 1 = 1 and tgname = any($1) order by tgname`, [["trg_13_datei_beleg_ablehnung", "trg_13_datei_beleg_ablehnung_del", "trg_13_datei_beleg_stellvertretend", "trg_13_datei_beleg_stellvertretend_del", "trg_13_fuelreq_beleg_ablehnung", "trg_13_fuelreq_beleg_stellvertretend", "trg_97_ln_ma_eingang_glocke"]])).rows.map((r) => r.tgname)).toEqual(["trg_13_datei_beleg_ablehnung", "trg_13_datei_beleg_ablehnung_del", "trg_13_datei_beleg_stellvertretend", "trg_13_datei_beleg_stellvertretend_del", "trg_13_fuelreq_beleg_ablehnung", "trg_13_fuelreq_beleg_stellvertretend", "trg_97_ln_ma_eingang_glocke"]); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_18_fuelreq_chats_garde' and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_18_fuelreq_chats_garde"]); /* LOHN · 18.11.2026 (ticket M3 (a), mois clos des absences, M6 ; à juger par CTRL) : 110 → 111 — trg_19z_lohn_monat_antraege (20261118160000_lohn_monat_zu_antraege, BEFORE ligne, WHEN key state:antraege / demo:, sans table de transition, interrupteur lohn:monat_zu_antraege_1118 AUS = rien ne change ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen() en fin de migration), nommé et vérifié par son nom ici. Aucune assertion retirée. */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_19z_lohn_monat_antraege'`)).rows.map((r) => r.tgname)).toEqual(["trg_19z_lohn_monat_antraege"]); /* T45.2 · 18.11.2026 (M6.diag, ACTE DE REGISTRE À VALIDER par CTRL) : 110 → 111 — trg_12_fuelreq_tag_absage (20261119100900, interrupteur read_from["kraftstoff:tag_absage_grund_1119"] AUS = rend NEW ; BEFORE ligne, WHEN key state:fuelreq/demo:, sans table de transition ; jumeau probe_* réaligné en fin de migration), vérifié par son nom : */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_12_fuelreq_tag_absage' and tgnewtable is null and tgoldtable is null`)).rows.map((r) => r.tgname)).toEqual(["trg_12_fuelreq_tag_absage"]); /* LOHN · 18.11.2026 (HOTFIX M6, constat M3.paie dfga ; à juger par CTRL) : 110 → 111 — trg_15zb_lohn_zb_fremd (20261118150400_lohn_zb_fremd_schreiben, BEFORE ligne, WHEN key state:zeitbefunde / demo:, sans table de transition, interrupteur lohn:zb_fremd_schreiben_1118 AUS = rien ne change ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen() en fin de migration), nommé et vérifié par son nom ici. Aucune assertion retirée. */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_15zb_lohn_zb_fremd'`)).rows.map((r) => r.tgname)).toEqual(["trg_15zb_lohn_zb_fremd"]); /* LOHN · 18.11.2026 (garde de mois clos, M6 ; bancs à juger par CTRL) : 110 → 111 — trg_17_lohn_monat_conf2_ds (20261118140000_lohn_monat_zu_conf2_durchfuehrung, BEFORE ligne sur state:conf2 / state:durchfuehrung, sans table de transition ; interrupteur read_from["lohn:monat_zu_conf2_durchfuehrung_1118"] AUS = rien ne change ; jumeau probe_* réaligné par 20261118140600), nommé et vérifié par son nom ici. Le second déclencheur du lot (trg_17_lohn_monat_zuweisung) est sur public.zuweisungen, pas compté ici. Aucune assertion retirée. */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_17_lohn_monat_conf2_ds'`)).rows.map((r) => r.tgname)).toEqual(["trg_17_lohn_monat_conf2_ds"]); /* e19b · (le compte 110 ci-dessous est celui d'avant le lot LOHN 18.11) — e19b · 17.11.2026 (DIAG, ACTE DE REGISTRE À VALIDER par le chef de train) : 109 → 110 — trg_17_app_state_e19_01_schreiben (20261117110000_c15_e19_01_chat_abteilung_schreiben, porte C15 e19_01 AUS = rien ne change ; BEFORE ligne, WHEN key chat:konv:a_* / demo:, sans table de transition ; jumeau probe_* réaligné par dokumente_probe_wachen_angleichen() en fin de migration), nommé et vérifié par son nom ici. Aucune assertion retirée. */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_17_app_state_e19_01_schreiben'`)).rows.map((r) => r.tgname)).toEqual(["trg_17_app_state_e19_01_schreiben"]); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname in ('trg_17_lohneinstellungen_garde', 'trg_17_lohneinstellungen_garde_neu', 'trg_99y_kv_blob_aus') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_17_lohneinstellungen_garde", "trg_17_lohneinstellungen_garde_neu", "trg_99y_kv_blob_aus"]);   /* 433315 + 433660 (train 42) */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname in ('trg_19_app_state_notation_korrektur', 'trg_17_urlaubkuerzung_garde') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_17_urlaubkuerzung_garde", "trg_19_app_state_notation_korrektur"]);   /* 432980 + 433310 (train 41) */ expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_17_urlaubkuerzung_garde'`)).rows[0].n).toBe(1); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname in ('trg_19_app_state_notation_korrektur', 'trg_19b_app_state_buero_ueberlappung') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_19_app_state_notation_korrektur", "trg_19b_app_state_buero_ueberlappung"]);   /* assertions du 41 (E7 + B5) gardées mot pour mot */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_19b_app_state_buero_ueberlappung'`)).rows.map((r) => r.tgname)).toEqual(["trg_19b_app_state_buero_ueberlappung"]);   /* 432990 (train 40) */ expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_12_fuelreq_rueckzahlung_genehmigt'`)).rows[0].n).toBe(1); expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_15u_kraftstoff_schicht_neu'`)).rows[0].n).toBe(1); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname in ('trg_98_ma_zellen', 'trg_98_ma_zellen_weg') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_98_ma_zellen", "trg_98_ma_zellen_weg"]); expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_00_pruefer_schreibsperre'`)).rows[0].n).toBe(1); expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_19z_zb_abrechnung_nur_lohn'`)).rows[0].n).toBe(1); expect((await neu.query(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_000_app_state_key_unveraenderlich'`)).rows.map((r) => [r.tgname, /BEFORE UPDATE OF key ON public\.app_state FOR EACH ROW/.test(r.d)])).toEqual([["trg_000_app_state_key_unveraenderlich", true]]);   /* AUS-01 · 11.11.2026 (M2.chef-serveur-2) : 76 → 77, trg_000_app_state_key_unveraenderlich (20261111429000, BEFORE UPDATE OF key, ligne, sans table de transition — refuse 42501 le renommage de key par une session authenticated si read_from["app_state.key_unveraenderlich"] = "ein" ; AUS = rien ne change ; jumeau probe_* réaligné par la migration) ; prod 33 : 77 → 78 */  expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_17_lohn_freigabe_monat_garde'`)).rows[0].n).toBe(1); expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname in ('trg_99z_app_state_stempel', 'trg_99_app_state_datei_vorkommen') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_99_app_state_datei_vorkommen", "trg_99z_app_state_stempel"]);   /* s-chantier-3 · 11.11.2026 (M2.chef-serveur) : 75 → 76, trg_99_app_state_datei_vorkommen (20261111421970, AFTER INSERT OR UPDATE, ligne, WHEN key in les 6 blobs et demo:, sans table de transition — tient app_state_datei_segmente, ne bloque jamais une écriture ; AFTER : pas de jumeau probe_*) */   /* Train 32 · 11.11.2026 (M2.chef-serveur, mig32-pret) : 73 → 74 (reste du 32 : 421910/421920 retirées, collision avec lot L 111900), un déclencheur nommé et vérifié par son nom : trg_99z_app_state_stempel (s-realtime 20261111426000, BEFORE ligne, tient le tampon serveur ; interrupteur AUS = rien ne change ; jumeau probe_* réaligné par 20261111426200) et trg_99_app_state_datei_vorkommen (s-chantier 20261111421910, remplacé par 20261111421920 : AFTER INSERT OR UPDATE, ligne, WHEN key in les 4 blobs et demo:, sans table de transition — ne bloque jamais une écriture) */  expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_17_unterkunft_monat_garde'`)).rows.length).toBe(1);   /* Train 32 · 11.11.2026 (registre, décision du chef ; A.mig vert) : 72 → 73, trg_17_unterkunft_monat_garde (s-chantier 20261111421600, BEFORE ligne, WHEN key unterkunft_zahlungen/_entscheidungen, sans table de transition ; jumeau probe_* sur dokumente_wache_probe par dokumente_probe_wachen_angleichen) */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_16_dispoprofile_fremd_fest'`)).rows.length).toBe(1);   /* Lot L · 11.11.2026 (fusion du train 32a ; ACTE DE REGISTRE À VALIDER par le chef) : 73 → 74, trg_16_dispoprofile_fremd_fest (20261111111500, BEFORE ligne, WHEN key state:dispoprofiles, sans table de transition ; sonde probe_trg_16_* réalignée par la migration) */ /* Train 32b (A.t32, ordre du chef 15:27Z) : 74 → 75 = UNION — trg_99z (reste32) ET trg_16 (lot L), aucun côté pris */ expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_98_datei_kopf'`)).rows.length).toBe(1);   // Lot F · 11.11.2026 : 71 → 72, un déclencheur nommé et vérifié par son nom : trg_98_datei_kopf (20261111106100, AFTER, ligne, WHEN key like 'file:%', sans table de transition — tient la tête des pièces, ne bloque jamais une écriture) expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname in ('trg_98_doku_linie_einmal', 'trg_98_version_halten') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_98_doku_linie_einmal", "trg_98_version_halten"]);   /* it.fails C · 12.11.2026 (M1.ba-04, ACTE DE REGISTRE À VALIDER par le chef) : 82 → 84 (train 35 : base a/train34-1112 à 82, UNION), trg_98_version_halten (uk-02) et trg_98_doku_linie_einmal (pd-03A), 20261112418580, BEFORE ligne, sans table de transition, interrupteurs AUS = rien ne change ; jumeaux probe_* réalignés par dokumente_probe_wachen_angleichen() dans la migration */ expect((await neu.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_18c_pd05_projekt_loeschen'`)).rows[0].n).toBe(1);   /* it.fails C · pd-05 · 12.11.2026 (M1.ba-04, décision du propriétaire, ACTE DE REGISTRE À VALIDER par le chef) : 84 → 85, trg_18c_pd05_projekt_loeschen (20261112418620, BEFORE UPDATE ligne, WHEN key state:projekte/demo:, sans table de transition, interrupteur AUS = rien ne change ; jumeau probe_* réaligné par la migration) */
    // 24.12.2026 (SRV2) : 134 → 137, trois déclencheurs par ligne, sans table de transition, chacun fermé par WHEN à ses propres clés : v2_erinnerung_antwort
    // (20261222140000 : state:antraege, state:fuelreq), trg_97_literpreis_1223 (20261223150500 : app:stammdaten), trg_12_ketten_medizin (20261224000400 : state:ketten).
    expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgtype & 1 = 1 and tgqual is not null
      and tgname in ('v2_erinnerung_antwort', 'trg_97_literpreis_1223', 'trg_12_ketten_medizin') order by tgname`)).rows.map((r) => r.tgname)).toEqual(["trg_12_ketten_medizin", "trg_97_literpreis_1223", "v2_erinnerung_antwort"]);
    expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
      and tgname in ('trg_05_journal_nur_anhaengen', 'trg_18b_app_state_nachtrag_archiv') order by tgname`)).rows.map((r) => r.tgname))
      .toEqual(["trg_05_journal_nur_anhaengen", "trg_18b_app_state_nachtrag_archiv"]);
    const noms = (await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
      and tgname in ('trg_15v_app_state_antraege_ma', 'trg_15t_kraftstoff_werkstatt_termin', 'trg_95k_kraftstoff_anfrage_nummer') order by tgname`)).rows.map((r) => r.tgname);
    expect(noms).toEqual(["trg_15t_kraftstoff_werkstatt_termin", "trg_15v_app_state_antraege_ma", "trg_95k_kraftstoff_anfrage_nummer"]);
    expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
      and tgname = 'trg_97_app_state_datei_waise_demarque'`)).rows.map((r) => r.tgname)).toEqual(["trg_97_app_state_datei_waise_demarque"]);   // A2' 431440   expect((await neu.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_15f_app_state_fuhrpark_schaden'`)).rows.map((r) => r.tgname)).toEqual(["trg_15f_app_state_fuhrpark_schaden"]);   // T02 432330, gel du 38
    const ta = (await alt.query(`select count(*) filter (where tgnewtable is not null or tgoldtable is not null)::int tr
      from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal`)).rows[0];
    expect(ta.tr).toBe(3);   // l'ancien monde, pour que ⑤ prouve quelque chose
    for (const f of ["eventlog_stand_markieren()", "eventlog_stand_nach_markierung()"]) {
      for (const r of ["anon", "authenticated", "public"]) {
        const sql = r === "public"
          ? `select exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.${f}'::regprocedure)) a where a.grantee = 0) h`
          : `select has_function_privilege('${r}', 'public.${f}', 'execute') h`;
        expect((await neu.query(sql)).rows[0].h, `${r} ${f}`).toBe(false);
      }
    }
    await neu.exec("begin");
    await neu.query(setze, ["state:anderes3", "{}"]);
    const m1 = (await neu.query("select coalesce(current_setting('josan.eventlog_stand_offen', true), '') m")).rows[0].m;
    await neu.query(setze, ["state:eventlog", tranche(1, "z")]);
    const m2 = (await neu.query("select coalesce(current_setting('josan.eventlog_stand_offen', true), '') m")).rows[0].m;
    await neu.exec("rollback");
    expect(m1).toBe("");
    expect(m2).toBe("");   // consommée dans l'instruction même
  });

  it("c8 · un UPDATE qui RENOMME une clé ordinaire en tranche est compté (WHEN sur new.key)", async () => {
    for (const db of [alt, neu]) await db.query(setze, ["state:wird_tranche", tranche(3, "r")]);
    const vorher = await stand(neu);
    const s = await beide("update public.app_state set key = 'state:eventlog_tag_2026-11-07' where key = 'state:wird_tranche'");
    // un recomptage COMPLET a eu lieu (version + 1) ; il rattrape aussi ce que ④ (incrémental) n'avait pas compté
    expect(s.version).toBe(vorher.version + 1);
    expect(s.anzahl).toBeGreaterThanOrEqual(vorher.anzahl + 3);
    await beide("update public.app_state set key = 'state:war_tranche' where key = 'state:eventlog_tag_2026-11-07'");   // le sens inverse : même compteur que l'ancien
  });

  it("c9 · si le recomptage échoue, le marqueur server part (le client reprend son compte)", async () => {
    const defs = [];
    for (const db of [alt, neu]) {
      const d = (await db.query("select pg_get_functiondef('public.eventlog_stand_setzen()'::regprocedure) d")).rows[0].d;
      defs.push(d);
      await db.exec(`create or replace function public.eventlog_stand_setzen() returns void language plpgsql as $f$ begin raise exception 'c9 : recomptage en panne'; end $f$;`);
    }
    try {
      const s = await beide(setze, ["state:eventlog_tag_2026-11-08", tranche(2, "c")]);
      expect(s.server).toBe(false);
      const roh = (await neu.query("select value from public.app_state where key = 'state:eventlog_stand'")).rows[0].value;
      expect(JSON.parse(roh)).not.toHaveProperty("server");
    } finally {
      await alt.exec(defs[0]); await neu.exec(defs[1]);
    }
    const s3 = await beide(setze, ["state:eventlog_tag_2026-11-08", tranche(3, "c")]);
    expect(s3.server).toBe(true);   // réparé : le compteur reprend son marqueur
  });

  it("⑥ upsert tranche neuve + tranche existante : même anzahl, un recomptage au lieu de deux", async () => {
    const va = await stand(alt); const vn = await stand(neu);
    const sql = `insert into public.app_state (key, value, version) values
      ('state:eventlog', $1, 1), ('state:eventlog_tag_2026-11-04', $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`;
    for (const db of [alt, neu]) await db.query(sql, [tranche(2, "u"), tranche(6, "v")]);
    const a = await stand(alt); const b = await stand(neu);
    expect(b.anzahl).toBe(a.anzahl);
    expect(b.server).toBe(true);
    expect(a.version - va.version).toBe(2);
    expect(b.version - vn.version).toBe(1);
  });
});
