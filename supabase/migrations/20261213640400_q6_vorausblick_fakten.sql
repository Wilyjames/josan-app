-- =============================================================================
-- 20261213640400 · ZWILLING Q6 — 16.6 LE VORAUSBLICK SERVEUR LIT LES FAITS, et ANNEXE 6 « UN FAIT ÉMIS AVANT L'ÉCART »
-- (Z1 HF3 ; clé zwilling:q6_konzept_1213, AUS par défaut). Fiche : docs/schalter/zwilling-q6-konzept-1213.md.
-- Dépend de 20261213050000 (zwilling_fakten), 20261213140000 (zwilling_leitstand_garde, zwilling_montag_heute),
-- 20261213640100 (zwilling_q6_an), 20261213640300 (zwilling_q6_kurz_hash).
--
-- 16.6 « l'événement nourrit les prévisions » : zwilling_vorausblick_fakten(p_wochen) lit la file commune (zwilling_fakten,
--   jamais effacée) et rend, par règle : les faits NOUVEAUX de chacune des p_wochen semaines closes (lundi Berlin, par
--   erste_am), ceux de la semaine en cours, les ouverts, ceux dont la frist tombe dans les deux jours, et la PRÉVISION de
--   la semaine prochaine = la moyenne des 4 dernières semaines closes (arrondie à 0,1) — nommée comme telle. Moins de
--   5 semaines d'historique (MINDEST_PUNKTE de lib/assistent/anomalien.js) : « zu_wenig_verlauf », aucune prévision, aucun
--   chiffre fragile. « ungewoehnlich » : la semaine en cours dépasse la médiane des semaines closes de plus de 3 écarts
--   médians absolus (SCHWELLE, même règle que reiheMessen), seulement avec l'historique suffisant. Les préavis (ci-dessous)
--   ne nourrissent pas la prévision (ils ne sont pas des écarts).
-- Annexe 6 « pas encore de fait émis avant l'écart » : zwilling_vorwarnung_melden() émet, pour chaque fait OUVERT dont la
--   frist est aujourd'hui ou demain (pas encore dépassée), UN fait « vorwarnung » (quelle ereignis, herkunft vorausblick,
--   regel frist_droht) aux MÊMES inhaber, même objet, même frist, schwere orange : l'écart n'a pas encore eu lieu. Identifiant
--   déterministe (vorwarnung:<empreinte du fait source>) : un appel répété ne double rien. Le préavis se FERME (offen=false,
--   jamais effacé) quand le fait source est fermé ou que la frist est passée — l'écart, s'il a lieu, est alors le fait source
--   lui-même. Un préavis n'en engendre jamais un autre.
-- Garde : celle du Leitstand (bureau 42501, clé Leitstand 55000) PUIS la clé Q6 (55000) ; hors borne : 22023.
-- ADDITIF : deux fonctions neuves, aucune table, aucune fonction existante re-posée. L'écriture ne touche que des lignes
-- « vorwarnung:% » de zwilling_fakten (insert / fermeture), rien d'autre. Inverse : portes fermées, rien d'effacé.
-- =============================================================================

