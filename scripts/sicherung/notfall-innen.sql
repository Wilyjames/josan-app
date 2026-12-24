-- =============================================================================
-- G1 (24.12.2026) · REMETTRE LA BASE À PARTIR D'UNE PHOTO DE NUIT (la base existe encore, ses données sont perdues ou abîmées).
-- À jouer dans l'éditeur SQL de Supabase, rôle postgres. UNE transaction : un refus, et rien n'est changé.
--   1. la photo : select id, erstellt_am, ausgelassen from public.sicherungen where art = 'taeglich' and geleert_am is null order by erstellt_am desc;
--   2. mettre son id, et l'adresse e-mail de la personne qui remet (son compte porte « config.write »), dans les deux lignes marquées ◀ ;
--   3. jouer tout le fichier ; le dernier tableau doit être VIDE (chaque ligne nomme ce qui diffère encore de la photo).
-- ATTENTION : tout ce qui a été saisi après la photo est remplacé. L'état du moment est gardé d'abord (étape 0).
-- Un mois clos ou une Lohnfreigabe d'après la photo : la fonction le dit et s'arrête ; écrire 'ja' à la troisième ligne ◀ seulement avec le oui du propriétaire.
-- Ne revient pas par ce chemin : le journal d'avant (event_log ; il est dans la copie extérieure), les comptes de connexion (konten-zurueck.sql).
-- =============================================================================
begin;
set local statement_timeout = 0;
select set_config('josan.g1_foto', '00000000-0000-0000-0000-000000000000', true);   -- ◀ id de la photo
select set_config('josan.g1_wer',  'adresse@der.person', true);                     -- ◀ qui remet
select set_config('josan.g1_monate_oeffnen', 'nein', true);                         -- ◀ 'ja' : seulement avec le oui du propriétaire

-- ⓪ l'état du moment, gardé dans une photo « vor_wiederherstellung » (même tout vide, elle dit ce qui était là)
do $g1$
declare v_id uuid;
begin
  insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt)
  values ('vor_wiederherstellung', 'real', 'server', 'notfall-innen.sql', 'Stand vor dem Zurückholen aus ' || current_setting('josan.g1_foto'), '{}'::jsonb) returning id into v_id;
  perform public.sicherung_tabellen_schreiben_schlank(v_id), public.sicherung_kv_schreiben(v_id), public.sicherung_einstellungen_schreiben(v_id);
end $g1$;

-- ① comptes, droits, réglages : sans eux, personne n'a le droit de remettre les tables
select count(*) as einstellungen from public.wiederherstellung_abgleich(current_setting('josan.g1_foto')::uuid, null, false);

-- ② les tables de saisie, au nom de la personne nommée, avec toutes leurs gardes
do $g1$
declare v_wer uuid;
begin
  select p.id into v_wer from public.profiles p where lower(p.email) = lower(current_setting('josan.g1_wer')) and p.aktiv;
  if v_wer is null then raise exception 'Kein aktives Konto mit dieser Adresse in der Sicherung'; end if;
  perform set_config('request.jwt.claim.sub', v_wer::text, true), set_config('request.jwt.claims', json_build_object('sub', v_wer, 'role', 'authenticated')::text, true);
  perform public.wiederherstellung_tabellen(current_setting('josan.g1_foto')::uuid, current_setting('josan.g1_monate_oeffnen') = 'ja');
  -- ③ l'ancien magasin (LN, Projekte, Lohn, Stammdaten, Nachrichten, Dokumente)
  perform public.kv_zeilen_domaene_index_neu();
  perform count(*) from public.wiederherstellung_kv(current_setting('josan.g1_foto')::uuid,
    (select array_agg(k) from public.sicherung_kv s, jsonb_object_keys(s.verzeichnis) k where s.sicherung_id = current_setting('josan.g1_foto')::uuid), false);
  -- ④ les copies par ligne de cet ancien magasin, que l'app lit : rebâties depuis lui
  perform public.kv_zeilen_rueckfuellen(d.domaene, true), public.kv_zeilen_form_rueckfuellen(d.domaene) from public.kv_zeilen_domaenen d;
end $g1$;

-- ⑤ les déclencheurs ont pu changer « geändert am / von » : ramener à la photo exacte, puis montrer ce qui diffère encore
select count(*) as abgeglichen from public.wiederherstellung_abgleich(current_setting('josan.g1_foto')::uuid, null, false);
create temp table g1_rest on commit drop as
  select tabelle as was, format('fehlt %s, anders %s', fehlt, anders) as stand from public.wiederherstellung_abgleich(current_setting('josan.g1_foto')::uuid) where fehlt + anders > 0 or foto is null
  union all select schluessel, stand from public.wiederherstellung_kv(current_setting('josan.g1_foto')::uuid) where stand <> 'gleich';
select * from g1_rest order by 1;
commit;
