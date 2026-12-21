-- =============================================================================
-- scripts/betrieb/m02-manifest-releve.sql — LES 225 ÉCARTS ANCIENS DU BANC M02 (M3, bus t34p, 29.11) : un relevé en NOMBRES.
-- À JOUER PAR M3 (psql), en PROD : la transaction est READ ONLY — Postgres refuse toute écriture.
--  Pour chacune des 20 migrations du 27–28.11 qui produisent les écarts (attribution : rejeu PGlite pas à pas,
--  chaque objet à la DERNIÈRE migration qui l'a changé ; preuve objet par objet : docs/m02/ecarts-anciens.json) :
--   registriert — la version est-elle au registre supabase_migrations.schema_migrations ?
--   objekte / gleich / fehlt / verschieden — l'objet en base, comparé à la valeur du dépôt (md5 de la ligne du manifeste,
--   même requête de catalogue que scripts/db-manifest.mjs) ; paie — la migration ou l'objet touche la paie (à part, intacts).
--  Lecture : registriert et gleich = objekte → la migration est posée telle quelle, le manifeste est seulement périmé ;
--            registriert = false → pas posée : sa ligne « ausstehend » manque ;
--            registriert et verschieden > 0 → un objet réellement différent : à examiner, rien n'est corrigé d'office.
-- Ce qui ne sort JAMAIS : un corps, un texte, une donnée — des versions, des sections, des noms d'objets hors paie, des nombres.
-- GÉNÉRÉ par scripts/betrieb/m02-ecarts-zuordnen.mjs (ne pas éditer à la main). Banc : src/__tests__/w2/m02-manifest-releve-pglite.test.js.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '60s';

