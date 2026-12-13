-- =============================================================================
-- Z1 HOTFIX 5 (13.12.2026) — DES COMPTES MITARBEITER SANS FICHE : LES RELIER, ÉCARTER LES DOUBLES.
-- =============================================================================
-- CONSTAT (Z1, prod en lecture, agrégé) : 84 comptes Mitarbeiter actifs reliés par l'app ;
-- 1 compte actif orphelin (mitarbeiter_id ne désigne aucune fiche vivante, aucune fiche par
-- e-mail) ; 2 comptes doubles (leur fiche a déjà un autre compte, donc pas de mitarbeiter_uuid) ;
-- 17 fiches actives sans aucun compte. Les comptes de test sont hors sujet.
--
-- LA RÈGLE DE L'APP (eigeneAkte, src/lib/profil-laden.js) : un compte tient à la fiche que
-- désigne profiles.mitarbeiter_id (id/source_key d'une fiche vivante), sinon à la fiche de son
-- e-mail. konten_hotfix_akte_von() en est la copie SERVEUR (lecture seule).
--
-- CE QUE POSE CETTE MIGRATION — objets NEUFS seulement, aucune ligne modifiée, aucune table :
--   · konten_hotfix_akte_von(profil)        : la fiche que l'app donne à ce compte (null = aucune) ;
--   · konto_akte_verknuepfen(profil, akte)  : « Mit Akte verknüpfen » — relie un compte Mitarbeiter
--     ORPHELIN à une fiche vivante SANS compte ; pose mitarbeiter_id (= la clé que l'app lit, celle
--     que l'écran envoie) ET mitarbeiter_uuid dans la même écriture (trg_06 garde l'uuid posé) ;
--   · konto_zweitkonto_deaktivieren(profil) : « Konto deaktivieren » — aktiv=false sur le second
--     compte d'une fiche, jamais le dernier compte actif de la fiche, jamais un compte Disposition.
--   Droit : celui qui invite (`sonder.mitarbeiter_einladen` : Administrator, Geschäftsführung,
--   Verwaltung… lu dans role_permissions par hat_recht), compte Disposition ACTIF. Jamais de DELETE.
--   Chaque geste écrit son Verlauf par verlauf_anhaengen (qui = auth.uid() et son nom, quand,
--   vorher, nachher), domaine « zugaenge » — la même trace que les gestes de comptes de l'edge.
--   Refus : codes courts (le client les traduit, aucun texte technique à l'écran).
--
-- RLS : aucune table neuve. Les fonctions sont SECURITY DEFINER, search_path fixé, retirées à
-- public/anon, données à authenticated (la porte juge l'appelant) et service_role.
-- INVERSE : supabase/rollback/20261213680000_konten_hotfix_akte_verknuepfen_inverse.sql
-- Banc : src/modules/stammdaten/__tests__/konten-hotfix-1213-pglite.test.js
-- =============================================================================

-- ─── la règle de l'app, côté serveur ─────────────────────────────────────────
create or replace function public.konten_hotfix_akte_von(p_profil uuid)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with p as (
    select nullif(btrim(coalesce(x.mitarbeiter_id, '')), '') as ref,
           nullif(lower(btrim(coalesce(x.email, ''))), '') as mail
      from public.profiles x where x.id = p_profil
  ), per_id as (
    select m.id from p join public.mitarbeiter m on m.id = public.ma_von_source(p.ref)
     where p.ref is not null and m.deleted_at is null
  ), per_mail as (
    select m.id from p join public.mitarbeiter m on lower(btrim(coalesce(m.email, ''))) = p.mail
     where p.mail is not null and m.deleted_at is null
     order by m.created_at, m.id limit 1
  )
  select coalesce((select id from per_id), (select id from per_mail))
$$;
comment on function public.konten_hotfix_akte_von(uuid) is
  'Z1 HOTFIX 5 (13.12.2026) : la fiche vivante que l''app donne à un compte — mitarbeiter_id (ma_von_source), sinon e-mail. Copie serveur de eigeneAkte (src/lib/profil-laden.js).';
revoke all on function public.konten_hotfix_akte_von(uuid) from public, anon, authenticated;
grant execute on function public.konten_hotfix_akte_von(uuid) to service_role;

-- ─── la porte : compte Disposition actif qui porte le droit d'inviter ────────
create or replace function public.konten_hotfix_garde()
returns uuid
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null
     or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true))
     or not coalesce(public.hat_recht('sonder.mitarbeiter_einladen'), false) then
    raise exception 'keine_berechtigung' using errcode = '42501';
  end if;
  return ich;
end;
$$;
revoke all on function public.konten_hotfix_garde() from public, anon, authenticated;
grant execute on function public.konten_hotfix_garde() to service_role;

-- ─── « Mit Akte verknüpfen » ─────────────────────────────────────────────────
create or replace function public.konto_akte_verknuepfen(p_profil uuid, p_akte text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  ich      uuid;
  v_ref    text := nullif(btrim(coalesce(p_akte, '')), '');
  v_konto  public.profiles%rowtype;
  v_m      public.mitarbeiter%rowtype;
  v_heute  date := (now() at time zone 'Europe/Berlin')::date;
begin
  ich := public.konten_hotfix_garde();
  if p_profil is null or v_ref is null or length(v_ref) > 120 then
    raise exception 'eingabe' using errcode = '22023';
  end if;
  select * into v_konto from public.profiles where id = p_profil for update;
  if not found or v_konto.role is distinct from 'mitarbeiter' then
    raise exception 'kein_ma_konto' using errcode = '22023';
  end if;
  if public.konten_hotfix_akte_von(p_profil) is not null then
    raise exception 'schon_verknuepft' using errcode = '23505';
  end if;
  select m.* into v_m from public.mitarbeiter m where m.id = public.ma_von_source(v_ref) and m.deleted_at is null;
  if not found then
    raise exception 'akte_unbekannt' using errcode = '22023';
  end if;
  if not coalesce(v_m.aktiv, true) or (v_m.austritt is not null and v_m.austritt < v_heute) then
    raise exception 'akte_ausgetreten' using errcode = '22023';
  end if;
  if exists (select 1 from public.profiles o
              where o.id <> p_profil
                and (o.mitarbeiter_uuid = v_m.id or public.konten_hotfix_akte_von(o.id) = v_m.id)) then
    raise exception 'akte_hat_konto' using errcode = '23505';
  end if;

  update public.profiles
     set mitarbeiter_id = v_ref, mitarbeiter_uuid = v_m.id
   where id = p_profil;

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'kh1213v' || replace(gen_random_uuid()::text, '-', ''),
    'ts', now(),
    'domaene', 'zugaenge',
    'aktion', 'konto_mit_akte_verknuepft',
    'ref', jsonb_build_object('userId', p_profil, 'akte', v_m.id)::text,
    'vorher', 'Konto ' || coalesce(v_konto.email, '—') || ' ohne Personalakte (Verweis: ' || coalesce(nullif(btrim(v_konto.mitarbeiter_id), ''), 'keiner') || ')',
    'nachher', 'Konto ' || coalesce(v_konto.email, '—') || ' mit Personalakte ' || v_m.name || ' verknüpft',
    'details', jsonb_build_object('quelle', 'server', 'aktion_api', 'konto_akte_verknuepfen',
                                  'vorher', jsonb_build_object('mitarbeiter_id', v_konto.mitarbeiter_id, 'mitarbeiter_uuid', v_konto.mitarbeiter_uuid),
                                  'nachher', jsonb_build_object('mitarbeiter_id', v_ref, 'mitarbeiter_uuid', v_m.id)))));

  return jsonb_build_object('profil', p_profil, 'mitarbeiter_id', v_ref, 'mitarbeiter_uuid', v_m.id, 'name', v_m.name,
                            'vorher', jsonb_build_object('mitarbeiter_id', v_konto.mitarbeiter_id, 'mitarbeiter_uuid', v_konto.mitarbeiter_uuid));