create or replace function public.zwilling_vorausblick_fakten(p_wochen int default 8)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_mon   date;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_aus   jsonb;
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if p_wochen is null or p_wochen < 5 or p_wochen > 26 then raise exception 'Ungültige Angabe' using errcode = '22023'; end if;
  v_mon := public.zwilling_montag_heute();

  with f as (
    select z.regel, z.offen, z.frist,
           (z.erste_am at time zone 'Europe/Berlin')::date as tag
      from public.zwilling_fakten z
     where z.regel is not null and z.regel <> 'frist_droht'
  ), regeln as (
    select distinct regel from f where tag >= v_mon - 7 * p_wochen or offen
  ), reihe as (   -- une ligne par règle et par semaine close, 0 compris (une semaine sans fait est une mesure)
    select r.regel, w.i, v_mon - 7 * w.i as montag,
           (select count(*) from f where f.regel = r.regel and f.tag >= v_mon - 7 * w.i and f.tag < v_mon - 7 * (w.i - 1))::int as neu
      from regeln r cross join generate_series(1, p_wochen) w(i)
  ), stat as (
    select r.regel,
           jsonb_agg(jsonb_build_object('montag', r.montag, 'neu', r.neu) order by r.montag) as wochen,
           round(avg(r.neu) filter (where r.i <= 4), 1) as schnitt4,
           percentile_cont(0.5) within group (order by r.neu) as median
      from reihe r group by r.regel
  ), mad as (
    select s.regel, percentile_cont(0.5) within group (order by abs(r.neu - s.median)) as mad
      from stat s join reihe r on r.regel = s.regel group by s.regel
  ), erste as (   -- la première semaine où la règle a un fait : l'historique ne commence pas avant
    select regel, min(tag) as ab from f group by regel
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'regel', s.regel,
           'wochen', s.wochen,
           'diese_woche', (select count(*) from f where f.regel = s.regel and f.tag >= v_mon)::int,
           'offen', (select count(*) from f where f.regel = s.regel and f.offen)::int,
           'droht', (select count(*) from f where f.regel = s.regel and f.offen and f.frist between v_heute and v_heute + 1)::int,
           'verlauf_wochen', least(p_wochen, greatest(0, ((v_mon - e.ab) + 6) / 7)),
           'stand', case when ((v_mon - e.ab) + 6) / 7 >= 5 then 'gemessen' else 'zu_wenig_verlauf' end,
           'prognose_naechste', case when ((v_mon - e.ab) + 6) / 7 >= 5 then s.schnitt4 end,
           'prognose_art', 'schnitt_4_wochen',
           'ungewoehnlich', ((v_mon - e.ab) + 6) / 7 >= 5
                            and (select count(*) from f where f.regel = s.regel and f.tag >= v_mon) > s.median + 3 * greatest(m.mad, 1))
           order by s.schnitt4 desc nulls last, s.regel), '[]'::jsonb)
    into v_aus
    from stat s join mad m on m.regel = s.regel join erste e on e.regel = s.regel;

  return jsonb_build_object('montag_heute', v_mon, 'wochen', p_wochen, 'regeln', v_aus, 'mindest_wochen', 5);
end;
$$;
revoke all on function public.zwilling_vorausblick_fakten(int) from public, anon;
grant execute on function public.zwilling_vorausblick_fakten(int) to authenticated, service_role;

create or replace function public.zwilling_vorwarnung_melden()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich     uuid;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_neu   int := 0;
  v_zu    int := 0;
begin
  ich := public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;

  -- fermer d'abord : source fermée, disparue de la file ouverte, ou frist passée
  with zu as (
    update public.zwilling_fakten v
       set offen = false, geschlossen_am = now(), letzte_am = now()
     where v.id like 'vorwarnung:%' and v.offen
       and (v.frist is null or v.frist < v_heute
            or not exists (select 1 from public.zwilling_fakten s where s.id = v.daten ->> 'quelle_fakt' and s.offen))
    returning 1)
  select count(*) into v_zu from zu;

  with neu as (
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
    select 'vorwarnung:' || public.zwilling_q6_kurz_hash(s.id), 'ereignis', 'vorausblick', 'frist_droht', s.objekt_art, s.objekt_ref,
           left((case when s.frist = v_heute then 'Frist heute: ' else 'Frist morgen: ' end) || s.titel, 300),
           jsonb_build_object('quelle_fakt', s.id, 'quelle_regel', s.regel, 'vor_der_abweichung', true),
           s.frist, 'orange', s.inhaber, s.geschuetzt, array[ich]
      from public.zwilling_fakten s
     where s.offen and s.frist between v_heute and v_heute + 1
       and s.id not like 'vorwarnung:%' and coalesce(s.regel, '') <> 'frist_droht'
    on conflict (id) do update
      set offen = true, geschlossen_am = null, letzte_am = now(), titel = excluded.titel, frist = excluded.frist,
          inhaber = excluded.inhaber
      where not z.offen or z.titel is distinct from excluded.titel
    returning (xmax = 0) as eingefuegt)
  select count(*) filter (where eingefuegt) into v_neu from neu;

  return jsonb_build_object('neu', v_neu, 'geschlossen', v_zu,
    'offen', (select count(*) from public.zwilling_fakten where id like 'vorwarnung:%' and offen));
end;
$$;
revoke all on function public.zwilling_vorwarnung_melden() from public, anon;
grant execute on function public.zwilling_vorwarnung_melden() to authenticated, service_role;
