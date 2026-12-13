-- =============================================================================
-- 20261213110000 · ZWILLING — LE CATALOGUE DÉCIDE AUSSI DES CLOCHES, DES ÉVÉNEMENTS ET DE L'ABSENCE APPROUVÉE
-- (Z1, correctif après l'audit, ch. 10 « Qui reçoit quoi », 13.12.2026 ; clé zwilling:katalog_ueberall_1213).
-- Fiche : docs/schalter/zwilling-katalog-ueberall-1213.md. Inverse : supabase/rollback/20261213110000_…_inverse.sql.
--
-- ADDITIF :
--   ① le contrôle de zwilling_anker.art s'ÉLARGIT à « glocke » et « ereignis » (aucune ligne touchée) ;
--   ② les rattachements des cloches et des événements (bloc engendré par scripts/zwilling/katalog-ueberall-sql.mjs depuis
--      src/modules/zwillingRegler/anker.js) entrent par « on conflict do nothing » : rien n'est réécrit ;
--   ③ zwilling_abwesenheit_zeitraeume() — les absences APPROUVÉES de l'Abwesenheit (state:antraege, statut « genehmigt »,
--      non archivées) d'un compte du bureau : elle ne rend QUE (konto, von, bis). Ni le type (Urlaub, Krank…), ni le
--      motif, ni le nom, ni une pièce ne sortent. Aucune table de paie n'est lue ;
--   ④ zwilling_konto_abwesend : clé allumée, une absence approuvée compte comme la fenêtre d'absence du Tagesbericht ;
--   ⑤ zwilling_glocke_ziele(ids) — pour une cloche rattachée, les destinataires du jour (règle de zwilling_verteilung :
--      les profils de la ligne, et la Vertretung d'un profil dont tous les comptes sont absents), par le PROFIL PRINCIPAL
--      seul (drole, jamais l'addition des droles). Tout compte actif ; le Mitarbeiter ne reçoit que des noms de profil ;
--   ⑥ zwilling_ereignis_profile : clé allumée, un événement rattaché va aux profils de SA ligne (étape 8 allumée : à eux
--      seuls ; sinon en plus de ceux d'hier). Krankmeldung et Arbeitsunfall gardent leurs profils d'hier.
-- AUS (clé absente ou ≠ « an ») : ③ ne rend rien, ④ et ⑥ rendent ce qu'ils rendaient hier, ⑤ répond 55000.
-- Aucune ligne du catalogue n'est modifiée, aucun choix de la propriétaire (eig). Rien n'est jamais effacé.
-- =============================================================================

-- ① le contrôle élargi --------------------------------------------------------------------------------------------------
alter table public.zwilling_anker drop constraint if exists zwilling_anker_art_check;
alter table public.zwilling_anker add constraint zwilling_anker_art_check
  check (art in ('regel', 'signal', 'modell', 'kette', 'glocke', 'ereignis'));

-- ② les rattachements (engendrés ; ne pas éditer le bloc à la main) ------------------------------------------------------
insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
select a ->> 'art', a ->> 'element', a ->> 'id', coalesce((a ->> 'sicher')::boolean, true), coalesce(a ->> 'notiz', '')
  from jsonb_array_elements($ueberall$[{"art":"glocke","element":"schicht_zuweisung","id":"38de7e7293","sicher":true,"notiz":""},{"art":"glocke","element":"schicht_aenderung","id":"bc9823b18c","sicher":true,"notiz":""},{"art":"glocke","element":"schicht_bestaetigung","id":"aa4003cf24","sicher":true,"notiz":""},{"art":"glocke","element":"baustelle_storniert","id":"9dbe24d7c3","sicher":true,"notiz":""},{"art":"glocke","element":"ma_notfall","id":"c69d08f18e","sicher":true,"notiz":""},{"art":"glocke","element":"ma_problem","id":"9daa4470ca","sicher":true,"notiz":""},{"art":"glocke","element":"ma_absage","id":"b7217b8fa2","sicher":true,"notiz":""},{"art":"glocke","element":"zuweisung_status","id":"54975b12ae","sicher":true,"notiz":""},{"art":"glocke","element":"schicht_problem","id":"75642fe64f","sicher":true,"notiz":""},{"art":"glocke","element":"abwesenheit_konflikt","id":"34b3179b49","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"antrag_neu","id":"898a1efe13","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"antrag_rueckfrage","id":"2d47a2ca95","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"tausch_anfrage","id":"ec14a51619","sicher":true,"notiz":""},{"art":"glocke","element":"tausch_entscheiden","id":"e233846f56","sicher":true,"notiz":""},{"art":"glocke","element":"tausch_umsetzen","id":"1c2b7bf9ee","sicher":true,"notiz":""},{"art":"glocke","element":"einsatz_freigabe_neu_offen","id":"d08a2b3951","sicher":true,"notiz":""},{"art":"glocke","element":"au_eingegangen","id":"9b92d3eb62","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"au_fehlt","id":"4750d435aa","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"arbeitsunfall","id":"5d9da7680f","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"dokument_ablauf","id":"c338194794","sicher":true,"notiz":""},{"art":"glocke","element":"dokument_ungueltig","id":"726b77cf92","sicher":true,"notiz":""},{"art":"glocke","element":"dokument_unklar","id":"726b77cf92","sicher":true,"notiz":""},{"art":"glocke","element":"unterlage_angefordert","id":"efd40e428f","sicher":true,"notiz":""},{"art":"glocke","element":"nachweis_eingereicht","id":"79d494a15d","sicher":true,"notiz":""},{"art":"glocke","element":"fahrgemeinschaft_adresse_pruefen","id":"a12158f79f","sicher":true,"notiz":""},{"art":"glocke","element":"ln_angefordert","id":"98c01b8848","sicher":true,"notiz":""},{"art":"glocke","element":"ln_abgelehnt","id":"a20c807223","sicher":true,"notiz":""},{"art":"glocke","element":"ln_in_korrektur","id":"c75c440733","sicher":true,"notiz":""},{"art":"glocke","element":"ln_unterschrift_angefordert","id":"da728573da","sicher":true,"notiz":""},{"art":"glocke","element":"ln_eskalation","id":"73e4e766a6","sicher":true,"notiz":""},{"art":"glocke","element":"ln_abgelehnt_eskalation","id":"c3ae3c6551","sicher":true,"notiz":""},{"art":"glocke","element":"ln_abrechenbar","id":"b7d4313311","sicher":true,"notiz":""},{"art":"glocke","element":"ln_klaerung","id":"3c93cb4dab","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"ln_aktualisieren","id":"55c2a6f52c","sicher":true,"notiz":""},{"art":"glocke","element":"ln_sakra_geaendert","id":"9543fa9929","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"ln_unterwegs_reexamen","id":"88c6b88266","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"dokument_unterschrieben","id":"feb880dfda","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"ln_phase","id":"d4eaf4ebf4","sicher":true,"notiz":""},{"art":"glocke","element":"nachtrag_abrechenbar","id":"a833080193","sicher":true,"notiz":""},{"art":"glocke","element":"kraftstoff_anfrage","id":"07448118fc","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_eingereicht","id":"7fee3b0a73","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_ergaenzt","id":"b89e3af32e","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_doppelt","id":"e02fe9c4e6","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_verloren_gemeldet","id":"0268471aeb","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_mahnung","id":"d7b2ddb11b","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_fehlt","id":"222112907f","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_abgelehnt","id":"6b13c026a0","sicher":true,"notiz":""},{"art":"glocke","element":"tankbeleg_doppelt_freigegeben","id":"db0a1f9d1b","sicher":true,"notiz":""},{"art":"glocke","element":"kraftstoff_nachricht","id":"456a805448","sicher":true,"notiz":""},{"art":"glocke","element":"kraftstoff_rueckzahlung","id":"f75e2af196","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"kraftstoff_lohnabzug","id":"4446ee4961","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"kraftstoff_lohnabzug_verschoben","id":"3676a82be6","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"kraftstoff_freigabe","id":"2941e64148","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"kraftstoff_ueber_schaetzung","id":"f7c8db48aa","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"fahrgemeinschaft_kraftstoff_konflikt","id":"e291e8918a","sicher":true,"notiz":""},{"art":"glocke","element":"fuhrpark_lohnabzug","id":"d71cf5ce5b","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"austritt_lohn_schluss","id":"5d79a3835e","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"lohn_klaerung","id":"734f89fed0","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"zeit_meldung_folge","id":"ec0da0caf9","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"ist_abweichung","id":"e965463fe4","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"zeitbefund_abgerechnet","id":"921d6d7f19","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"material_nicht_erhalten","id":"c24076217a","sicher":true,"notiz":""},{"art":"glocke","element":"material_bestand_niedrig","id":"7ecaf92df4","sicher":true,"notiz":""},{"art":"glocke","element":"material_rueckgabe_faellig","id":"af8e64731c","sicher":true,"notiz":""},{"art":"glocke","element":"material_rueckgabe_pruefung","id":"4a69417cf1","sicher":true,"notiz":""},{"art":"glocke","element":"material_uebergabe_fehlgeschlagen","id":"d8805a4a28","sicher":true,"notiz":""},{"art":"glocke","element":"material_verlust_ma","id":"d363884dc5","sicher":true,"notiz":""},{"art":"glocke","element":"material_baustelle_entfallen","id":"3790d4d262","sicher":true,"notiz":""},{"art":"glocke","element":"material_verbrauch_abweichend","id":"a1f987fff1","sicher":true,"notiz":""},{"art":"glocke","element":"fz_anfrage","id":"afc8fb2230","sicher":true,"notiz":""},{"art":"glocke","element":"fz_bedarf","id":"76bd9e971d","sicher":true,"notiz":""},{"art":"glocke","element":"fz_tuev","id":"1003c24b2b","sicher":true,"notiz":""},{"art":"glocke","element":"fahrzeug_tuev","id":"bdf7739317","sicher":true,"notiz":""},{"art":"glocke","element":"fz_fuehrerschein","id":"55a51f0eb8","sicher":true,"notiz":""},{"art":"glocke","element":"fz_panne","id":"d869bcef1a","sicher":true,"notiz":""},{"art":"glocke","element":"fahrgemeinschaft_fahrzeug_problem","id":"7bcb27413c","sicher":true,"notiz":""},{"art":"glocke","element":"fahrgemeinschaft_abgelehnt","id":"c202a7be45","sicher":true,"notiz":""},{"art":"glocke","element":"fahrgemeinschaft_storno","id":"3e7639e23b","sicher":true,"notiz":""},{"art":"glocke","element":"fahrgemeinschaft_fahrer_fehlt","id":"2e21cdd684","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_suche_offen","id":"6b7f76a43f","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_bedarf_offen","id":"d5989cc214","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_nachfass","id":"66f0844dd6","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_leerstand_warnung","id":"cb7b1faa7a","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_abgewaehlt","id":"f8fad9ea47","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_zahlung_klaerung","id":"9dc3d8ed8a","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"unterkunft_problem","id":"4ba01eb4d5","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_bett_doppelt","id":"5d8e266d77","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_haus_doppelt","id":"0b09a36cf9","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_kapazitaet_unzureichend","id":"228ed8f3e0","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_belegung_ohne_konto","id":"9f88923cd5","sicher":true,"notiz":""},{"art":"glocke","element":"unterkunft_austritt_monat_zu","id":"7ef883c4b8","sicher":true,"notiz":"paie, absence ou santé : chemin d'hier"},{"art":"glocke","element":"unterkunft_entscheidung","id":"9a259f631e","sicher":true,"notiz":""},{"art":"glocke","element":"nichtkonformitaet_qm_neu","id":"f43ec94fd5","sicher":true,"notiz":""},{"art":"glocke","element":"nichtkonformitaet","id":"11e8bb6419","sicher":true,"notiz":""},{"art":"glocke","element":"stellungnahme_offen","id":"b39a15d613","sicher":true,"notiz":""},{"art":"glocke","element":"notenvorschlag_offen","id":"a514d09363","sicher":true,"notiz":""},{"art":"glocke","element":"bautagebuch_behinderung","id":"f8aceeae02","sicher":true,"notiz":""},{"art":"glocke","element":"postfach_eingang","id":"c46288b909","sicher":true,"notiz":""},{"art":"glocke","element":"verfuegbarkeit_anfrage","id":"4ac1b6d927","sicher":true,"notiz":""},{"art":"glocke","element":"verfuegbarkeit_beantwortet","id":"7ae02e83fd","sicher":true,"notiz":""},{"art":"glocke","element":"machbarkeit_angenommen","id":"25097289cd","sicher":true,"notiz":""},{"art":"glocke","element":"umbenennen_plan_offen","id":"0b85cfb970","sicher":true,"notiz":""},{"art":"glocke","element":"mehrleistung_gemeldet","id":"d019e780f9","sicher":true,"notiz":""},{"art":"glocke","element":"nachtrag_eingereicht","id":"853c43d63c","sicher":true,"notiz":""},{"art":"glocke","element":"lv_alarm","id":"0f9497ef8b","sicher":true,"notiz":""},{"art":"glocke","element":"projektierung_erinnerung","id":"c9b1068d9e","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"statistik_befund","id":"3483b5a81b","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"statistik_entscheidung","id":"557ad598f7","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_zugewiesen","id":"c571a252fa","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_erinnerung","id":"ab93a9bdf2","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_eskaliert","id":"bfb2dbdba5","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_rueckmeldung","id":"a5f60b97d8","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_unzureichend","id":"d09db4d236","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_wiedergeoeffnet","id":"4ce26925cc","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"aufgabe_organisation","id":"907461da2a","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"ziel_zugewiesen","id":"c284c755be","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"ziel_unzureichend","id":"063ad08ecf","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"ziel_rueckmeldung","id":"70e2805ab2","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"bericht_gemeldet","id":"fb6b175500","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"kette_freigabe_noetig","id":"9ebd93679d","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"assistent_relais","id":"ec82be6ee6","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"dossier_weitergegeben","id":"0bf53b102c","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"assistent_wache_eingetreten","id":"ecdd678482","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"entscheidung_geoeffnet","id":"4de95e578c","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"entscheidung_abgelehnt","id":"936e352d65","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"entscheidung_vertagt","id":"028266c9df","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"entscheidung_geschlossen","id":"bf9451174f","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"entscheidung_aufschub_zurueckgenommen","id":"cf522b26fa","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"verlauf_richtiggestellt","id":"557473a200","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"anschlag_erinnerung","id":"d9de1bd7e2","sicher":true,"notiz":""},{"art":"glocke","element":"tagesbericht_weitergabe","id":"73d0e1a3bf","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"tagesbericht_braucht_gf","id":"a96b7a191d","sicher":true,"notiz":"destinataire nommé par l'acte : chemin d'hier"},{"art":"glocke","element":"chat_nachricht","id":"ca24cb7af2","sicher":false,"notiz":"ligne d'action (qui répond), pas de réception ; destinataires de la propriétaire (12.09)"},{"art":"ereignis","element":"neuer_auftrag","id":"570320b9c1","sicher":true,"notiz":""},{"art":"ereignis","element":"baustellenende","id":"2e2d73e535","sicher":true,"notiz":""},{"art":"ereignis","element":"aufnahme","id":"b04164a44b","sicher":true,"notiz":""},{"art":"ereignis","element":"nachweis_ablauf","id":"8665c2bfd6","sicher":true,"notiz":""},{"art":"ereignis","element":"ln_abgelehnt","id":"7ed277c4b4","sicher":true,"notiz":""},{"art":"ereignis","element":"krankmeldung","id":"4011837408","sicher":true,"notiz":"absence ou santé : profils d'hier"},{"art":"ereignis","element":"arbeitsunfall","id":"13e89d0f61","sicher":true,"notiz":"absence ou santé : profils d'hier"}]$ueberall$::jsonb) a
 where exists (select 1 from public.zwilling_katalog k where k.id = a ->> 'id')
on conflict (art, element) do nothing;

-- ③ la clé, une date sûre, et les absences approuvées (période et compte, rien d'autre) ----------------------------------
create or replace function public.zwilling_ueberall_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:katalog_ueberall_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.zwilling_datum_sicher(p text)
returns date language plpgsql immutable security definer set search_path = '' as $$
begin
  if coalesce(p, '') !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return p::date;
exception when others then return null;
end;
$$;

create or replace function public.zwilling_abwesenheit_zeitraeume()
returns table (konto uuid, von date, bis date)
language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_roh text;
  v_arr jsonb;
begin
  -- appelée seulement par les fonctions du Zwilling (aucun droit direct) ; et même là : un compte actif, ou le serveur
  if ich is not null and not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Kein aktives Konto' using errcode = '42501';
  end if;
  if not public.zwilling_ueberall_an() then return; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:antraege';
  begin
    v_arr := coalesce(nullif(v_roh, ''), '[]')::jsonb;
  exception when others then return;
  end;
  if jsonb_typeof(v_arr) is distinct from 'array' then return; end if;
  return query
    with a as (
      select public.zwilling_datum_sicher(left(e ->> 'von', 10)) as v,
             public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as b,
             nullif(btrim(coalesce(nullif(e ->> 'mitarbeiterId', ''), e ->> 'maId', '')), '') as mk
        from jsonb_array_elements(v_arr) e
       where jsonb_typeof(e) = 'object'
         and e ->> 'status' = 'genehmigt'
         and coalesce(e ->> 'deletedAt', '') = ''
         and e ->> 'typ' in ('urlaub', 'krank', 'abwesend'))   -- seulement pour savoir que c'est une absence ; jamais rendu
    select distinct p.id, a.v, a.b
      from a
      join public.profiles p
        on p.role = 'disposition' and coalesce(p.aktiv, true)
       and (p.mitarbeiter_id = a.mk or (p.mitarbeiter_uuid is not null and p.mitarbeiter_uuid = public.ma_von_source(a.mk)))
     where a.mk is not null and a.v is not null and a.b is not null and a.b >= a.v;
end;
$$;

revoke all on function public.zwilling_ueberall_an() from public, anon, authenticated;
revoke all on function public.zwilling_datum_sicher(text) from public, anon, authenticated;
revoke all on function public.zwilling_abwesenheit_zeitraeume() from public, anon, authenticated;
grant execute on function public.zwilling_ueberall_an() to service_role;
grant execute on function public.zwilling_datum_sicher(text) to service_role;
grant execute on function public.zwilling_abwesenheit_zeitraeume() to service_role;

-- ④ une personne du bureau est-elle absente ce jour ? (fenêtre du Tagesbericht ; clé allumée : aussi l'absence approuvée)
create or replace function public.zwilling_konto_abwesend(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if to_regclass('public.tagesbericht_fenster') is not null
     and exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag)) then
    return true;
  end if;
  if public.zwilling_ueberall_an() then
    return exists (select 1 from public.zwilling_abwesenheit_zeitraeume() z
                    where z.konto = p_uid and z.von <= p_tag and z.bis >= p_tag);
  end if;
  return false;
end;
$$;
revoke all on function public.zwilling_konto_abwesend(uuid, date) from public, anon, authenticated;
grant execute on function public.zwilling_konto_abwesend(uuid, date) to service_role;

-- ⑤ les destinataires du jour d'une cloche rattachée -------------------------------------------------------------------
--   RÈGLE DU PROFIL PRINCIPAL (tranchée le 13.12) : un profil, ce sont les comptes actifs dont il est le profil PRINCIPAL
--   (drole) — jamais l'addition des profils secondaires (droles). Un profil dont tous ces comptes sont absents passe à sa
--   Vertretung (ses comptes principaux à elle). Réponse par ligne : { profile: [noms], konten: [ids] } — `konten`
--   seulement pour un compte du bureau (qui seul peut adresser `konto:`) ; au Mitarbeiter, les noms de profil seuls.
create or replace function public.zwilling_hauptprofil_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(p.id order by p.id), '{}'::uuid[])
    from public.profiles p
   where p_profil = any (public.zwilling_buero_profile())
     and p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = p_profil;
$$;
revoke all on function public.zwilling_hauptprofil_konten(text) from public, anon, authenticated;
grant execute on function public.zwilling_hauptprofil_konten(text) to service_role;

create or replace function public.zwilling_glocke_ziele(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_buero boolean;
  v_tag date;
  v_id text;
  v_prof text[];
  v_p text;
  v_v text;
  v_k uuid[];
  v_set text[];
  v_konten uuid[];
  v_out jsonb := '{}'::jsonb;
begin
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Kein aktives Konto' using errcode = '42501';
  end if;
  if not public.zwilling_ueberall_an() or not public.zwilling_verteilung_an() then
    raise exception 'Die Verteilung nach Katalog ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_ids is null or cardinality(p_ids) > 200 then
    raise exception 'Ungültige Liste' using errcode = '22023';
  end if;
  v_buero := exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition');
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  foreach v_id in array p_ids loop
    continue when coalesce(v_id, '') !~ '^[0-9a-f]{10}$';
    v_prof := null;
    select public.zwilling_zeile_profile(k.profile) into v_prof
      from public.zwilling_katalog k
     where k.id = v_id
       and exists (select 1 from public.zwilling_anker a where a.art = 'glocke' and a.katalog_id = k.id and a.sicher);
    continue when v_prof is null;
    v_set := '{}'::text[];
    v_konten := '{}'::uuid[];
    foreach v_p in array v_prof loop
      continue when not (v_p = any (public.zwilling_buero_profile()));
      v_set := v_set || v_p;
      v_k := public.zwilling_hauptprofil_konten(v_p);
      if cardinality(v_k) > 0
         and not exists (select 1 from unnest(v_k) x(id) where not public.zwilling_konto_abwesend(x.id, v_tag)) then
        select z.vertretung into v_v from public.zwilling_vertretung z where z.profil = v_p;
        if v_v is not null then
          v_set := v_set || v_v;
          v_konten := v_konten || public.zwilling_hauptprofil_konten(v_v);
        end if;
        v_v := null;
      end if;
      v_konten := v_konten || v_k;   -- absents compris : la cloche les attend à leur retour
    end loop;
    v_out := v_out || jsonb_build_object(v_id, jsonb_build_object(
      'profile', (select coalesce(jsonb_agg(u.b order by u.o), '[]'::jsonb)
                    from unnest(public.zwilling_buero_profile()) with ordinality u(b, o) where u.b = any (v_set)))
      || case when v_buero then jsonb_build_object('konten',
           (select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from unnest(v_konten) x)) else '{}'::jsonb end);
  end loop;
  return v_out;
end;
$$;
revoke all on function public.zwilling_glocke_ziele(text[]) from public, anon;
grant execute on function public.zwilling_glocke_ziele(text[]) to authenticated, service_role;

-- ⑥ les profils d'un événement de la file unique ----------------------------------------------------------------------
create or replace function public.zwilling_ereignis_profile(p_art text)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_alt text[];
  v_kat text[];
begin
  v_alt := case p_art
    when 'krankmeldung'      then array['einsatzleiter', 'lohn', 'fahrgemeinschaft', 'unterkunft', 'lnb']
    when 'planaenderung'     then array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager']
    when 'neuer_auftrag'     then array['projektmanager', 'einsatzleiter', 'material', 'unterkunft']
    when 'baustellenende'    then array['material', 'unterkunft', 'lnb', 'projektmanager']
    when 'aufnahme'          then array['verwaltung', 'material', 'qm', 'lohn']
    when 'nachweis_ablauf'   then array['verwaltung', 'fuhrpark', 'einsatzleiter']
    when 'ln_abgelehnt'      then array['lnb', 'qm', 'projektmanager']
    when 'arbeitsunfall'     then array['chefin', 'fuhrpark', 'verwaltung', 'einsatzleiter', 'qm']
  end::text[];
  if v_alt is null or p_art in ('krankmeldung', 'arbeitsunfall') or not public.zwilling_ueberall_an() then
    return v_alt;
  end if;
  select array(select x from unnest(public.zwilling_zeile_profile(k.profile)) x where x = any (public.zwilling_buero_profile()))
    into v_kat
    from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
   where a.art = 'ereignis' and a.element = p_art and a.sicher;
  if v_kat is null or cardinality(v_kat) = 0 then return v_alt; end if;
  if coalesce((select c.value ->> 'zwilling:alt_rueckbau_1213' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    return v_kat;
  end if;
  return array(select u.b from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
                where u.b = any (v_alt) or u.b = any (v_kat) order by u.o);
end;
$$;
revoke all on function public.zwilling_ereignis_profile(text) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_profile(text) to service_role;
