-- ============================================================
--  V2-SELBST LOT 2 (plan 1217, 18.12.2026) — DELTA de 20261218150000 (posée : jamais modifiée) : v2_selbst_faelle mesure
--  aussi Verwaltung & Nachweise, Ressourcen, et « beantwortet » en Kommunikation, depuis des traces RÉELLES déjà en base :
--   · Kommunikation : tagesbericht_weitergaben (statut + entschieden_am) — beantwortet = décidée par la personne, sans
--     décision automatique ; mit Nachweis geschlossen = décidée et datée (personne ou automatique) ;
--   · Verwaltung & Nachweise : event_log « sicherheitsrisiko_gemeldet » (quelle_key autopilot_verwaltung_1214, écrit par
--     verw_sicherheitsrisiko_melden) ; dossier = payload.fakt ; beantwortet = fait fermé par un titulaire
--     (zwilling_fakt_schliessen) ; « mit Nachweis » : null (aucune pièce) ;
--   · Ressourcen : event_log « autopilot_ressourcen » akteur « automatisch » (autopilotRessourcen/ausfuehren.js) ;
--     dossier = ref_text ; beantwortet / geschlossen : null.
--  Leistungsnachweise : AUCUN exécuteur ne lit autopilot:ln_1214 (ni serveur ni client) — rien ne part seul dans ce domaine ;
--  ses étapes passent par le Netz (comptées sous Abläufe & Netz). Absent ici ; l'écran le dit.
--  Le reste à l'identique de 150000. LECTURE SEULE, Leitung seule, Lohn et Geld jamais lus. Aucune table, aucune donnée.
--  Inverse : supabase/rollback/20261218160000_v2_selbst_faelle_2_inverse.sql (remet le corps de 150000).
-- ============================================================

create or replace function public.v2_selbst_faelle(p_tage int default 1)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tage int := least(greatest(coalesce(p_tage, 1), 1), 31);
  v_heute date;
  v_von timestamptz;
  v_bis timestamptz;
  v_out jsonb := '{}'::jsonb;
  v_j jsonb;
