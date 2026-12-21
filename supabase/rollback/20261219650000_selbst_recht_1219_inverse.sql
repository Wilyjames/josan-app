-- ============================================================
--  Inverse de 20261219650000_selbst_recht_1219 (AUDIT-SELBST D1) : les cinq portes reprennent leur corps d'avant à
--  l'octet (copiés de 20261214120200, 20261219640000 [PT409], 20261218160000, 20261213090000), les deux fonctions neuves
--  disparaissent, le droit nommé quitte role_permissions et le catalogue. À jouer clé fix:selbst_recht_1219 AUS.
-- ============================================================
create or replace function public.zwilling_selbststaendigkeit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_global int;
  v_vorschau jsonb;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  v_global := coalesce(public.zwilling_selbst_wert('global'), 2);
  v_vorschau := public.zwilling_selbst_vorschau();
  return jsonb_build_object(
    'global', v_global,
    'version', (select max(s.version) from public.zwilling_selbststaendigkeit s where s.bereich = 'global'),
    'bereiche', (select jsonb_agg(jsonb_build_object('bereich', b.b, 'stufe', public.zwilling_selbst_wert(b.b),
                                                     'wirksam', coalesce(public.zwilling_selbst_wert(b.b), v_global),
                                                     'aktionen', coalesce(n.n, 0))
                                  order by b.o)
                   from unnest(array['planung', 'terrain', 'leistung', 'projekte', 'geld', 'ressourcen', 'konformitaet', 'kommunikation', 'ablaeufe', 'zentral'])
                        with ordinality b(b, o)
                   left join (select public.zwilling_selbst_bereich(k.id) b, count(*)::int n from public.zwilling_katalog k
                               where k.art = 'aktion' group by 1) n on n.b = b.b),
    'lohn', 1,
    'vorschau', v_vorschau,
    'jetzt', v_vorschau -> (v_global - 1),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;


create or replace function public.zwilling_selbststaendigkeit_setzen(p_stufe int, p_domaene text default null, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_alt int;
  v_v int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_b in ('lohn', 'paie') then raise exception 'Lohn bleibt immer Stufe 1' using errcode = '22023'; end if;
  if v_b not in ('global', 'ablaeufe', 'geld', 'kommunikation', 'konformitaet', 'leistung', 'planung', 'ressourcen', 'terrain', 'zentral', 'projekte')
     or (p_stufe is not null and (p_stufe < 1 or p_stufe > 5)) or (v_b = 'global' and p_stufe is null) then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  v_alt := public.zwilling_selbst_wert(v_b);
  select coalesce(max(s.version), 0) + 1 into v_v from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund, von)
  values (v_b, p_stufe, v_v, left(nullif(btrim(coalesce(p_grund, '')), ''), 300), ich);
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'bereich:' || v_b, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'version', v_v),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('bereich', v_b, 'stufe', p_stufe, 'vorher', v_alt, 'version', v_v);
end;
$$;


CREATE OR REPLACE FUNCTION public.zwilling_selbststaendigkeit_zuruecknehmen(p_stufe integer, p_domaene text, p_version_erwartet integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_ist int;
begin
  if public.zwilling_regler_leitung(public.zwilling_regler_garde()) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if p_version_erwartet is null or p_version_erwartet < 1 then
    raise exception 'Version fehlt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('zwilling_selbststaendigkeit:' || v_b));
  select coalesce(max(s.version), 0) into v_ist from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  if v_ist is distinct from p_version_erwartet then
    raise exception 'Inzwischen geändert' using errcode = 'PT409';
  end if;
  return public.zwilling_selbststaendigkeit_setzen(p_stufe, p_domaene, null);
end;
$function$;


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


create or replace function public.zwilling_regler_soll_setzen(p_objektiv text, p_wert numeric, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  v_alt numeric;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if coalesce(p_objektiv, '') !~ '^ablauf_fristgerecht:[a-z0-9_]{2,40}$' or (p_wert is not null and (p_wert < 0 or p_wert > 100)) then
    raise exception 'Ungültiges Soll' using errcode = '22023';
  end if;
  select z.wert into v_alt from public.zwilling_regler_soll z where z.objektiv = p_objektiv and z.aktiv;
  if p_wert is null then
    update public.zwilling_regler_soll set aktiv = false, geaendert_am = now(), geaendert_von = ich where objektiv = p_objektiv;
  else
    insert into public.zwilling_regler_soll (objektiv, wert, aktiv, geaendert_am, geaendert_von) values (p_objektiv, p_wert, true, now(), ich)
    on conflict (objektiv) do update set wert = excluded.wert, aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('soll', p_objektiv, case when v_alt is not null then jsonb_build_object('wert', v_alt) end,
          case when p_wert is not null then jsonb_build_object('wert', p_wert) end, nullif(btrim(coalesce(p_grund, '')), ''), ich, v_wer);
  return jsonb_build_object('objektiv', p_objektiv, 'wert', p_wert, 'vorher', v_alt);
end;
$$;


drop function if exists public.zwilling_selbst_darf(uuid);
drop function if exists public.zwilling_selbst_recht_an();
delete from public.role_permissions where permission = 'sonder.zwilling_selbst_einstellen';
delete from public.rechte_katalog where recht = 'sonder.zwilling_selbst_einstellen';
