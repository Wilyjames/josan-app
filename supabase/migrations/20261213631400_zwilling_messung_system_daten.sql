-- =============================================================================
-- 20261213631400 · MESURE ligne 50 — « Ce qui ne se traduit pas en heures garde sa propre unité » : la condition « System »
-- (Administrator) n'avait ni unité ni mesure pour la QUALITÉ DES DONNÉES et LEXOFFICE (Q1 : PARTIEL). Clé zwilling:messung_alles_1213.
-- (Les droits — comptes manquants par Schicht planifiée — sont mesurés par HF2 Q1, 5678200a48 ; pas de doublon ici.)
-- Sources EXISTANTES, lues au serveur, agrégées, sans nom ni montant :
--  · datenqualitaet (unité : Planzeilen) — public.schicht_zeilen × public.schichten, Schichten d'aujourd'hui aux 28 jours
--    suivants (Berlin) : une ligne qui porte un NOM effectif (abgerechnet prime, sinon gemeldet) sans aucune identité de
--    personne (ni mitarbeiter_id ni kv_id du même côté) — la cloche, la paie et l'app ne peuvent pas la relier. Un cas par
--    semaine ISO : « KW nn: n Planzeilen ohne Personen-ID » ; seit = la plus ancienne de ces lignes.
--  · lexoffice (unité : Belege) — public.kraftstoff_lexoffice_belege (la file Tankbeleg → Lexware Office) : un Beleg en
--    « fehler » ou « aufgegeben », ou « wartet » depuis plus de 24 h (jamais retiré) ; « wartet_freigabe » est une décision
--    humaine, pas une panne : non compté. Ni montant, ni numéro, ni fichier ne sortent (id = md5).
--  zwilling_messung_ziele REDÉFINIE à partir de son corps le plus récent (20261213630000) : master + datenqualitaet, lexoffice.
-- ADDITIF : deux fonctions neuves, une redéfinie. Inverse : supabase/rollback/20261213631400_zwilling_messung_system_daten_inverse.sql.
-- =============================================================================

-- corps de 20261213630000 + datenqualitaet, lexoffice pour master (ligne marquée « ligne 50 »)
create or replace function public.zwilling_messung_ziele(p_profil text)
returns text[] language sql immutable set search_path = '' as $$
  select case p_profil
    when 'master'           then array['diagnose', 'datenqualitaet', 'lexoffice']   -- ligne 50
    when 'chefin'           then array['vorschuss', 'notenpunkte']
    when 'einsatzleiter'    then array['notenpunkte']
    when 'lohn'             then array['au_3t', 'vorschuss']
    when 'fuhrpark'         then array['schaden']
    when 'verwaltung'       then array['unfall']
    when 'qm'               then array['unfall_ursache']
    when 'material'         then array['miete']
    when 'unterkunft'       then array['anpassung', 'leer']
    when 'fahrgemeinschaft' then array['fahrt_person']
    when 'statistiker'      then array['wirtschaft']
    else '{}'::text[] end;
$$;
revoke all on function public.zwilling_messung_ziele(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_ziele(text) to service_role;

create or replace function public.zwilling_messung_q_datenqualitaet(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_basis int; v_f jsonb;
begin
  if p_profil is distinct from 'master' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für den Administrator' using errcode = '42501';
  end if;
  if to_regclass('public.schicht_zeilen') is null or to_regclass('public.schichten') is null then return null; end if;
  with z as (
    select s.datum, z.created_at,
           case when coalesce(btrim(z.abgerechnet_name), '') <> '' then btrim(z.abgerechnet_name) else btrim(coalesce(z.gemeldet_name, '')) end name,
           case when coalesce(btrim(z.abgerechnet_name), '') <> ''
                then z.abgerechnet_mitarbeiter_id is not null or coalesce(btrim(z.abgerechnet_kv_id), '') <> ''
                else z.gemeldet_mitarbeiter_id is not null or coalesce(btrim(z.gemeldet_kv_id), '') <> '' end hat_id
      from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id
     where s.datum between v_heute and v_heute + 28
  ), benannt as (
    select * from z where name <> '' and lower(name) !~ '^(n\.? ?n\.?|\?+|-+|—|offen|frei)$'
  )
  select (select count(*) from benannt),
         coalesce((select jsonb_agg(jsonb_build_object('id', 'dq:' || w.kw, 'text', 'KW ' || w.kwnr || ': ' || w.n || ' ' || case when w.n = 1 then 'Planzeile' else 'Planzeilen' end || ' mit Namen ohne Personen-ID',
                                                     'seit', w.seit, 'tag', w.montag) order by w.montag)
                   from (select to_char(b.datum, 'IYYY-IW') kw, to_char(b.datum, 'IW') kwnr, date_trunc('week', b.datum)::date montag,
                                count(*) n, min(b.created_at) seit
                           from benannt b where not b.hat_id group by 1, 2, 3) w), '[]'::jsonb)
    into v_basis, v_f;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_datenqualitaet(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_datenqualitaet(text) to service_role;

create or replace function public.zwilling_messung_q_lexoffice(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_basis int; v_f jsonb;
begin
  if p_profil is distinct from 'master' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für den Administrator' using errcode = '42501';
  end if;
  if to_regclass('public.kraftstoff_lexoffice_belege') is null then return null; end if;
  execute $q$
    select (select count(*) from public.kraftstoff_lexoffice_belege where status <> 'wartet_freigabe'),
           coalesce((select jsonb_agg(jsonb_build_object('id', 'lx:' || md5(b.voucher_nummer),
                       'text', 'Tankbeleg an Lexoffice: ' || case b.status when 'fehler' then 'Übertragung fehlgeschlagen (' || b.versuche || ' ' || case when b.versuche = 1 then 'Versuch' else 'Versuche' end || ')'
                                                                          when 'aufgegeben' then 'Übertragung aufgegeben'
                                                                          else 'wartet seit über 24 Stunden' end,
                       'seit', b.eingereiht_am) order by b.eingereiht_am)
                      from public.kraftstoff_lexoffice_belege b
                     where (b.status in ('fehler', 'aufgegeben') or (b.status = 'wartet' and b.eingereiht_am < now() - interval '24 hours'))
                       and (to_jsonb(b) ->> 'zurueckgezogen_am') is null), '[]'::jsonb)
  $q$ into v_basis, v_f;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_lexoffice(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_lexoffice(text) to service_role;
