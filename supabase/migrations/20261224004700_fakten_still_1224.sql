-- =============================================================================
-- 20261224004700 · SRV2 (24.12.2026, compte 4) — UN FAIT DU ZWILLING REDIT SANS CHANGEMENT NE SE RÉÉCRIT PAS.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT : chaque navigateur du bureau redit tous ses faits à chaque passage ; zwilling_fakten_melden réécrivait chaque ligne pour la seule
--   heure « letzte_am » (150 faits : 94 Ko de journal, lus ensuite par le temps réel).
-- CORRECTIF : la règle déjà en service pour les miroirs (clé zwilling:echo_still_1216, 16.12.) : même contenu, même témoin, moins de dix
--   minutes, et aucun retrait plus récent : la ligne reste. Les nombres rendus (neu, bestaetigt, geschlossen) restent les mêmes.
-- CE QUI CHANGE : « letzte_am » peut avoir jusqu'à dix minutes de retard. Les lectures la comparent à 24 heures au moins.
-- CLÉ : zwilling:echo_still_1216 (déjà « an » en production). AUS : chaque fait réécrit, comme hier.
-- INVERSE : supabase/rollback/20261224004700_fakten_still_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/fakten-still-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_def text; v_n int; v_oid oid;
begin
  for r in select * from (values
    (1, 'public.zwilling_fakten_melden(text,text[],jsonb)', 'v_still boolean',
     $q$  v_ein boolean;   -- SRV2 20261223623000$q$,
     $q$  v_ein boolean;   -- SRV2 20261223623000
  v_still boolean := public.zwilling_echo_still_an();   -- 20261224004700 : clé zwilling:echo_still_1216 (AUS : faux, chaque fait réécrit comme hier)$q$),
    (2, 'public.zwilling_fakten_melden(text,text[],jsonb)', '20261224004700 : un fait redit',
     $q$            melder = case when ich = any (z.melder) then z.melder else z.melder || ich end,
            offen = true, geschlossen_am = null, letzte_am = now()
      returning z.id, (xmax = 0) as neu
    )
    select coalesce(array_agg(e.id), '{}'::text[]), count(*) filter (where e.neu), count(*) filter (where not e.neu) into ids, n_neu, n_alt from ein e;$q$,
     $q$            melder = case when ich = any (z.melder) then z.melder else z.melder || ich end,
            offen = true, geschlossen_am = null, letzte_am = now()
        -- 20261224004700 : un fait redit tel quel, par le même témoin, dans les dix minutes ne se réécrit pas (même règle que zwilling_netz_spiegeln)
        where not v_still or z.letzte_am < now() - interval '10 minutes' or not z.offen or z.geschlossen_am is not null or not (ich = any (z.melder))
           or (z.titel, z.daten, z.frist, z.schwere, z.katalog_id) is distinct from
              (excluded.titel, excluded.daten, excluded.frist, excluded.schwere, coalesce(excluded.katalog_id, z.katalog_id))
           or exists (select 1 from public.zwilling_rueckzug r where r.fakt_id = z.id and r.am >= z.letzte_am)   -- un retrait plus récent : l'heure doit avancer (zwilling_zeuge_merken)
           or z.inhaber is distinct from (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y)
      returning z.id, (xmax = 0) as neu
    ), dabei as (select r.id from roh r where not (r.schutz and cardinality(r.inh) = 0))
    select (select coalesce(array_agg(d.id), '{}'::text[]) from dabei d), count(*) filter (where e.neu), (select count(*) from dabei) - count(*) filter (where e.neu) into ids, n_neu, n_alt from ein e;$q$)
  ) w(nr, f, marke, alt, neu) order by nr loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise notice '20261224004700 : % fehlt, nichts zu tun', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
    if position(r.marke in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224004700 : Anker % : % mal gefunden (erwartet : 1) in %', r.nr, v_n, r.f; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
