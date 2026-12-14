-- =============================================================================
-- 20261213660900 · N3 · ENGPASS JE TRÄGER — LE GOULOT DES ABLÄUFE, PAR TITULAIRE
-- (Z1, lot N3 « reste Q2 », contre-audit 6.A1, 13.12.2026 ; clé n3:q2_reste_1213, AUS par défaut).
-- L'Ablauf-Kontrolle (20261213080000 et suivantes) dit chaque écart d'un Ablauf à son modèle, porteur dit par son PROFIL,
-- sans nom. Il manquait le goulot PAR TITULAIRE : quelle personne tient le plus d'étapes ouvertes ou en retard, combien,
-- la plus ancienne, et ce qui attend derrière elle (dossiers, étapes suivantes, heures d'attente).
--
-- ADDITIF SEULEMENT : deux fonctions neuves (n3_engpass_an, n3_engpass_traeger). Aucune table créée ni modifiée, aucune
-- donnée écrite ni effacée, aucune fonction existante remplacée, aucune table de paie lue, aucune donnée de santé (une
-- absence est une absence : le motif n'est jamais lu).
--   · n3_engpass_traeger() — LECTURE (SECURITY DEFINER, search_path vide) :
--       clé ≠ « an » → 55000 ; appelant ≠ Geschäftsführung / Administrator PAR SON PROFIL PRINCIPAL (drole, compte de
--       bureau actif ; jamais l'union drole + droles) → 42501 — ce sont les profils qui voient le Leitstand aujourd'hui.
--     Lit les mêmes sources que l'Ablauf-Kontrolle : state:ketten (Ketten « funktion_folge » non abandonnées, étapes de
--     kontext.folge.schritte) et leurs tâches dans state:koordination. Une étape OUVERTE (tâche ni erledigt, geprueft,
--     storniert, verworfen) est rangée chez son titulaire :
--       ① la personne nommée sur la tâche (besitzerId) ;
--       ② sinon le titulaire « haupt » en vigueur de la fonction de l'étape (tagesbericht_zuordnungen) ;
--       ③ sinon, tâche au profil (besitzerRolle) tenu par UN seul compte : ce compte ;
--       ④ sinon le profil lui-même (plusieurs comptes) ; sans rien : « ohne Träger ».
--     Par titulaire : étapes ouvertes, en retard (Frist passée), plus grand retard (jours), la plus ancienne étape, dossiers
--     (Abläufe) bloqués, étapes suivantes qui attendent, heures d'attente (Σ depuis l'ouverture de chaque étape), absent
--     aujourd'hui, et une Vertretung PRÉSENTE à proposer (Vertretung de la fonction, sinon du profil) — un indice, rien n'est
--     réattribué. Le nom affiché est celui du compte (comme zwilling_regler_titulare, Leitung seulement) ; aucun courriel,
--     aucun identifiant de compte ne sort (clé de ligne hachée).
-- Aucune garde qui lève à la pose. ROLLBACK : supabase/rollback/20261213660900_n3_engpass_traeger_inverse.sql
-- BANC : src/__tests__/n3-q2-1213/5-engpass-traeger-pglite.test.js
-- =============================================================================

create or replace function public.n3_engpass_an()
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  return coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an';
end;
$$;
revoke all on function public.n3_engpass_an() from public, anon, authenticated;
grant execute on function public.n3_engpass_an() to service_role;

create or replace function public.n3_engpass_traeger()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_ketten jsonb; v_todos jsonb; v_roh text; v_tmap jsonb;
  v_d jsonb; v_s jsonb; v_t jsonb;
  v_id text; v_modell text; v_name text; v_anz int; v_nr int; v_fn text;
  v_uid uuid; v_rolle text; v_konten uuid[]; v_schl text; v_frist date; v_seit timestamptz; v_std numeric;
  v_rows jsonb := '[]'::jsonb;
  v_out jsonb;
begin
  if not public.n3_engpass_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)
                                   and p.drole in ('chefin', 'master')) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;

  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' or jsonb_typeof(v_todos) is distinct from 'array' then
    return jsonb_build_object('gelesen', false, 'tag', v_tag, 'traeger', '[]'::jsonb);
  end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;

  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    v_name := left(coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell), 120);
    v_anz := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_fn := nullif(v_s ->> 'funktion_id', '');
      v_uid := null; v_rolle := nullif(v_t ->> 'besitzerRolle', ''); v_konten := null;
      -- ① la personne de la tâche
      if coalesce(v_t ->> 'besitzerId', '') <> '' then
        select p.id into v_uid from public.profiles p
         where lower(btrim(p.email)) = lower(btrim(v_t ->> 'besitzerId')) and coalesce(p.aktiv, true) limit 1;
      end if;
      -- ② le titulaire « haupt » en vigueur de la fonction de l'étape
      if v_uid is null and v_fn is not null and to_regclass('public.tagesbericht_zuordnungen') is not null then
        select z.profil_id into v_uid from public.tagesbericht_zuordnungen z join public.profiles p on p.id = z.profil_id
         where z.funktion_id = v_fn and z.art = 'haupt' and z.archiviert_am is null
           and z.gueltig_ab <= v_tag and (z.gueltig_bis is null or z.gueltig_bis >= v_tag) and coalesce(p.aktiv, true)
         order by z.gueltig_ab, z.profil_id limit 1;
      end if;
      -- ③ un profil tenu par un seul compte
      if v_uid is null and v_rolle is not null then
        v_konten := coalesce(public.zwilling_profil_konten(v_rolle), '{}'::uuid[]);
        if cardinality(v_konten) = 1 then v_uid := v_konten[1]; end if;
      end if;
      v_schl := case when v_uid is not null then 'p:' || v_uid::text when v_rolle is not null then 'r:' || v_rolle else 'ohne' end;
      v_frist := case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end;
      v_seit := case when coalesce(v_t ->> 'createdAt', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then (v_t ->> 'createdAt')::timestamptz end;
      v_std := case when v_seit is null or v_seit > now() then 0 else extract(epoch from (now() - v_seit)) / 3600.0 end;
      v_rows := v_rows || jsonb_build_array(jsonb_build_object('k', v_schl, 'uid', v_uid, 'rolle', v_rolle, 'fn', v_fn,
        'kette', v_id, 'name', v_name, 'nr', v_nr, 'anzahl', v_anz, 'titel', left(coalesce(v_s ->> 'titel', ''), 160),
        'frist', v_frist, 'tage', case when v_frist is not null and v_frist < v_tag then v_tag - v_frist else 0 end,
        'seit', v_seit, 'stunden', v_std));
    end loop;
  end loop;

  select coalesce(jsonb_agg(g.x order by (g.x ->> 'verspaetet')::int desc, (g.x ->> 'offen')::int desc,
                                         (g.x ->> 'max_tage')::int desc, (g.x ->> 'wartestunden')::numeric desc, g.x ->> 'schluessel'), '[]'::jsonb)
    into v_out
    from (
      select jsonb_build_object(
        'schluessel', left(md5(r.k), 12),
        'art', case when (array_agg(r.uid))[1] is not null then 'person' when min(r.rolle) is not null then 'profil' else 'ohne' end,
        'name', case when (array_agg(r.uid))[1] is not null
                     then (select coalesce(nullif(btrim(p.name), ''), 'Ohne Namen') from public.profiles p where p.id = (array_agg(r.uid))[1]) end,
        'profil', case when (array_agg(r.uid))[1] is not null
                       then (select p.drole from public.profiles p where p.id = (array_agg(r.uid))[1]) else min(r.rolle) end,
        'abwesend', case when (array_agg(r.uid))[1] is not null then coalesce(public.zwilling_konto_abwesend((array_agg(r.uid))[1], v_tag), false)
                         when min(r.rolle) is not null then coalesce(public.zwilling_profil_abwesend(min(r.rolle), v_tag), false) else false end,
        'offen', count(*),
        'verspaetet', count(*) filter (where r.tage > 0),
        'max_tage', coalesce(max(r.tage), 0),
        'faelle', count(distinct r.kette),
        'folgeschritte', coalesce(sum(greatest(r.anzahl - r.nr, 0)), 0),
        'wartestunden', round(coalesce(sum(r.stunden), 0)),
        'aeltester', (array_agg(jsonb_build_object('name', r.name, 'titel', r.titel, 'nr', r.nr, 'anzahl', r.anzahl,
                                                   'seit', left(r.seit::text, 10), 'frist', r.frist, 'tage', r.tage)
                                order by r.seit nulls last, r.tage desc, r.kette, r.nr))[1],
        'vertretung', (
          select v from (
            select jsonb_build_object('art', 'person', 'name', coalesce(nullif(btrim(p.name), ''), 'Ohne Namen'), 'profil', p.drole) v, 0 o, z.rang, z.funktion_id
              from public.tagesbericht_zuordnungen z join public.profiles p on p.id = z.profil_id
             where z.funktion_id = any (array_remove(array_agg(r.fn), null)) and z.art = 'vertretung' and z.archiviert_am is null
               and z.gueltig_ab <= v_tag and (z.gueltig_bis is null or z.gueltig_bis >= v_tag) and coalesce(p.aktiv, true)
               and p.id is distinct from (array_agg(r.uid))[1] and not coalesce(public.zwilling_konto_abwesend(p.id, v_tag), false)
            union all
            select jsonb_build_object('art', 'profil', 'profil', zv.vertretung) v, 1 o, null, null
              from public.zwilling_vertretung zv
             where zv.vertretung is not null
               and zv.profil = coalesce((select p.drole from public.profiles p where p.id = (array_agg(r.uid))[1]), min(r.rolle))
               and not coalesce(public.zwilling_profil_abwesend(zv.vertretung, v_tag), false)
          ) c order by c.o, c.rang nulls last, c.funktion_id limit 1)
      ) x
      from jsonb_to_recordset(v_rows) r(k text, uid uuid, rolle text, fn text, kette text, name text, nr int, anzahl int, titel text,
                                         frist date, tage int, seit timestamptz, stunden numeric)
      group by r.k
    ) g;

  return jsonb_build_object('gelesen', true, 'tag', v_tag, 'schritte', jsonb_array_length(v_rows),
                            'traeger', coalesce((select jsonb_agg(e) from (select e from jsonb_array_elements(v_out) e limit 12) s), '[]'::jsonb));
end;
$$;
revoke all on function public.n3_engpass_traeger() from public, anon;
grant execute on function public.n3_engpass_traeger() to authenticated, service_role;
