-- ============================================================
--  V2-SELBST (plan 1217, 18.12.2026) — v2_selbst_faelle(p_tage) : par domaine, ce que l'Autopilot a LOSGESCHICKT, ce qui
--  a été BEANTWORTET, ce qui est MIT NACHWEIS GESCHLOSSEN — compté en DOSSIERS (cas distincts), les tentatives à part
--  (concept V2 §14.7 : « une nouvelle relance augmente les tentatives, pas le nombre de dossiers » ; recette R56).
--  LECTURE SEULE (stable, aucune écriture), Geschäftsführung seule (même garde que zwilling_automatik_alle_heute :
--  tagesbericht_ablauf_konto() = 'leitung'). Aucune table nouvelle, aucun droit sur une table : une fonction de lecture.
--  Sources (lues, intouchées) :
--   · Abläufe & Netz : netz_motor_aktionen (départs du moteur, non simulés) → dossier = vorgang_id ;
--     beantwortet = un humain a répondu sur ce dossier après le départ (action non-moteur datée) ou le dossier est fermé ;
--     mit Nachweis geschlossen = netz_motor_vorgaenge fermé pour « erledigt » ou « fakt_da » (le fait est là) — pas les
--     fermetures sans preuve (abgebrochen, signal_weg, nicht_verfolgt, abgelehnt, eingespruch, doppelt_zusammengefuehrt…).
--   · Planung : autopilot_planung_spur → dossier = objekt (les cloches « planungsfall_erinnert » n'ont pas d'objet :
--     elles comptent en tentatives seulement) ; beantwortet / geschlossen : non mesurés (null).
--   · Mitarbeiter & Baustelle : autopilot_terrain_1214_journal (unique art + ref : une ligne = un dossier), stand erledigt ;
--     beantwortet / geschlossen : non mesurés (null).
--   · Kommunikation : komm_autopilot_1214_spur → dossier = bezug ; mit Nachweis geschlossen = weitergabe_angenommen /
--     weitergabe_abgelehnt (le cas est tranché et tracé) ; beantwortet : non mesuré (null).
--   · Leistungsnachweise, Ressourcen, Verwaltung & Nachweise : aucune trace « automatisch » par dossier → absents (null).
--   · Lohn : jamais lu. Geld · Lexoffice : jamais lu ici (jamais automatique).
--  null = « nicht gemessen » à l'écran, jamais 0. Une table absente → le domaine est absent.
--  Inverse : supabase/rollback/20261218150000_v2_selbst_faelle_inverse.sql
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

  -- Kommunikation
  if to_regclass('public.komm_autopilot_1214_spur') is not null then
    execute $q$
      select pg_catalog.jsonb_build_object(
        'losgeschickt', count(distinct s.bezug) filter (where s.bezug is not null)::int,
        'versuche', coalesce(sum(s.anzahl), 0)::int,
        'beantwortet', null,
        'geschlossen', count(distinct s.bezug) filter (where s.bezug is not null and s.art in ('weitergabe_angenommen', 'weitergabe_abgelehnt'))::int)
        from public.komm_autopilot_1214_spur s
       where s.tag >= $1 and s.tag <= $2 and s.art not like '%erloschen'
    $q$ into v_j using v_heute - (v_tage - 1), v_heute;
    v_out := v_out || pg_catalog.jsonb_build_object('kommunikation', v_j);
  end if;

  return pg_catalog.jsonb_build_object('tage', v_tage, 'von', (v_heute - (v_tage - 1))::text, 'bis', v_heute::text, 'bereiche', v_out);
end;
$$;
revoke all on function public.v2_selbst_faelle(int) from public, anon;
grant execute on function public.v2_selbst_faelle(int) to authenticated, service_role;
comment on function public.v2_selbst_faelle(int) is
  'V2-SELBST (18.12.2026) : Fälle je Bereich (losgeschickt / beantwortet / mit Nachweis geschlossen), Dossiers statt Versuche. Nur Geschäftsführung, nur lesen. Lohn nie gelesen.';
