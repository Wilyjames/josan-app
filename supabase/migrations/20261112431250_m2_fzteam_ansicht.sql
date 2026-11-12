-- ============================================================================
-- 20261112431250 · fzteam — « Fahrzeuge meines Teams » pour le Teamleiter (M2.u-app3-a)
-- NUMÉRO PROPOSÉ dans la réserve M2 431200-431290 : À CONFIRMER PAR A.mig avant toute pose.
--
-- Décision du PROPRIÉTAIRE (12.11.2026 14:18Z, passation/A/DECISIONS.md:47) : le Teamleiter
-- reçoit « Fahrzeuge meines Teams » en LECTURE SEULE ; son équipe = les MA qu'il a dans le plan
-- de la semaine (option A) ; aucun droit d'écriture Fuhrpark ; sous interrupteur AUS.
--
-- Ce que cette migration fait (et seulement cela) :
--   ① la ligne de catalogue ansicht.fzteam (art « ansicht », standard teamleiter), copie exacte de
--     src/lib/rechteKatalog.js — NACH_W4 (scripts/w4/rechte-saat.mjs) : la W4 posée ne bouge pas ;
--   ② role_permissions (teamleiter, ansicht.fzteam) : le MENU, rien d'autre.
--   ③ la RPC public.team_fahrzeuge_lesen() — décision M2 14:36Z, voie (b) : le Teamleiter ne reçoit
--     AUCUN fuhrpark.select ni fuhrpark.daten_lesen (aucune ligne ansicht_rechte pour fzteam) ; il
--     ne lit que les véhicules et les permis des MA planifiés avec lui (mêmes blocs du plan) dans la
--     semaine en cours (Berlin). SECURITY DEFINER, garde authorize('ansicht.fzteam'), interrupteur
--     read_from["fuhrpark:team_sicht"]="ein" lu PAR LE SERVEUR : AUS = la fonction ne rend rien.
--     Projection blanche : jamais le numéro du permis (« ••• » s'il existe), ni ereignisse, kosten,
--     versicherungen, dokumente, protokolle.
-- L'app ne montre la vue que sous read_from["fuhrpark:team_sicht"]="ein" (lib/roles.js l.570).
-- Aucun retrait de droit. Idempotente (on conflict do nothing).
-- Retour : delete from public.role_permissions where permission = 'ansicht.fzteam';
--          drop function if exists public.team_fahrzeuge_lesen();
--          (la ligne de catalogue peut rester : sans porteur elle n'ouvre rien).
-- ============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('ansicht.fzteam', 'ansicht', 'Fuhrpark', 'Menü: Fahrzeuge meines Teams', 'Sieht den Menüpunkt „Fahrzeuge meines Teams“ und kann die Seite öffnen.', array['teamleiter']::text[], array[]::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission) values
  ('teamleiter', 'ansicht.fzteam')
on conflict do nothing;

-- ③ ---------------------------------------------------------------------------
-- Règles du client reproduites (src/modules/fuhrpark/teamDerWoche.js, teamFahrzeuge.js, logic.js#meinFahrzeug) :
--   · la semaine dont le lundi (Berlin) est ≤ aujourd'hui ≤ lundi + 6 ;
--   · moi = app_state_ma_akte() (mitarbeiter_id du profil, sinon e-mail, comme eigeneAkte) ;
--   · mes blocs = ceux où une cellule est « eigen » (par maId, sinon par le nom) ;
--   · l'équipe = les AUTRES personnes de ces blocs ; jour « storniert » / « ausfallschicht (un|nicht)
--     bezahlt » écarté (statusWirkung), nom « Kein Bestellung » écarté (istKeinName) ;
--   · une personne sans maId dans le plan est rattachée à sa fiche si UN seul nom de la fiche
--     correspond ; sinon elle reste sans véhicule ni permis (rien n'est inventé) ;
--   · le véhicule : celui dont mitarbeiterId = la personne, sinon celui dont le dernier protokoll
--     non « widerrufen » est une « uebernahme » de la personne (maId, sinon le nom) ;
--   · le permis : la pièce typ-fuehrerschein de state:verwaltung.maDokumente (non supprimée),
--     sinon l'ancienne fiche state:fuhrpark.fuehrerscheine.
create or replace function public.team_fahrzeuge_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_leer constant jsonb := jsonb_build_object('woche', null, 'team', '[]'::jsonb, 'fahrzeuge', '[]'::jsonb, 'fuehrerscheine', '{}'::jsonb);
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_id text; v_name text;
  v_fp jsonb; v_fz jsonb; v_prot jsonb; v_alt jsonb; v_dok jsonb; v_stamm jsonb;
  v_tag text; v_team jsonb;
begin
  if not coalesce((select c.value ->> 'fuhrpark:team_sicht' = 'ein' from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false) then
    return v_leer || jsonb_build_object('grund', 'aus');
  end if;
  if not public.authorize('ansicht.fzteam') then
    raise exception 'team_fahrzeuge_lesen: kein Recht (ansicht.fzteam)' using errcode = '42501';
  end if;
  select a.ma_id, a.ma_name into v_id, v_name from public.app_state_ma_akte() a;
  if v_id is null and v_name is null then return v_leer || jsonb_build_object('grund', 'keine_akte'); end if;

  v_stamm := coalesce((select public.app_state_ma_json(s.value) -> 'mitarbeiter' from public.app_state s where s.key = 'app:stammdaten'), '[]'::jsonb);
  if jsonb_typeof(v_stamm) <> 'array' then v_stamm := '[]'::jsonb; end if;

  with z as (
         select * from public.app_state_ma_wochen_zellen('', public.app_state_ma_nahe_wochen(''), v_id, v_name) c
          where c.montag is not null and c.montag <= v_heute and v_heute <= c.montag + 6),
       wk as (
         select distinct z.tag, public.app_state_ma_json(s.value) as j
           from z join public.app_state s on s.key = 'plan:week:' || z.tag),
       g as (
         select z.tag, z.bi, coalesce(z.eigen, false) as eigen, nullif(btrim(coalesce(z.maid, '')), '') as maid, btrim(z.name) as name
           from z join wk on wk.tag = z.tag
          where nullif(btrim(coalesce(z.name, '')), '') is not null
            and public.app_state_ma_namensschluessel(z.name) <> 'kein bestellung'
            and lower(regexp_replace(btrim(coalesce(wk.j -> 'blocks' -> z.bi -> 'd' -> z.d ->> 6, '')), '\s+', ' ', 'g'))
                not in ('storniert', 'ausfallschicht unbezahlt', 'ausfallschicht nicht bezahlt')),
       meine as (select distinct tag, bi from g where eigen),
       andere as (
         select distinct on (k) k, maid, name from (
           select coalesce(g.maid, 'name:' || public.app_state_ma_namensschluessel(g.name)) as k, g.maid, g.name
             from g join meine m on m.tag = g.tag and m.bi = g.bi
            where not g.eigen) x
          order by k, name),
       aufgeloest as (
         select a.k, a.name,
                coalesce(a.maid, (select min(m ->> 'id') from jsonb_array_elements(v_stamm) m
                                   where public.app_state_ma_namensschluessel(m ->> 'name') = public.app_state_ma_namensschluessel(a.name)
                                  having count(*) = 1), a.k) as id   -- sans fiche unique : la clé « name:… » (aucun permis ne s'y rattache)
           from andere a)
  select min(z2.tag), coalesce(jsonb_agg(jsonb_build_object('id', au.id, 'name', au.name) order by au.name), '[]'::jsonb)
    into v_tag, v_team
    from aufgeloest au cross join (select min(tag) as tag from meine) z2;

  if v_team is null or jsonb_array_length(v_team) = 0 then
    return v_leer || jsonb_build_object('woche', v_tag);
  end if;

  v_fp := coalesce((select public.app_state_ma_json(s.value) from public.app_state s where s.key = 'state:fuhrpark'), '{}'::jsonb);
  v_fz := case jsonb_typeof(v_fp) when 'array' then v_fp else coalesce(v_fp -> 'fahrzeuge', '[]'::jsonb) end;
  v_prot := case when jsonb_typeof(v_fp) = 'object' and jsonb_typeof(v_fp -> 'protokolle') = 'array' then v_fp -> 'protokolle' else '[]'::jsonb end;
  v_alt := case when jsonb_typeof(v_fp) = 'object' and jsonb_typeof(v_fp -> 'fuehrerscheine') = 'object' then v_fp -> 'fuehrerscheine' else '{}'::jsonb end;
  v_dok := coalesce((select public.app_state_ma_json(s.value) -> 'maDokumente' from public.app_state s where s.key = 'state:verwaltung'), '[]'::jsonb);
  if jsonb_typeof(v_fz) <> 'array' then v_fz := '[]'::jsonb; end if;
  if jsonb_typeof(v_dok) <> 'array' then v_dok := '[]'::jsonb; end if;

  return jsonb_build_object('woche', v_tag, 'team', v_team,
    'fahrzeuge', coalesce((
      select jsonb_agg(jsonb_build_object('id', f -> 'id', 'kennzeichen', f -> 'kennzeichen', 'name', f -> 'name',
                                          'tuevBis', f -> 'tuevBis', 'mitarbeiterId', t ->> 'id') order by t ->> 'name')
        from jsonb_array_elements(v_team) t
        cross join lateral (
          select coalesce(
            (select f0 from jsonb_array_elements(v_fz) f0
              where btrim(coalesce(f0 ->> 'mitarbeiterId', '')) = t ->> 'id' limit 1),
            (select f1 from jsonb_array_elements(v_fz) f1
              cross join lateral (
                select p from jsonb_array_elements(v_prot) p
                 where p ->> 'fahrzeugId' = f1 ->> 'id'
                   and coalesce(p ->> 'widerrufen', '') in ('', 'false', '0')   -- comme le client : !p.widerrufen
                 order by p ->> 'ts' desc nulls last limit 1) l
              where l.p ->> 'art' = 'uebernahme'
                and case when t ->> 'id' not like 'name:%' and nullif(btrim(coalesce(l.p ->> 'maId', '')), '') is not null
                         then btrim(l.p ->> 'maId') = t ->> 'id'
                         else lower(btrim(coalesce(l.p ->> 'maName', ''))) = lower(btrim(t ->> 'name')) and btrim(coalesce(l.p ->> 'maName', '')) <> '' end
              limit 1)) as f) x
       where x.f is not null), '[]'::jsonb),
    'fuehrerscheine', coalesce((
      select jsonb_object_agg(t ->> 'id', fs)
        from jsonb_array_elements(v_team) t
        cross join lateral (
          select coalesce(
            (select jsonb_strip_nulls(jsonb_build_object(
                      'nummer', case when nullif(btrim(coalesce(d -> 'fuehrerschein' ->> 'nummer', '')), '') is not null then '•••' end,
                      'klasse', d -> 'fuehrerschein' ->> 'klasse',
                      'gueltigBis', d ->> 'ablaufAm',
                      'geprueftAm', case when d -> 'pruefung' ->> 'status' = 'geprueft' then d -> 'pruefung' ->> 'am' end,
                      'geprueftVon', case when d -> 'pruefung' ->> 'status' = 'geprueft' then d -> 'pruefung' ->> 'wer' end))
               from jsonb_array_elements(v_dok) d
              where d ->> 'typId' = 'typ-fuehrerschein' and d ->> 'deletedAt' is null
                and btrim(coalesce(d ->> 'mitarbeiterId', '')) = t ->> 'id'
              order by d ->> 'ablaufAm' desc nulls last limit 1),
            (select jsonb_strip_nulls(jsonb_build_object(
                      'nummer', case when nullif(btrim(coalesce(a ->> 'nummer', '')), '') is not null then '•••' end,
                      'klasse', a ->> 'klasse', 'gueltigBis', a ->> 'gueltigBis',
                      'geprueftAm', a ->> 'geprueftAm', 'geprueftVon', a ->> 'geprueftVon'))
               from (select v_alt -> (t ->> 'id') as a) y where jsonb_typeof(y.a) = 'object')) as fs) x
       where x.fs is not null), '{}'::jsonb));
end;
$$;
revoke all on function public.team_fahrzeuge_lesen() from public, anon;
grant execute on function public.team_fahrzeuge_lesen() to authenticated, service_role;
comment on function public.team_fahrzeuge_lesen() is
  'fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z ; voie (b) M2 14:36Z) : véhicules et permis (sans numéro) des MA planifiés avec le Teamleiter cette semaine ; ansicht.fzteam + read_from fuhrpark:team_sicht=ein ; aucun fuhrpark.* donné.';