begin
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Fälle je Bereich liest die Geschäftsführung' using errcode = '42501';
  end if;
  v_heute := (pg_catalog.now() at time zone 'Europe/Berlin')::date;
  v_von := (v_heute - (v_tage - 1))::timestamp at time zone 'Europe/Berlin';
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';

  -- Abläufe & Netz
  if to_regclass('public.netz_motor_aktionen') is not null and to_regclass('public.netz_motor_vorgaenge') is not null then
    execute $q$
      with los as (
        select a.vorgang_id, min(a.erledigt_am) as erst, count(*)::int as n
          from public.netz_motor_aktionen a
         where not a.simuliert and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
           and a.vorgang_id is not null and a.erledigt_am >= $1 and a.erledigt_am < $2
         group by a.vorgang_id)
      select pg_catalog.jsonb_build_object(
        'losgeschickt', (select count(*) from los)::int,
        'versuche', coalesce((select sum(n) from los), 0)::int,
        'beantwortet', (select count(*) from los l where exists (
              select 1 from public.netz_motor_vorgaenge v where v.id = l.vorgang_id and v.stand = 'geschlossen')
           or exists (select 1 from public.netz_motor_aktionen b where b.vorgang_id = l.vorgang_id and not b.simuliert
              and b.erledigt_von is not null and b.erledigt_von <> 'motor' and b.erledigt_am >= l.erst))::int,
        'geschlossen', (select count(*) from los l join public.netz_motor_vorgaenge v on v.id = l.vorgang_id
             where v.stand = 'geschlossen' and v.grund in ('erledigt', 'fakt_da'))::int)
    $q$ into v_j using v_von, v_bis;
    v_out := v_out || pg_catalog.jsonb_build_object('ablaeufe', v_j);
  end if;

  -- Planung
  if to_regclass('public.autopilot_planung_spur') is not null then
    execute $q$
      select pg_catalog.jsonb_build_object(
        'losgeschickt', count(distinct p.objekt) filter (where p.objekt is not null)::int,
        'versuche', coalesce(sum(p.anzahl), 0)::int,
        'beantwortet', null, 'geschlossen', null)
        from public.autopilot_planung_spur p where p.am >= $1 and p.am < $2
    $q$ into v_j using v_von, v_bis;
    v_out := v_out || pg_catalog.jsonb_build_object('planung', v_j);
  end if;

  -- Mitarbeiter & Baustelle
  if to_regclass('public.autopilot_terrain_1214_journal') is not null then
    execute $q$
      select pg_catalog.jsonb_build_object(
        'losgeschickt', count(*)::int, 'versuche', count(*)::int, 'beantwortet', null, 'geschlossen', null)
        from public.autopilot_terrain_1214_journal j
       where j.stand = 'erledigt' and coalesce(j.erledigt_am, j.am) >= $1 and coalesce(j.erledigt_am, j.am) < $2
    $q$ into v_j using v_von, v_bis;
    v_out := v_out || pg_catalog.jsonb_build_object('terrain', v_j);
  end if;

  -- Kommunikation : dossier = bezug (une Weitergabe) ; beantwortet = décidée par la PERSONNE (statut angenommen / abgelehnt,
  -- entschieden_am, sans décision automatique tracée) ; mit Nachweis geschlossen = décidée et datée (personne ou automatique)
  if to_regclass('public.komm_autopilot_1214_spur') is not null then
    if to_regclass('public.tagesbericht_weitergaben') is not null then
      execute $q$
        with s as (select * from public.komm_autopilot_1214_spur s where s.tag >= $1 and s.tag <= $2 and s.art not like '%erloschen'),
        d as (select distinct s.bezug from s where s.bezug is not null),
        auto as (select distinct s.bezug from s where s.art in ('weitergabe_angenommen', 'weitergabe_abgelehnt')),
        w as (select d.bezug, x.status, x.entschieden_am from d left join public.tagesbericht_weitergaben x on x.id::text = d.bezug)
        select pg_catalog.jsonb_build_object(
          'losgeschickt', (select count(*) from d)::int,
          'versuche', coalesce((select sum(s.anzahl) from s), 0)::int,
          'beantwortet', (select count(*) from w where w.status in ('angenommen', 'abgelehnt') and w.entschieden_am is not null
                            and w.bezug not in (select bezug from auto))::int,
          'geschlossen', (select count(*) from w where (w.status in ('angenommen', 'abgelehnt') and w.entschieden_am is not null)
                            or w.bezug in (select bezug from auto))::int)
      $q$ into v_j using v_heute - (v_tage - 1), v_heute;
    else
      execute $q$
        select pg_catalog.jsonb_build_object(
          'losgeschickt', count(distinct s.bezug) filter (where s.bezug is not null)::int,
          'versuche', coalesce(sum(s.anzahl), 0)::int,
          'beantwortet', null,
          'geschlossen', count(distinct s.bezug) filter (where s.bezug is not null and s.art in ('weitergabe_angenommen', 'weitergabe_abgelehnt'))::int)
          from public.komm_autopilot_1214_spur s
         where s.tag >= $1 and s.tag <= $2 and s.art not like '%erloschen'
      $q$ into v_j using v_heute - (v_tage - 1), v_heute;
    end if;
    v_out := v_out || pg_catalog.jsonb_build_object('kommunikation', v_j);
  end if;

  -- Verwaltung & Nachweise : l'alarme « Sicherheitsrisiko » (verw_sicherheitsrisiko_melden, trace automatisch au Verlauf) ;
  -- dossier = le fait de la file unique (payload.fakt) ; beantwortet = le fait fermé par un titulaire (zwilling_fakt_schliessen :
  -- une personne, datée) ; mit Nachweis geschlossen : aucune pièce jointe à cette fermeture → null.
  if to_regclass('public.event_log') is not null then
    execute $q$
      with e as (select l.payload ->> 'fakt' as fakt from public.event_log l
                  where l.am >= $1 and l.am < $2 and l.aktion = 'sicherheitsrisiko_gemeldet' and l.domaene = 'verwaltung'
                    and l.quelle_key = 'autopilot_verwaltung_1214' and not l.demo)
      select case when (select count(*) from e) = 0 and to_regprocedure('public.verw_sicherheitsrisiko_melden(text,text)') is null then null
        else pg_catalog.jsonb_build_object(
          'losgeschickt', (select count(distinct fakt) from e where fakt is not null)::int,
          'versuche', (select count(*) from e)::int,
          'beantwortet', case when to_regclass('public.zwilling_fakten') is null then null else
             (select count(distinct e.fakt) from e join public.zwilling_fakten z on z.id = e.fakt where not z.offen and z.geschlossen_am is not null)::int end,
          'geschlossen', null) end
    $q$ into v_j using v_von, v_bis;
    if v_j is not null then v_out := v_out || pg_catalog.jsonb_build_object('konformitaet', v_j); end if;

    -- Ressourcen : chaque geste du pilote des ressources est tracé au Verlauf (autopilotRessourcen/ausfuehren.js :
    -- aktion autopilot_ressourcen, akteur automatisch, ref = le cas) ; dossier = ref ; réponse et preuve : aucune trace → null.
    execute $q$
      select pg_catalog.jsonb_build_object(
        'losgeschickt', count(distinct l.ref_text) filter (where l.ref_text is not null)::int,
        'versuche', count(*)::int, 'beantwortet', null, 'geschlossen', null)
        from public.event_log l
       where l.am >= $1 and l.am < $2 and l.aktion = 'autopilot_ressourcen' and l.akteur_name = 'automatisch' and not l.demo
    $q$ into v_j using v_von, v_bis;
    v_out := v_out || pg_catalog.jsonb_build_object('ressourcen', v_j);
  end if;

  return pg_catalog.jsonb_build_object('tage', v_tage, 'von', (v_heute - (v_tage - 1))::text, 'bis', v_heute::text, 'bereiche', v_out);
end;
$$;
revoke all on function public.v2_selbst_faelle(int) from public, anon;
grant execute on function public.v2_selbst_faelle(int) to authenticated, service_role;
comment on function public.v2_selbst_faelle(int) is
  'V2-SELBST (18.12.2026, Delta 160000) : Fälle je Bereich (losgeschickt / beantwortet / mit Nachweis geschlossen), Dossiers statt Versuche. Nur Geschäftsführung, nur lesen. Lohn nie gelesen.';
