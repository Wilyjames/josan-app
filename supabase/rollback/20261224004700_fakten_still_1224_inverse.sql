-- INVERSE de 20261224004700_fakten_still_1224 : chaque fonction retrouve son corps d'avant, au caractère. Rejouable.
do $do$
declare
  r record; v_def text; v_n int; v_oid oid;
begin
  for r in select * from (values
    (1, 'public.zwilling_fakten_melden(text,text[],jsonb)',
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
    select (select coalesce(array_agg(d.id), '{}'::text[]) from dabei d), count(*) filter (where e.neu), (select count(*) from dabei) - count(*) filter (where e.neu) into ids, n_neu, n_alt from ein e;$q$,
     $q$            melder = case when ich = any (z.melder) then z.melder else z.melder || ich end,
            offen = true, geschlossen_am = null, letzte_am = now()
      returning z.id, (xmax = 0) as neu
    )
    select coalesce(array_agg(e.id), '{}'::text[]), count(*) filter (where e.neu), count(*) filter (where not e.neu) into ids, n_neu, n_alt from ein e;$q$),
    (2, 'public.zwilling_fakten_melden(text,text[],jsonb)',
     $q$  v_ein boolean;   -- SRV2 20261223623000
  v_still boolean := public.zwilling_echo_still_an();   -- 20261224004700 : clé zwilling:echo_still_1216 (AUS : faux, chaque fait réécrit comme hier)$q$,
     $q$  v_ein boolean;   -- SRV2 20261223623000$q$)
  ) w(nr, f, alt, neu) order by nr loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then continue; end if;
    v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then continue; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