end;
$$;
comment on function public.konto_akte_verknuepfen(uuid, text) is
  'Z1 HOTFIX 5 (13.12.2026) : relie un compte Mitarbeiter sans fiche à une fiche vivante sans compte (mitarbeiter_id + mitarbeiter_uuid), Verlauf écrit ; droit sonder.mitarbeiter_einladen. Jamais de DELETE.';
revoke all on function public.konto_akte_verknuepfen(uuid, text) from public, anon;
grant execute on function public.konto_akte_verknuepfen(uuid, text) to authenticated, service_role;

-- ─── « Konto deaktivieren » (second compte d'une fiche) ──────────────────────
create or replace function public.konto_zweitkonto_deaktivieren(p_profil uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  ich     uuid;
  v_konto public.profiles%rowtype;
  v_akte  uuid;
  v_name  text;
begin
  ich := public.konten_hotfix_garde();
  if p_profil is null then
    raise exception 'eingabe' using errcode = '22023';
  end if;
  if p_profil = ich then
    raise exception 'eigenes_konto' using errcode = '22023';
  end if;
  select * into v_konto from public.profiles where id = p_profil for update;
  if not found or v_konto.role is distinct from 'mitarbeiter' then
    raise exception 'kein_ma_konto' using errcode = '22023';
  end if;
  if not coalesce(v_konto.aktiv, true) then
    raise exception 'schon_inaktiv' using errcode = '22023';
  end if;
  v_akte := coalesce(public.konten_hotfix_akte_von(p_profil), v_konto.mitarbeiter_uuid);
  if v_akte is null or not exists (
       select 1 from public.profiles o
        where o.id <> p_profil and coalesce(o.aktiv, true)
          and (o.mitarbeiter_uuid = v_akte or public.konten_hotfix_akte_von(o.id) = v_akte)) then
    raise exception 'kein_zweitkonto' using errcode = '22023';
  end if;
  select m.name into v_name from public.mitarbeiter m where m.id = v_akte;

  update public.profiles set aktiv = false where id = p_profil;

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'kh1213d' || replace(gen_random_uuid()::text, '-', ''),
    'ts', now(),
    'domaene', 'zugaenge',
    'aktion', 'zugang_deaktiviert',
    'ref', jsonb_build_object('userId', p_profil, 'akte', v_akte)::text,
    'vorher', 'aktiv',
    'nachher', 'inaktiv',
    'grund', 'Zweites Konto derselben Personalakte' || coalesce(' (' || v_name || ')', ''),
    'details', jsonb_build_object('quelle', 'server', 'aktion_api', 'konto_zweitkonto_deaktivieren', 'email', v_konto.email))));

  return jsonb_build_object('profil', p_profil, 'aktiv', false, 'akte', v_akte, 'vorher', jsonb_build_object('aktiv', true));
end;
$$;
comment on function public.konto_zweitkonto_deaktivieren(uuid) is
  'Z1 HOTFIX 5 (13.12.2026) : désactive (aktiv=false) le second compte Mitarbeiter d''une fiche — jamais le dernier actif, jamais de DELETE ; Verlauf écrit ; droit sonder.mitarbeiter_einladen.';
revoke all on function public.konto_zweitkonto_deaktivieren(uuid) from public, anon;
grant execute on function public.konto_zweitkonto_deaktivieren(uuid) to authenticated, service_role;