with erwartet(id, version, soll_md5, paie) as (
  values
    ('constraint:kraftstoff_beleg_ablehnung.kba_grund', '20261128180000', 'ced45f03e9faa4e906d8b6f98957aa08', false),
    ('constraint:kraftstoff_beleg_ablehnung.kba_kommentar', '20261128180000', '430af3302d49f0ad8dc1f303f8f227f6', false),
    ('constraint:kraftstoff_beleg_ablehnung.kraftstoff_beleg_ablehnung_pkey', '20261128180000', '4c6419b3704337bbfe50f018842a9ad3', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_abweichung', '20261127140000', '8864d6105841d25e6ed3523a47a85009', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_aktion', '20261127140000', '457905312edafd1b11bcd729e697c229', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_begruendung', '20261127140000', '0a15cbbbef5307c676c27d1a13954aaa', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_datei', '20261127140000', '9fe5c9a0f9a07c2d7a52b77b94f0a8c2', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_eingang', '20261127140000', 'b80e0a33824382098fb96f67ab16a9f7', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_sha', '20261127140000', '787354afeb3d741ce3d3cb7d4227ca7e', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kraftstoff_beleg_stellvertretend_pkey', '20261127140000', '4c6419b3704337bbfe50f018842a9ad3', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_groesse_check', '20261127120000', 'aee320350fd569679fabcc246953125f', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_name_check', '20261127120000', '85d0b1948a70d3c7a3aa5fbd09e8fb76', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_pfad_check', '20261127120000', '15fb1a09cfc72d2cfa9a7f767b335a41', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_pfad_key', '20261127120000', '1db8d5e298de0c8e9ecb5f2053a35b3e', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_pkey', '20261127120000', '4c6419b3704337bbfe50f018842a9ad3', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_profil_id_fkey', '20261127120000', '260e5592346d9bacc284693c08415c89', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_tag_id_fkey', '20261127120000', 'ef12d4f7354a7e3151c3e9298b83ad3e', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_typ_check', '20261127120000', 'd09b43dafbd7afee8e0b78ae6ff76d39', false),
    ('constraint:tagesbericht_anhang_loeschauftraege.tagesbericht_anhang_loeschauftraege_bucket_check', '20261128150000', '5cb412eedc1244d49d9edf28a108768f', false),
    ('constraint:tagesbericht_anhang_loeschauftraege.tagesbericht_anhang_loeschauftraege_pkey', '20261128150000', '483da10ab3b74ed0cc01fba49eef6976', false),
    ('funktion:kraftstoff_beleg_abl_datei_halten()', '20261128180000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_abl_eigene_ids()', '20261128180000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_abl_ist_eigen(p_ma text, p_ids text[])', '20261128180000', '8abd9276f72c59fa0a46313f64b4b2fc', false),
    ('funktion:kraftstoff_beleg_abl_ts(p text)', '20261128180000', 'eaa1b00809f99e6d9393548bc7b8e554', false),
    ('funktion:kraftstoff_beleg_abl_unveraenderlich()', '20261128180000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_ablehnen_protokollieren(p_beleg_id text, p_grund text, p_kommentar text)', '20261128180000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_ablehnung_pruefen()', '20261128180000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_stellvertretend_protokollieren(p_aktion text, p_transaktion_id text, p_datei_id text, p_datei_name text, p_datei_groesse bigint, p_sha256 text, p_eingang text, p_begruendung text, p_eingang_am date, p_beleg_datum date, p_beleg_betrag numeric, p_liter numeric, p_abweichung_grund text)', '20261127140000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_stellvertretend_pruefen()', '20261127140000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_stv_datei_halten()', '20261127140000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_stv_eigene_ids()', '20261127140000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_stv_ist_eigen(p_ma text, p_ids text[])', '20261127140000', '8abd9276f72c59fa0a46313f64b4b2fc', false),
    ('funktion:kraftstoff_beleg_stv_unveraenderlich()', '20261127140000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_teil_nachreichen(p_ob jsonb, p_nb jsonb)', '20261128400200', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_teilannahme_protokollieren(p_beleg_id text, p_angenommen text[], p_betrag numeric, p_grund text, p_kommentar text)', '20261128400200', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:ln_ma_eingang_glocke_trg()', '20261128210000', '7208b945b0615ce8e5ee6bdbd1184fe3', true),
    ('funktion:lohn_umbenennen_empreinte_an()', '20261128250000', 'd235f472072d7970dc67f671f076b356', true),
    ('funktion:lohn_umbenennen_empreinte_passt(p_wert text)', '20261128250000', '7208b945b0615ce8e5ee6bdbd1184fe3', true),
    ('funktion:tagesbericht_anhaenge_lesen(p_profil uuid, p_von date, p_bis date)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_ablegbar(p_name text)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_an()', '20261127120000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_anmelden(p_datum date, p_name text, p_typ text, p_groesse bigint)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_archivieren(p_id uuid)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_bestaetigen(p_id uuid)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_json(p_id uuid)', '20261127120000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_konto()', '20261127120000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_lesbar(p_name text)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_loeschauftraege_holen(p_menge integer)', '20261128410000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_loeschauftraege_stand()', '20261128410000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_loeschauftrag_fehlschlag(p_bucket text, p_pfad text)', '20261128410000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_typ(p_name text, p_typ text)', '20261127120000', '703a166003f71c450bc5782cfa325ad6', false),
    ('funktion:tagesbericht_auto_erinnerung_1128(p_lauf text, p_heute date)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_erinnerung_an_1128()', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_erinnerung_nachziehen_1128()', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_glocke_1128(p_profil uuid, p_heute date, p_mit_heute boolean, p_senden boolean)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_offen_1128(p_profil uuid, p_heute date, p_mit_heute boolean)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_tag_faellig_1128(p_profil uuid, p_tag date)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_schreibt(p_profil uuid)', '20261127110000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_zuordnung_ohne_gf()', '20261127110000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:urlaub_hausfeiertage_lesen()', '20261128420000', 'd235f472072d7970dc67f671f076b356', true),
    ('index:kba_am_idx', '20261128180000', 'b107eb64f55e6d1dcb7ddd56e924acab', false),
    ('index:kba_datei_idx', '20261128180000', '9a970263034270ccec95c8ce1ad3bcd4', false),
    ('index:kba_einmal_je_einreichung', '20261128180000', '3e7a0bfe7aa19bdae1d5b23210b4614c', false),
    ('index:kba_transaktion_idx', '20261128180000', '3557bd509532d4b7eba2c8927a15daf2', false),
    ('index:kbs_am_idx', '20261127140000', '702b4feba43920d3533f8e0e3239fba5', false),
    ('index:kbs_datei_idx', '20261127140000', '254c2e6834e0ba08c946ee47a17f4ba6', false),
    ('index:kbs_ersetzt_idx', '20261127140000', '233c703cc6882f815e74799b38af9558', false),
    ('index:kbs_transaktion_idx', '20261127140000', '6502005016c6d7d1ddfce5311685d09e', false),
    ('index:kraftstoff_beleg_ablehnung_pkey', '20261128180000', 'e0ff8fda7a7ded9e462620eb51dbd5ef', false),
    ('index:kraftstoff_beleg_stellvertretend_pkey', '20261127140000', '6bb88ea65c1ef45871e140726e59eb24', false),
    ('index:tagesbericht_anhaenge_pfad_key', '20261127120000', 'a7be23201efeac7ac76c34c45fd32fd0', false),
    ('index:tagesbericht_anhaenge_pkey', '20261127120000', 'a38238578c1b3a7cc5d68e70dd96e2a9', false),
    ('index:tagesbericht_anhaenge_profil_datum_idx', '20261127120000', '8b3c43530d5e7fb55aa9df6aa95d993d', false),
    ('index:tagesbericht_anhaenge_tag_idx', '20261127120000', '4e1017b6bc271cedc8db5399eccd9a1f', false),
    ('index:tagesbericht_anhang_loeschauftraege_pkey', '20261128150000', 'd5d56ba9350e2499a0611db58499991a', false),
    ('koerper:app_state_a22_name_ok(p_name text)', '20261128090000', '95b77147fc1cbb2a84f5536504e86fce', false),
    ('koerper:app_state_ma_fahrgem_sicht(p_wert jsonb, p_id text, p_name text)', '20261128270000', 'd6840521d8195243a6f52af0607f2c20', false),
    ('koerper:app_state_ma_fahrt_sicht(p_wert jsonb, p_id text, p_name text)', '20261128270000', '344fd0ae065a34463ffbf3d714b51103', false),
    ('koerper:app_state_ma_fg_probleme_sicht(p_wert jsonb, p_id text, p_name text)', '20261128270000', 'ee797b419d235bd27eac5efa8788e52d', false),
    ('koerper:app_state_ma_stammdaten_fremd_ohne(p_wert jsonb, p_id text)', '20261128260000', 'b9027e4ff5c578fdfeb61c44ebb28a02', true),
    ('koerper:bestaetigung_offen(p_jetzt timestamp with time zone, p_wa jsonb, p_conf2 jsonb, p_conf jsonb)', '20261128230000', '963ea45689ffddf2870993e0facec105', false),
    ('koerper:kraftstoff_beleg_abl_datei_halten()', '20261128400200', 'd61e85e2319e73c0e80f7b87ef18f7e4', false),
    ('koerper:kraftstoff_beleg_abl_eigene_ids()', '20261128180000', 'e23850ab492ae51f6dec876aec8c2402', false),
    ('koerper:kraftstoff_beleg_abl_ist_eigen(p_ma text, p_ids text[])', '20261128180000', '8975f6b7fc4aab11a0e9ba6a071601bb', false),
    ('koerper:kraftstoff_beleg_abl_ts(p text)', '20261128180000', 'a321483e08ea29b44623458e78c5f25f', false),
    ('koerper:kraftstoff_beleg_abl_unveraenderlich()', '20261128180000', 'a78b0081f88e070f4b0b385952f8f558', false),
    ('koerper:kraftstoff_beleg_ablehnen_protokollieren(p_beleg_id text, p_grund text, p_kommentar text)', '20261128180000', 'd9c82256904e7b98179bb88386b279b5', false),
    ('koerper:kraftstoff_beleg_ablehnung_pruefen()', '20261128400200', 'd8564defd4b21df2219202ed4458a40b', false),
    ('koerper:kraftstoff_beleg_geldfelder_pruefen(p_alt jsonb, p_neu jsonb)', '20261128400200', 'fe78181f10e260f14733b7a9f7b7965c', false),
    ('koerper:kraftstoff_beleg_stellvertretend_protokollieren(p_aktion text, p_transaktion_id text, p_datei_id text, p_datei_name text, p_datei_groesse bigint, p_sha256 text, p_eingang text, p_begruendung text, p_eingang_am date, p_beleg_datum date, p_beleg_betrag numeric, p_liter numeric, p_abweichung_grund text)', '20261127150000', 'df4e88f9ef444ce830fe40c91dec31fa', false),
    ('koerper:kraftstoff_beleg_stellvertretend_pruefen()', '20261127140000', 'd107bb01027795f3616e1f7ddcce79dc', false),
    ('koerper:kraftstoff_beleg_stv_datei_halten()', '20261127140000', '62265e21b2c4ce171b5341ac58b7d318', false),
    ('koerper:kraftstoff_beleg_stv_eigene_ids()', '20261127140000', 'e23850ab492ae51f6dec876aec8c2402', false),
    ('koerper:kraftstoff_beleg_stv_ist_eigen(p_ma text, p_ids text[])', '20261127140000', '8975f6b7fc4aab11a0e9ba6a071601bb', false),
    ('koerper:kraftstoff_beleg_stv_unveraenderlich()', '20261127140000', 'cf7491d8289f30ac3e76fd1f0307ef04', false),
    ('koerper:kraftstoff_beleg_teil_nachreichen(p_ob jsonb, p_nb jsonb)', '20261128400200', '1e903e7b28622bc36c81c8c5c270627e', false),
    ('koerper:kraftstoff_beleg_teilannahme_protokollieren(p_beleg_id text, p_angenommen text[], p_betrag numeric, p_grund text, p_kommentar text)', '20261128400200', 'a275c709cdbc4f3859dfa71efdc6d895', false),
    ('koerper:ln_ma_eingang_glocke_trg()', '20261128412000', '8f5b50d0caba8fdff94362393f3025cc', true),
    ('koerper:lohn_freigabe_monat_garde()', '20261128250000', '52d42293ad2c6ab9d041c113b4265722', true),
    ('koerper:lohn_monat_antraege_garde()', '20261128250000', 'c47bc732a97a60c332c601cdf5dc9ae6', true),
    ('koerper:lohn_monat_conf2_ds_garde()', '20261128250000', 'd232c016d858f3f72cf28a8bab4f0281', true),
    ('koerper:lohn_umbenennen_empreinte_an()', '20261128250000', 'ca4cc8a6181a2b37b7bc587e8fa75c1f', true),
    ('koerper:lohn_umbenennen_empreinte_passt(p_wert text)', '20261128250000', 'ba0511668d034b0261c282b4f625567b', true),
    ('koerper:lohndroits_kraftstoff_konto_garde()', '20261128400200', '049a451612c7ae89372a8336ba1fddfa', true),
    ('koerper:material_uebergabe_beantworten(p_id text, p_neu jsonb, p_dazu jsonb, p_audit jsonb)', '20261128280000', '0f7828a8de9c9ebb4724abb5b2de85c3', false),
    ('koerper:mitarbeiter_umbenennen(p_mitarbeiter_id text, p_alt text, p_neu text)', '20261128250000', '73c36e3e2a1d4b37fd4d9d1dd3927ac5', true),
    ('koerper:tagesbericht_anhaenge_lesen(p_profil uuid, p_von date, p_bis date)', '20261127120000', '6940bbca745e409a78a5618ab7a058f2', false),
    ('koerper:tagesbericht_anhang_ablegbar(p_name text)', '20261127120000', 'afc9881c3fa6ea7ab591abafb4875ee8', false),
    ('koerper:tagesbericht_anhang_an()', '20261127120000', 'c30a44fdba18cb038327daa3e48ebab8', false),
    ('koerper:tagesbericht_anhang_anmelden(p_datum date, p_name text, p_typ text, p_groesse bigint)', '20261127120000', '31cb823c7aad803f5060c0efc8a1eaa2', false),
    ('koerper:tagesbericht_anhang_archivieren(p_id uuid)', '20261128411000', '14182e58b1d904b01a916eb5e7f0c4bb', false),
    ('koerper:tagesbericht_anhang_bestaetigen(p_id uuid)', '20261127120000', 'bdee2cf4cde4c93263a8cd4ed9573050', false),
    ('koerper:tagesbericht_anhang_json(p_id uuid)', '20261127120000', 'dee6533be9d0fe80aaf95c060d343f88', false),
    ('koerper:tagesbericht_anhang_konto()', '20261127120000', 'cf8d2de3c47f17fec3722f499280f54d', false),
    ('koerper:tagesbericht_anhang_lesbar(p_name text)', '20261127120000', 'c2ef85f55598ff86576984ed96140c2a', false),
    ('koerper:tagesbericht_anhang_loeschauftraege_holen(p_menge integer)', '20261128410000', '445948bab7ad815bbb589dc9346ceec1', false),
    ('koerper:tagesbericht_anhang_loeschauftraege_stand()', '20261128410000', '159bdb7f20417ddff011807e2d53d5df', false),
    ('koerper:tagesbericht_anhang_loeschauftrag_fehlschlag(p_bucket text, p_pfad text)', '20261128410000', '4943d7215ccadbbae9f118c2a528a5a4', false),
    ('koerper:tagesbericht_anhang_typ(p_name text, p_typ text)', '20261127120000', 'bd8ae4b5d210f014e1755e9a9305ace5', false),
    ('koerper:tagesbericht_auto_erinnerung_1128(p_lauf text, p_heute date)', '20261128430000', '1980c51f4d9e2218a38273b810aed997', false),
    ('koerper:tagesbericht_auto_erinnerung_an_1128()', '20261128430000', 'cd68c3732d9c3db7c598a25d250343e9', false),
    ('koerper:tagesbericht_auto_erinnerung_nachziehen_1128()', '20261128430000', '29d85b18b8a29e57bd463fc477738a8b', false),
    ('koerper:tagesbericht_auto_glocke_1128(p_profil uuid, p_heute date, p_mit_heute boolean, p_senden boolean)', '20261128430000', '9181964e3421ad01c7b695bf570290dd', false),
    ('koerper:tagesbericht_auto_offen_1128(p_profil uuid, p_heute date, p_mit_heute boolean)', '20261128430000', '9b7c75c424838fbf435614be7aa17b02', false),
    ('koerper:tagesbericht_auto_tag_faellig_1128(p_profil uuid, p_tag date)', '20261128430000', 'df364666f745b8faea218159c8aab0d3', false),
    ('koerper:tagesbericht_schreibt(p_profil uuid)', '20261127110000', '3c86bc95020c428b504145d976990244', false),
    ('koerper:tagesbericht_zuordnung_ohne_gf()', '20261128110000', '85a0be8741368fa3df0c895b65dad589', false),
    ('koerper:urlaub_hausfeiertage_lesen()', '20261128420000', '717caaacefe447e87b8acccbf0c111ed', true),
    ('koerper:zeitbefund_abrechnung_nur_lohn_garde()', '20261128250000', '6e1b0ecffd0e7a8492842975f2ae3b9f', true),
    ('policy:kraftstoff_beleg_ablehnung.kba_select', '20261128180000', '4ba1ecab7f6a4660ce4df2e76373ae1b', false),
    ('policy:kraftstoff_beleg_stellvertretend.kbs_select', '20261127140000', 'b51a857f5c6cdc0bf7dfebcabfd32d20', false),
    ('recht:kraftstoff_beleg_ablehnung anon', '20261128180000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:kraftstoff_beleg_ablehnung authenticated', '20261128180000', '63225f19fccb18e7c709f1fa11bc738e', false),
    ('recht:kraftstoff_beleg_ablehnung service_role', '20261128180000', 'b4008b34b7b3db1404361617247524af', false),
    ('recht:kraftstoff_beleg_stellvertretend anon', '20261127140000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:kraftstoff_beleg_stellvertretend authenticated', '20261127140000', '63225f19fccb18e7c709f1fa11bc738e', false),
    ('recht:kraftstoff_beleg_stellvertretend service_role', '20261127140000', 'b4008b34b7b3db1404361617247524af', false),
    ('recht:tagesbericht_anhaenge anon', '20261127120000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhaenge authenticated', '20261127120000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhaenge service_role', '20261127120000', 'b4008b34b7b3db1404361617247524af', false),
    ('recht:tagesbericht_anhang_loeschauftraege anon', '20261128150000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhang_loeschauftraege authenticated', '20261128150000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhang_loeschauftraege service_role', '20261128150000', 'a5b255892a7f0819dfb2954a01bc6e56', false),
    ('spalte:kraftstoff_beleg_ablehnung.akteur', '20261128180000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_ablehnung.akteur_rolle', '20261128180000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_ablehnung.am', '20261128180000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:kraftstoff_beleg_ablehnung.beleg_betrag', '20261128180000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_ablehnung.beleg_eingereicht_am', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.beleg_id', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.datei_ids', '20261128180000', 'e674f8d03c0f4dcf8565b4201b4af09c', false),
    ('spalte:kraftstoff_beleg_ablehnung.grund', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.id', '20261128180000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_ablehnung.kommentar', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.mitarbeiter_id', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.sha256', '20261128180000', 'e674f8d03c0f4dcf8565b4201b4af09c', false),
    ('spalte:kraftstoff_beleg_ablehnung.teilannahme', '20261128400200', 'cd8a1292080b231b3e9a85d440b02023', false),
    ('spalte:kraftstoff_beleg_ablehnung.transaktion_id', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.verbucht_differenz', '20261128180000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_ablehnung.vorher', '20261128180000', 'cd8a1292080b231b3e9a85d440b02023', false),
    ('spalte:kraftstoff_beleg_stellvertretend.abweichung', '20261127140000', 'ab7bc61d83e875646721d8aee4103e6a', false),
    ('spalte:kraftstoff_beleg_stellvertretend.abweichung_grund', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.akteur', '20261127140000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_stellvertretend.akteur_rolle', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.aktion', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.am', '20261127140000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:kraftstoff_beleg_stellvertretend.begruendung', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.beleg_betrag', '20261127140000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_stellvertretend.beleg_datum', '20261127140000', '5fc732311905cb27e82d67f4f6511f7f', false),
    ('spalte:kraftstoff_beleg_stellvertretend.beleg_id', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_groesse', '20261127140000', '428fda282c5955ae90508b5edf6812cf', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_id', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_name', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_typ', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.eingang', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.eingang_am', '20261127140000', '5fc732311905cb27e82d67f4f6511f7f', false),
    ('spalte:kraftstoff_beleg_stellvertretend.ersetzt_datei_ids', '20261127140000', 'e674f8d03c0f4dcf8565b4201b4af09c', false),
    ('spalte:kraftstoff_beleg_stellvertretend.id', '20261127140000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_stellvertretend.liter', '20261127140000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_stellvertretend.mitarbeiter_id', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.plausi', '20261127140000', '0be381230b821e4b90c3ca78fd18b8d3', false),
    ('spalte:kraftstoff_beleg_stellvertretend.sha256', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.transaktion_id', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.vorher', '20261127140000', 'cd8a1292080b231b3e9a85d440b02023', false),
    ('spalte:tagesbericht_anhaenge.archiviert_am', '20261127120000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhaenge.archiviert_von', '20261127120000', 'ef7c876f00f3acddd00fa671f52d0b1f', false),
    ('spalte:tagesbericht_anhaenge.datum', '20261127120000', 'f0da986b78ddf6af96847e477424beab', false),
    ('spalte:tagesbericht_anhaenge.erstellt_am', '20261127120000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:tagesbericht_anhaenge.erstellt_von', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.groesse', '20261127120000', '42206a0bf2c326f3ccda297d5d241e92', false),
    ('spalte:tagesbericht_anhaenge.hochgeladen_am', '20261127120000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhaenge.id', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.name', '20261127120000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhaenge.pfad', '20261127120000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhaenge.profil_id', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.tag_id', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.typ', '20261127120000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.beiseite_am', '20261128410000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.bucket', '20261128150000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.eingereiht_am', '20261128150000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.groesse', '20261128150000', '428fda282c5955ae90508b5edf6812cf', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.letzter_versuch', '20261128410000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.pfad', '20261128150000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.versuche', '20261128410000', 'd84e2b632e0eabfc20069962150b1802', false),
    ('tabelle:kraftstoff_beleg_ablehnung', '20261128180000', 'd98248b34e3713bc8c1fa8b54bf08470', false),
    ('tabelle:kraftstoff_beleg_stellvertretend', '20261127140000', 'd98248b34e3713bc8c1fa8b54bf08470', false),
    ('tabelle:tagesbericht_anhaenge', '20261127120000', '48f7fd2fa04d356c38d9348c87d46b55', false),
    ('tabelle:tagesbericht_anhang_loeschauftraege', '20261128150000', '48f7fd2fa04d356c38d9348c87d46b55', false),
    ('trigger:app_state.trg_13_datei_beleg_ablehnung', '20261128180000', '9cb5dcf2ad452e8a951d13f8b60ed854', false),
    ('trigger:app_state.trg_13_datei_beleg_ablehnung_del', '20261128180000', '6e7b787d56ff558464f3978abac1ca55', false),
    ('trigger:app_state.trg_13_datei_beleg_stellvertretend', '20261127140000', '79ed9d07553d97958bc5a768b43a0f6e', false),
    ('trigger:app_state.trg_13_datei_beleg_stellvertretend_del', '20261127140000', '222e99b7f53d59ff9ac1c2a02aeac524', false),
    ('trigger:app_state.trg_13_fuelreq_beleg_ablehnung', '20261128180000', '025de98be1e667d27f099193fd595ca7', false),
    ('trigger:app_state.trg_13_fuelreq_beleg_stellvertretend', '20261127140000', 'e2d6dd302d98352ccc8a583e2f81f61a', false),
    ('trigger:app_state.trg_97_ln_ma_eingang_glocke', '20261128210000', '8db9482585c1fd505fec0f2eda6e959e', true),
    ('trigger:dokumente_wache_probe.probe_trg_13_datei_beleg_ablehnung', '20261128180000', '27a5d714214e95e08dc82bd31bff06b5', false),
    ('trigger:dokumente_wache_probe.probe_trg_13_datei_beleg_stellvertretend', '20261127140000', '7a708d67681e145e94601e944f6b7087', false),
    ('trigger:dokumente_wache_probe.probe_trg_13_fuelreq_beleg_ablehnung', '20261128180000', '35c68665591d31ecc7af95ae51090217', false),
    ('trigger:dokumente_wache_probe.probe_trg_13_fuelreq_beleg_stellvertretend', '20261127140000', '83570ef4cb41e4e5116dce8e03205d1c', false),
    ('trigger:kraftstoff_beleg_ablehnung.trg_kba_kein_truncate', '20261128180000', '088d7db90c4ff0627223c1c3a30d3630', false),
    ('trigger:kraftstoff_beleg_ablehnung.trg_kba_unveraenderlich', '20261128180000', '5b37af5256d12f2a35efbd5f47364050', false),
    ('trigger:kraftstoff_beleg_stellvertretend.trg_kbs_kein_truncate', '20261127140000', 'd2d56f777d01bd330bb9a2ce1a78bd0c', false),
    ('trigger:kraftstoff_beleg_stellvertretend.trg_kbs_unveraenderlich', '20261127140000', '55e8f99b2e5b0f5b1185963311aec663', false),
    ('trigger:tagesbericht_eintraege.tagesbericht_eintraege_auto_erinnerung_1128', '20261128430000', 'a227453cf0490943f120862b85cf80af', false),
    ('trigger:tagesbericht_tage.tagesbericht_tage_auto_erinnerung_1128', '20261128430000', 'c12b4595f42f87dc0008f47145d78f0b', false),
    ('trigger:tagesbericht_zuordnungen.tagesbericht_zuordnung_ohne_gf', '20261128110000', '5f4d8749f5102dbd9ec73390d3baee06', false)
), ist as (
  select x.s || ':' || x.k as id, md5(x.v) as ist_md5
    from (with rel as (
  select c.oid, c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.reloptions
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p','v','m') and not c.relispartition
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
), fn as (
  select p.oid, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig, p.prosecdef,
         p.proconfig, p.prosrc, p.prokind
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
), privs(p) as (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'))
select 'tabelle'::text as s, relname::text as k,
       relkind::text || ' rls=' || relrowsecurity || ' force=' || relforcerowsecurity
       || ' opt=' || coalesce((select string_agg(o, ',' order by o) from unnest(reloptions) o), '') as v
  from rel
union all
select 'spalte', r.relname || '.' || a.attname,
       format_type(a.atttypid, a.atttypmod) || case when a.attnotnull then ' not null' else '' end
  from rel r join pg_attribute a on a.attrelid = r.oid where a.attnum > 0 and not a.attisdropped
union all
select 'recht', r.relname || ' ' || rol,
       coalesce((select string_agg(p, ',' order by p) from privs where has_table_privilege(rol, r.oid, p)), '-')
  from rel r cross join unnest(array['anon','authenticated','service_role']) rol
union all
select 'spaltenrecht', r.relname || '.' || a.attname || ' ' || pg_get_userbyid(x.grantee),
       string_agg(x.privilege_type, ',' order by x.privilege_type)
  from rel r join pg_attribute a on a.attrelid = r.oid and a.attacl is not null
  cross join lateral aclexplode(a.attacl) x
  where pg_get_userbyid(x.grantee) in ('anon','authenticated','service_role') or x.grantee = 0
  group by 1, 2
union all
select 'funktion', f.sig,
       f.prokind::text || ' definer=' || f.prosecdef
       || ' config=' || coalesce(array_to_string(f.proconfig, ';'), '')
       || ' exec=' || coalesce((select string_agg(rol, ',' order by rol) from unnest(array['anon','authenticated','service_role']) rol
                                 where has_function_privilege(rol, f.oid, 'EXECUTE')), '-')
       || ' public=' || exists (select 1 from pg_proc p2 cross join lateral aclexplode(coalesce(p2.proacl, acldefault('f', p2.proowner))) x
                                 where p2.oid = f.oid and x.grantee = 0 and x.privilege_type = 'EXECUTE')
  from fn f
union all
select 'koerper', f.sig, md5(regexp_replace(f.prosrc, '\s+', ' ', 'g')) from fn f
union all
select 'policy', tablename || '.' || policyname,
       cmd || ' ' || permissive || ' ' || array_to_string(roles, ',') || ' using=' || coalesce(qual, '')
       || ' check=' || coalesce(with_check, '')
  from pg_policies where schemaname = 'public'
union all
select 'view', r.relname, md5(regexp_replace(pg_get_viewdef(r.oid, true), '\s+', ' ', 'g'))
  from rel r where r.relkind in ('v','m')
union all
select 'index', i.relname, regexp_replace(pg_get_indexdef(i.oid), '\s+', ' ', 'g')
  from rel r join pg_index x on x.indrelid = r.oid join pg_class i on i.oid = x.indexrelid
union all
select 'trigger', r.relname || '.' || t.tgname, regexp_replace(pg_get_triggerdef(t.oid), '\s+', ' ', 'g')
  from rel r join pg_trigger t on t.tgrelid = r.oid where not t.tgisinternal
union all
select 'constraint', r.relname || '.' || c.conname, regexp_replace(pg_get_constraintdef(c.oid), '\s+', ' ', 'g')
  from rel r join pg_constraint c on c.conrelid = r.oid where c.contype <> 'n'  -- PG18 : NOT NULL déjà dans spalte
union all
select 'enum', t.typname, string_agg(e.enumlabel, ',' order by e.enumsortorder)
  from pg_type t join pg_namespace n on n.oid = t.typnamespace join pg_enum e on e.enumtypid = t.oid
  where n.nspname = 'public' group by t.typname
    ) x
)
select e.version,
       exists (select 1 from supabase_migrations.schema_migrations r where r.version::text = e.version) as registriert,
       count(*)::int as objekte,
       count(*) filter (where i.ist_md5 = e.soll_md5)::int as gleich,
       count(*) filter (where i.ist_md5 is null)::int as fehlt,
       count(*) filter (where i.ist_md5 <> e.soll_md5)::int as verschieden,
       bool_or(e.paie) as paie
  from erwartet e left join ist i on i.id = e.id
 group by e.version
 order by e.version;

-- le détail des objets RÉELLEMENT différents d'une version posée : la section et l'objet (un objet de paie : « (paie) » seulement)
with erwartet(id, version, soll_md5, paie) as (
  values
    ('constraint:kraftstoff_beleg_ablehnung.kba_grund', '20261128180000', 'ced45f03e9faa4e906d8b6f98957aa08', false),
    ('constraint:kraftstoff_beleg_ablehnung.kba_kommentar', '20261128180000', '430af3302d49f0ad8dc1f303f8f227f6', false),
    ('constraint:kraftstoff_beleg_ablehnung.kraftstoff_beleg_ablehnung_pkey', '20261128180000', '4c6419b3704337bbfe50f018842a9ad3', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_abweichung', '20261127140000', '8864d6105841d25e6ed3523a47a85009', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_aktion', '20261127140000', '457905312edafd1b11bcd729e697c229', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_begruendung', '20261127140000', '0a15cbbbef5307c676c27d1a13954aaa', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_datei', '20261127140000', '9fe5c9a0f9a07c2d7a52b77b94f0a8c2', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_eingang', '20261127140000', 'b80e0a33824382098fb96f67ab16a9f7', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kbs_sha', '20261127140000', '787354afeb3d741ce3d3cb7d4227ca7e', false),
    ('constraint:kraftstoff_beleg_stellvertretend.kraftstoff_beleg_stellvertretend_pkey', '20261127140000', '4c6419b3704337bbfe50f018842a9ad3', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_groesse_check', '20261127120000', 'aee320350fd569679fabcc246953125f', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_name_check', '20261127120000', '85d0b1948a70d3c7a3aa5fbd09e8fb76', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_pfad_check', '20261127120000', '15fb1a09cfc72d2cfa9a7f767b335a41', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_pfad_key', '20261127120000', '1db8d5e298de0c8e9ecb5f2053a35b3e', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_pkey', '20261127120000', '4c6419b3704337bbfe50f018842a9ad3', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_profil_id_fkey', '20261127120000', '260e5592346d9bacc284693c08415c89', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_tag_id_fkey', '20261127120000', 'ef12d4f7354a7e3151c3e9298b83ad3e', false),
    ('constraint:tagesbericht_anhaenge.tagesbericht_anhaenge_typ_check', '20261127120000', 'd09b43dafbd7afee8e0b78ae6ff76d39', false),
    ('constraint:tagesbericht_anhang_loeschauftraege.tagesbericht_anhang_loeschauftraege_bucket_check', '20261128150000', '5cb412eedc1244d49d9edf28a108768f', false),
    ('constraint:tagesbericht_anhang_loeschauftraege.tagesbericht_anhang_loeschauftraege_pkey', '20261128150000', '483da10ab3b74ed0cc01fba49eef6976', false),
    ('funktion:kraftstoff_beleg_abl_datei_halten()', '20261128180000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_abl_eigene_ids()', '20261128180000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_abl_ist_eigen(p_ma text, p_ids text[])', '20261128180000', '8abd9276f72c59fa0a46313f64b4b2fc', false),
    ('funktion:kraftstoff_beleg_abl_ts(p text)', '20261128180000', 'eaa1b00809f99e6d9393548bc7b8e554', false),
    ('funktion:kraftstoff_beleg_abl_unveraenderlich()', '20261128180000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_ablehnen_protokollieren(p_beleg_id text, p_grund text, p_kommentar text)', '20261128180000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_ablehnung_pruefen()', '20261128180000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_stellvertretend_protokollieren(p_aktion text, p_transaktion_id text, p_datei_id text, p_datei_name text, p_datei_groesse bigint, p_sha256 text, p_eingang text, p_begruendung text, p_eingang_am date, p_beleg_datum date, p_beleg_betrag numeric, p_liter numeric, p_abweichung_grund text)', '20261127140000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_stellvertretend_pruefen()', '20261127140000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_stv_datei_halten()', '20261127140000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_stv_eigene_ids()', '20261127140000', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:kraftstoff_beleg_stv_ist_eigen(p_ma text, p_ids text[])', '20261127140000', '8abd9276f72c59fa0a46313f64b4b2fc', false),
    ('funktion:kraftstoff_beleg_stv_unveraenderlich()', '20261127140000', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_teil_nachreichen(p_ob jsonb, p_nb jsonb)', '20261128400200', '7208b945b0615ce8e5ee6bdbd1184fe3', false),
    ('funktion:kraftstoff_beleg_teilannahme_protokollieren(p_beleg_id text, p_angenommen text[], p_betrag numeric, p_grund text, p_kommentar text)', '20261128400200', 'd235f472072d7970dc67f671f076b356', false),
    ('funktion:ln_ma_eingang_glocke_trg()', '20261128210000', '7208b945b0615ce8e5ee6bdbd1184fe3', true),
    ('funktion:lohn_umbenennen_empreinte_an()', '20261128250000', 'd235f472072d7970dc67f671f076b356', true),
    ('funktion:lohn_umbenennen_empreinte_passt(p_wert text)', '20261128250000', '7208b945b0615ce8e5ee6bdbd1184fe3', true),
    ('funktion:tagesbericht_anhaenge_lesen(p_profil uuid, p_von date, p_bis date)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_ablegbar(p_name text)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_an()', '20261127120000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_anmelden(p_datum date, p_name text, p_typ text, p_groesse bigint)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_archivieren(p_id uuid)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_bestaetigen(p_id uuid)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_json(p_id uuid)', '20261127120000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_konto()', '20261127120000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_lesbar(p_name text)', '20261127120000', 'e25af85586987f9109344a91c8962202', false),
    ('funktion:tagesbericht_anhang_loeschauftraege_holen(p_menge integer)', '20261128410000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_loeschauftraege_stand()', '20261128410000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_loeschauftrag_fehlschlag(p_bucket text, p_pfad text)', '20261128410000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_anhang_typ(p_name text, p_typ text)', '20261127120000', '703a166003f71c450bc5782cfa325ad6', false),
    ('funktion:tagesbericht_auto_erinnerung_1128(p_lauf text, p_heute date)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_erinnerung_an_1128()', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_erinnerung_nachziehen_1128()', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_glocke_1128(p_profil uuid, p_heute date, p_mit_heute boolean, p_senden boolean)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_offen_1128(p_profil uuid, p_heute date, p_mit_heute boolean)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_auto_tag_faellig_1128(p_profil uuid, p_tag date)', '20261128430000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_schreibt(p_profil uuid)', '20261127110000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:tagesbericht_zuordnung_ohne_gf()', '20261127110000', '9616c78b4be0dfc2ae88f778b7cf96ef', false),
    ('funktion:urlaub_hausfeiertage_lesen()', '20261128420000', 'd235f472072d7970dc67f671f076b356', true),
    ('index:kba_am_idx', '20261128180000', 'b107eb64f55e6d1dcb7ddd56e924acab', false),
    ('index:kba_datei_idx', '20261128180000', '9a970263034270ccec95c8ce1ad3bcd4', false),
    ('index:kba_einmal_je_einreichung', '20261128180000', '3e7a0bfe7aa19bdae1d5b23210b4614c', false),
    ('index:kba_transaktion_idx', '20261128180000', '3557bd509532d4b7eba2c8927a15daf2', false),
    ('index:kbs_am_idx', '20261127140000', '702b4feba43920d3533f8e0e3239fba5', false),
    ('index:kbs_datei_idx', '20261127140000', '254c2e6834e0ba08c946ee47a17f4ba6', false),
    ('index:kbs_ersetzt_idx', '20261127140000', '233c703cc6882f815e74799b38af9558', false),
    ('index:kbs_transaktion_idx', '20261127140000', '6502005016c6d7d1ddfce5311685d09e', false),
    ('index:kraftstoff_beleg_ablehnung_pkey', '20261128180000', 'e0ff8fda7a7ded9e462620eb51dbd5ef', false),
    ('index:kraftstoff_beleg_stellvertretend_pkey', '20261127140000', '6bb88ea65c1ef45871e140726e59eb24', false),
    ('index:tagesbericht_anhaenge_pfad_key', '20261127120000', 'a7be23201efeac7ac76c34c45fd32fd0', false),
    ('index:tagesbericht_anhaenge_pkey', '20261127120000', 'a38238578c1b3a7cc5d68e70dd96e2a9', false),
    ('index:tagesbericht_anhaenge_profil_datum_idx', '20261127120000', '8b3c43530d5e7fb55aa9df6aa95d993d', false),
    ('index:tagesbericht_anhaenge_tag_idx', '20261127120000', '4e1017b6bc271cedc8db5399eccd9a1f', false),
    ('index:tagesbericht_anhang_loeschauftraege_pkey', '20261128150000', 'd5d56ba9350e2499a0611db58499991a', false),
    ('koerper:app_state_a22_name_ok(p_name text)', '20261128090000', '95b77147fc1cbb2a84f5536504e86fce', false),
    ('koerper:app_state_ma_fahrgem_sicht(p_wert jsonb, p_id text, p_name text)', '20261128270000', 'd6840521d8195243a6f52af0607f2c20', false),
    ('koerper:app_state_ma_fahrt_sicht(p_wert jsonb, p_id text, p_name text)', '20261128270000', '344fd0ae065a34463ffbf3d714b51103', false),
    ('koerper:app_state_ma_fg_probleme_sicht(p_wert jsonb, p_id text, p_name text)', '20261128270000', 'ee797b419d235bd27eac5efa8788e52d', false),
    ('koerper:app_state_ma_stammdaten_fremd_ohne(p_wert jsonb, p_id text)', '20261128260000', 'b9027e4ff5c578fdfeb61c44ebb28a02', true),
    ('koerper:bestaetigung_offen(p_jetzt timestamp with time zone, p_wa jsonb, p_conf2 jsonb, p_conf jsonb)', '20261128230000', '963ea45689ffddf2870993e0facec105', false),
    ('koerper:kraftstoff_beleg_abl_datei_halten()', '20261128400200', 'd61e85e2319e73c0e80f7b87ef18f7e4', false),
    ('koerper:kraftstoff_beleg_abl_eigene_ids()', '20261128180000', 'e23850ab492ae51f6dec876aec8c2402', false),
    ('koerper:kraftstoff_beleg_abl_ist_eigen(p_ma text, p_ids text[])', '20261128180000', '8975f6b7fc4aab11a0e9ba6a071601bb', false),
    ('koerper:kraftstoff_beleg_abl_ts(p text)', '20261128180000', 'a321483e08ea29b44623458e78c5f25f', false),
    ('koerper:kraftstoff_beleg_abl_unveraenderlich()', '20261128180000', 'a78b0081f88e070f4b0b385952f8f558', false),
    ('koerper:kraftstoff_beleg_ablehnen_protokollieren(p_beleg_id text, p_grund text, p_kommentar text)', '20261128180000', 'd9c82256904e7b98179bb88386b279b5', false),
    ('koerper:kraftstoff_beleg_ablehnung_pruefen()', '20261128400200', 'd8564defd4b21df2219202ed4458a40b', false),
    ('koerper:kraftstoff_beleg_geldfelder_pruefen(p_alt jsonb, p_neu jsonb)', '20261128400200', 'fe78181f10e260f14733b7a9f7b7965c', false),
    ('koerper:kraftstoff_beleg_stellvertretend_protokollieren(p_aktion text, p_transaktion_id text, p_datei_id text, p_datei_name text, p_datei_groesse bigint, p_sha256 text, p_eingang text, p_begruendung text, p_eingang_am date, p_beleg_datum date, p_beleg_betrag numeric, p_liter numeric, p_abweichung_grund text)', '20261127150000', 'df4e88f9ef444ce830fe40c91dec31fa', false),
    ('koerper:kraftstoff_beleg_stellvertretend_pruefen()', '20261127140000', 'd107bb01027795f3616e1f7ddcce79dc', false),
    ('koerper:kraftstoff_beleg_stv_datei_halten()', '20261127140000', '62265e21b2c4ce171b5341ac58b7d318', false),
    ('koerper:kraftstoff_beleg_stv_eigene_ids()', '20261127140000', 'e23850ab492ae51f6dec876aec8c2402', false),
    ('koerper:kraftstoff_beleg_stv_ist_eigen(p_ma text, p_ids text[])', '20261127140000', '8975f6b7fc4aab11a0e9ba6a071601bb', false),
    ('koerper:kraftstoff_beleg_stv_unveraenderlich()', '20261127140000', 'cf7491d8289f30ac3e76fd1f0307ef04', false),
    ('koerper:kraftstoff_beleg_teil_nachreichen(p_ob jsonb, p_nb jsonb)', '20261128400200', '1e903e7b28622bc36c81c8c5c270627e', false),
    ('koerper:kraftstoff_beleg_teilannahme_protokollieren(p_beleg_id text, p_angenommen text[], p_betrag numeric, p_grund text, p_kommentar text)', '20261128400200', 'a275c709cdbc4f3859dfa71efdc6d895', false),
    ('koerper:ln_ma_eingang_glocke_trg()', '20261128412000', '8f5b50d0caba8fdff94362393f3025cc', true),
    ('koerper:lohn_freigabe_monat_garde()', '20261128250000', '52d42293ad2c6ab9d041c113b4265722', true),
    ('koerper:lohn_monat_antraege_garde()', '20261128250000', 'c47bc732a97a60c332c601cdf5dc9ae6', true),
    ('koerper:lohn_monat_conf2_ds_garde()', '20261128250000', 'd232c016d858f3f72cf28a8bab4f0281', true),
    ('koerper:lohn_umbenennen_empreinte_an()', '20261128250000', 'ca4cc8a6181a2b37b7bc587e8fa75c1f', true),
    ('koerper:lohn_umbenennen_empreinte_passt(p_wert text)', '20261128250000', 'ba0511668d034b0261c282b4f625567b', true),
    ('koerper:lohndroits_kraftstoff_konto_garde()', '20261128400200', '049a451612c7ae89372a8336ba1fddfa', true),
    ('koerper:material_uebergabe_beantworten(p_id text, p_neu jsonb, p_dazu jsonb, p_audit jsonb)', '20261128280000', '0f7828a8de9c9ebb4724abb5b2de85c3', false),
    ('koerper:mitarbeiter_umbenennen(p_mitarbeiter_id text, p_alt text, p_neu text)', '20261128250000', '73c36e3e2a1d4b37fd4d9d1dd3927ac5', true),
    ('koerper:tagesbericht_anhaenge_lesen(p_profil uuid, p_von date, p_bis date)', '20261127120000', '6940bbca745e409a78a5618ab7a058f2', false),
    ('koerper:tagesbericht_anhang_ablegbar(p_name text)', '20261127120000', 'afc9881c3fa6ea7ab591abafb4875ee8', false),
    ('koerper:tagesbericht_anhang_an()', '20261127120000', 'c30a44fdba18cb038327daa3e48ebab8', false),
    ('koerper:tagesbericht_anhang_anmelden(p_datum date, p_name text, p_typ text, p_groesse bigint)', '20261127120000', '31cb823c7aad803f5060c0efc8a1eaa2', false),
    ('koerper:tagesbericht_anhang_archivieren(p_id uuid)', '20261128411000', '14182e58b1d904b01a916eb5e7f0c4bb', false),
    ('koerper:tagesbericht_anhang_bestaetigen(p_id uuid)', '20261127120000', 'bdee2cf4cde4c93263a8cd4ed9573050', false),
    ('koerper:tagesbericht_anhang_json(p_id uuid)', '20261127120000', 'dee6533be9d0fe80aaf95c060d343f88', false),
    ('koerper:tagesbericht_anhang_konto()', '20261127120000', 'cf8d2de3c47f17fec3722f499280f54d', false),
    ('koerper:tagesbericht_anhang_lesbar(p_name text)', '20261127120000', 'c2ef85f55598ff86576984ed96140c2a', false),
    ('koerper:tagesbericht_anhang_loeschauftraege_holen(p_menge integer)', '20261128410000', '445948bab7ad815bbb589dc9346ceec1', false),
    ('koerper:tagesbericht_anhang_loeschauftraege_stand()', '20261128410000', '159bdb7f20417ddff011807e2d53d5df', false),
    ('koerper:tagesbericht_anhang_loeschauftrag_fehlschlag(p_bucket text, p_pfad text)', '20261128410000', '4943d7215ccadbbae9f118c2a528a5a4', false),
    ('koerper:tagesbericht_anhang_typ(p_name text, p_typ text)', '20261127120000', 'bd8ae4b5d210f014e1755e9a9305ace5', false),
    ('koerper:tagesbericht_auto_erinnerung_1128(p_lauf text, p_heute date)', '20261128430000', '1980c51f4d9e2218a38273b810aed997', false),
    ('koerper:tagesbericht_auto_erinnerung_an_1128()', '20261128430000', 'cd68c3732d9c3db7c598a25d250343e9', false),
    ('koerper:tagesbericht_auto_erinnerung_nachziehen_1128()', '20261128430000', '29d85b18b8a29e57bd463fc477738a8b', false),
    ('koerper:tagesbericht_auto_glocke_1128(p_profil uuid, p_heute date, p_mit_heute boolean, p_senden boolean)', '20261128430000', '9181964e3421ad01c7b695bf570290dd', false),
    ('koerper:tagesbericht_auto_offen_1128(p_profil uuid, p_heute date, p_mit_heute boolean)', '20261128430000', '9b7c75c424838fbf435614be7aa17b02', false),
    ('koerper:tagesbericht_auto_tag_faellig_1128(p_profil uuid, p_tag date)', '20261128430000', 'df364666f745b8faea218159c8aab0d3', false),
    ('koerper:tagesbericht_schreibt(p_profil uuid)', '20261127110000', '3c86bc95020c428b504145d976990244', false),
    ('koerper:tagesbericht_zuordnung_ohne_gf()', '20261128110000', '85a0be8741368fa3df0c895b65dad589', false),
    ('koerper:urlaub_hausfeiertage_lesen()', '20261128420000', '717caaacefe447e87b8acccbf0c111ed', true),
    ('koerper:zeitbefund_abrechnung_nur_lohn_garde()', '20261128250000', '6e1b0ecffd0e7a8492842975f2ae3b9f', true),
    ('policy:kraftstoff_beleg_ablehnung.kba_select', '20261128180000', '4ba1ecab7f6a4660ce4df2e76373ae1b', false),
    ('policy:kraftstoff_beleg_stellvertretend.kbs_select', '20261127140000', 'b51a857f5c6cdc0bf7dfebcabfd32d20', false),
    ('recht:kraftstoff_beleg_ablehnung anon', '20261128180000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:kraftstoff_beleg_ablehnung authenticated', '20261128180000', '63225f19fccb18e7c709f1fa11bc738e', false),
    ('recht:kraftstoff_beleg_ablehnung service_role', '20261128180000', 'b4008b34b7b3db1404361617247524af', false),
    ('recht:kraftstoff_beleg_stellvertretend anon', '20261127140000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:kraftstoff_beleg_stellvertretend authenticated', '20261127140000', '63225f19fccb18e7c709f1fa11bc738e', false),
    ('recht:kraftstoff_beleg_stellvertretend service_role', '20261127140000', 'b4008b34b7b3db1404361617247524af', false),
    ('recht:tagesbericht_anhaenge anon', '20261127120000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhaenge authenticated', '20261127120000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhaenge service_role', '20261127120000', 'b4008b34b7b3db1404361617247524af', false),
    ('recht:tagesbericht_anhang_loeschauftraege anon', '20261128150000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhang_loeschauftraege authenticated', '20261128150000', '336d5ebc5436534e61d16e63ddfca327', false),
    ('recht:tagesbericht_anhang_loeschauftraege service_role', '20261128150000', 'a5b255892a7f0819dfb2954a01bc6e56', false),
    ('spalte:kraftstoff_beleg_ablehnung.akteur', '20261128180000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_ablehnung.akteur_rolle', '20261128180000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_ablehnung.am', '20261128180000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:kraftstoff_beleg_ablehnung.beleg_betrag', '20261128180000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_ablehnung.beleg_eingereicht_am', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.beleg_id', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.datei_ids', '20261128180000', 'e674f8d03c0f4dcf8565b4201b4af09c', false),
    ('spalte:kraftstoff_beleg_ablehnung.grund', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.id', '20261128180000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_ablehnung.kommentar', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.mitarbeiter_id', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.sha256', '20261128180000', 'e674f8d03c0f4dcf8565b4201b4af09c', false),
    ('spalte:kraftstoff_beleg_ablehnung.teilannahme', '20261128400200', 'cd8a1292080b231b3e9a85d440b02023', false),
    ('spalte:kraftstoff_beleg_ablehnung.transaktion_id', '20261128180000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_ablehnung.verbucht_differenz', '20261128180000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_ablehnung.vorher', '20261128180000', 'cd8a1292080b231b3e9a85d440b02023', false),
    ('spalte:kraftstoff_beleg_stellvertretend.abweichung', '20261127140000', 'ab7bc61d83e875646721d8aee4103e6a', false),
    ('spalte:kraftstoff_beleg_stellvertretend.abweichung_grund', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.akteur', '20261127140000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_stellvertretend.akteur_rolle', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.aktion', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.am', '20261127140000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:kraftstoff_beleg_stellvertretend.begruendung', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.beleg_betrag', '20261127140000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_stellvertretend.beleg_datum', '20261127140000', '5fc732311905cb27e82d67f4f6511f7f', false),
    ('spalte:kraftstoff_beleg_stellvertretend.beleg_id', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_groesse', '20261127140000', '428fda282c5955ae90508b5edf6812cf', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_id', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_name', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.datei_typ', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.eingang', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.eingang_am', '20261127140000', '5fc732311905cb27e82d67f4f6511f7f', false),
    ('spalte:kraftstoff_beleg_stellvertretend.ersetzt_datei_ids', '20261127140000', 'e674f8d03c0f4dcf8565b4201b4af09c', false),
    ('spalte:kraftstoff_beleg_stellvertretend.id', '20261127140000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:kraftstoff_beleg_stellvertretend.liter', '20261127140000', '47b20f2f44b400e410ddca4c445d7309', false),
    ('spalte:kraftstoff_beleg_stellvertretend.mitarbeiter_id', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.plausi', '20261127140000', '0be381230b821e4b90c3ca78fd18b8d3', false),
    ('spalte:kraftstoff_beleg_stellvertretend.sha256', '20261127140000', '1cb251ec0d568de6a929b520c4aed8d1', false),
    ('spalte:kraftstoff_beleg_stellvertretend.transaktion_id', '20261127140000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:kraftstoff_beleg_stellvertretend.vorher', '20261127140000', 'cd8a1292080b231b3e9a85d440b02023', false),
    ('spalte:tagesbericht_anhaenge.archiviert_am', '20261127120000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhaenge.archiviert_von', '20261127120000', 'ef7c876f00f3acddd00fa671f52d0b1f', false),
    ('spalte:tagesbericht_anhaenge.datum', '20261127120000', 'f0da986b78ddf6af96847e477424beab', false),
    ('spalte:tagesbericht_anhaenge.erstellt_am', '20261127120000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:tagesbericht_anhaenge.erstellt_von', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.groesse', '20261127120000', '42206a0bf2c326f3ccda297d5d241e92', false),
    ('spalte:tagesbericht_anhaenge.hochgeladen_am', '20261127120000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhaenge.id', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.name', '20261127120000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhaenge.pfad', '20261127120000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhaenge.profil_id', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.tag_id', '20261127120000', '2883950085bee29eee69919eb4f29298', false),
    ('spalte:tagesbericht_anhaenge.typ', '20261127120000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.beiseite_am', '20261128410000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.bucket', '20261128150000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.eingereiht_am', '20261128150000', 'eb6aace97262f9b3f72cb0710d606e2c', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.groesse', '20261128150000', '428fda282c5955ae90508b5edf6812cf', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.letzter_versuch', '20261128410000', '78a4814f9534f1fcc5c04078c5611170', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.pfad', '20261128150000', 'f2a89b9bd5d5be30beb6363c77fcf81e', false),
    ('spalte:tagesbericht_anhang_loeschauftraege.versuche', '20261128410000', 'd84e2b632e0eabfc20069962150b1802', false),
    ('tabelle:kraftstoff_beleg_ablehnung', '20261128180000', 'd98248b34e3713bc8c1fa8b54bf08470', false),
    ('tabelle:kraftstoff_beleg_stellvertretend', '20261127140000', 'd98248b34e3713bc8c1fa8b54bf08470', false),
    ('tabelle:tagesbericht_anhaenge', '20261127120000', '48f7fd2fa04d356c38d9348c87d46b55', false),
    ('tabelle:tagesbericht_anhang_loeschauftraege', '20261128150000', '48f7fd2fa04d356c38d9348c87d46b55', false),
    ('trigger:app_state.trg_13_datei_beleg_ablehnung', '20261128180000', '9cb5dcf2ad452e8a951d13f8b60ed854', false),
    ('trigger:app_state.trg_13_datei_beleg_ablehnung_del', '20261128180000', '6e7b787d56ff558464f3978abac1ca55', false),
    ('trigger:app_state.trg_13_datei_beleg_stellvertretend', '20261127140000', '79ed9d07553d97958bc5a768b43a0f6e', false),
    ('trigger:app_state.trg_13_datei_beleg_stellvertretend_del', '20261127140000', '222e99b7f53d59ff9ac1c2a02aeac524', false),
    ('trigger:app_state.trg_13_fuelreq_beleg_ablehnung', '20261128180000', '025de98be1e667d27f099193fd595ca7', false),
    ('trigger:app_state.trg_13_fuelreq_beleg_stellvertretend', '20261127140000', 'e2d6dd302d98352ccc8a583e2f81f61a', false),
    ('trigger:app_state.trg_97_ln_ma_eingang_glocke', '20261128210000', '8db9482585c1fd505fec0f2eda6e959e', true),
    ('trigger:dokumente_wache_probe.probe_trg_13_datei_beleg_ablehnung', '20261128180000', '27a5d714214e95e08dc82bd31bff06b5', false),
    ('trigger:dokumente_wache_probe.probe_trg_13_datei_beleg_stellvertretend', '20261127140000', '7a708d67681e145e94601e944f6b7087', false),
    ('trigger:dokumente_wache_probe.probe_trg_13_fuelreq_beleg_ablehnung', '20261128180000', '35c68665591d31ecc7af95ae51090217', false),
    ('trigger:dokumente_wache_probe.probe_trg_13_fuelreq_beleg_stellvertretend', '20261127140000', '83570ef4cb41e4e5116dce8e03205d1c', false),
    ('trigger:kraftstoff_beleg_ablehnung.trg_kba_kein_truncate', '20261128180000', '088d7db90c4ff0627223c1c3a30d3630', false),
    ('trigger:kraftstoff_beleg_ablehnung.trg_kba_unveraenderlich', '20261128180000', '5b37af5256d12f2a35efbd5f47364050', false),
    ('trigger:kraftstoff_beleg_stellvertretend.trg_kbs_kein_truncate', '20261127140000', 'd2d56f777d01bd330bb9a2ce1a78bd0c', false),
    ('trigger:kraftstoff_beleg_stellvertretend.trg_kbs_unveraenderlich', '20261127140000', '55e8f99b2e5b0f5b1185963311aec663', false),
    ('trigger:tagesbericht_eintraege.tagesbericht_eintraege_auto_erinnerung_1128', '20261128430000', 'a227453cf0490943f120862b85cf80af', false),
    ('trigger:tagesbericht_tage.tagesbericht_tage_auto_erinnerung_1128', '20261128430000', 'c12b4595f42f87dc0008f47145d78f0b', false),
    ('trigger:tagesbericht_zuordnungen.tagesbericht_zuordnung_ohne_gf', '20261128110000', '5f4d8749f5102dbd9ec73390d3baee06', false)
), ist as (
  select x.s || ':' || x.k as id, md5(x.v) as ist_md5
    from (with rel as (
  select c.oid, c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.reloptions
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p','v','m') and not c.relispartition
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
), fn as (
  select p.oid, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig, p.prosecdef,
         p.proconfig, p.prosrc, p.prokind
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
), privs(p) as (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'))
select 'tabelle'::text as s, relname::text as k,
       relkind::text || ' rls=' || relrowsecurity || ' force=' || relforcerowsecurity
       || ' opt=' || coalesce((select string_agg(o, ',' order by o) from unnest(reloptions) o), '') as v
  from rel
union all
select 'spalte', r.relname || '.' || a.attname,
       format_type(a.atttypid, a.atttypmod) || case when a.attnotnull then ' not null' else '' end
  from rel r join pg_attribute a on a.attrelid = r.oid where a.attnum > 0 and not a.attisdropped
union all
select 'recht', r.relname || ' ' || rol,
       coalesce((select string_agg(p, ',' order by p) from privs where has_table_privilege(rol, r.oid, p)), '-')
  from rel r cross join unnest(array['anon','authenticated','service_role']) rol
union all
select 'spaltenrecht', r.relname || '.' || a.attname || ' ' || pg_get_userbyid(x.grantee),
       string_agg(x.privilege_type, ',' order by x.privilege_type)
  from rel r join pg_attribute a on a.attrelid = r.oid and a.attacl is not null
  cross join lateral aclexplode(a.attacl) x
  where pg_get_userbyid(x.grantee) in ('anon','authenticated','service_role') or x.grantee = 0
  group by 1, 2
union all
select 'funktion', f.sig,
       f.prokind::text || ' definer=' || f.prosecdef
       || ' config=' || coalesce(array_to_string(f.proconfig, ';'), '')
       || ' exec=' || coalesce((select string_agg(rol, ',' order by rol) from unnest(array['anon','authenticated','service_role']) rol
                                 where has_function_privilege(rol, f.oid, 'EXECUTE')), '-')
       || ' public=' || exists (select 1 from pg_proc p2 cross join lateral aclexplode(coalesce(p2.proacl, acldefault('f', p2.proowner))) x
                                 where p2.oid = f.oid and x.grantee = 0 and x.privilege_type = 'EXECUTE')
  from fn f
union all
select 'koerper', f.sig, md5(regexp_replace(f.prosrc, '\s+', ' ', 'g')) from fn f
union all
select 'policy', tablename || '.' || policyname,
       cmd || ' ' || permissive || ' ' || array_to_string(roles, ',') || ' using=' || coalesce(qual, '')
       || ' check=' || coalesce(with_check, '')
  from pg_policies where schemaname = 'public'
union all
select 'view', r.relname, md5(regexp_replace(pg_get_viewdef(r.oid, true), '\s+', ' ', 'g'))
  from rel r where r.relkind in ('v','m')
union all
select 'index', i.relname, regexp_replace(pg_get_indexdef(i.oid), '\s+', ' ', 'g')
  from rel r join pg_index x on x.indrelid = r.oid join pg_class i on i.oid = x.indexrelid
union all
select 'trigger', r.relname || '.' || t.tgname, regexp_replace(pg_get_triggerdef(t.oid), '\s+', ' ', 'g')
  from rel r join pg_trigger t on t.tgrelid = r.oid where not t.tgisinternal
union all
select 'constraint', r.relname || '.' || c.conname, regexp_replace(pg_get_constraintdef(c.oid), '\s+', ' ', 'g')
  from rel r join pg_constraint c on c.conrelid = r.oid where c.contype <> 'n'  -- PG18 : NOT NULL déjà dans spalte
union all
select 'enum', t.typname, string_agg(e.enumlabel, ',' order by e.enumsortorder)
  from pg_type t join pg_namespace n on n.oid = t.typnamespace join pg_enum e on e.enumtypid = t.oid
  where n.nspname = 'public' group by t.typname
    ) x
)
select e.version, split_part(e.id, ':', 1) as sektion, case when e.paie then '(paie)' else substr(e.id, strpos(e.id, ':') + 1) end as objekt
  from erwartet e join ist i on i.id = e.id
 where i.ist_md5 <> e.soll_md5
   and e.version in (select r.version::text from supabase_migrations.schema_migrations r)
 order by 1, 2, 3;

rollback;
