-- 20261224015800, retour : chaque fonction redevient « language sql » avec son corps d'avant, au caractère (l'empreinte est dans le corps). Rejouable.
do $z1$
declare
  f      record;
  g      record;
  v_def  text;
  v_kern text;
  v_src  text;
  v_ende text;
begin
  for f in select p.oid, p.prosrc, substring(p.prosrc from 'Z1 20261224015800 ([0-9a-f]{32})') as md5 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and position('/* Z1 20261224015800 ' in p.prosrc) > 0
  loop
    v_kern := split_part(split_part(f.prosrc, 'mot pour mot */', 2), E'\n/* Z1 ende */', 1);
    v_src := null;
    foreach v_ende in array array[E';\n', ';', '', E'\n', E';\r\n', E';\n\n', E'; ', E'\r\n'] loop if md5(v_kern || v_ende) = f.md5 then v_src := v_kern || v_ende; end if; end loop;
    if v_src is null then raise exception '20261224015800 inverse : % wurde danach geändert', f.oid::regprocedure; end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    execute replace(left(v_def, position(E'\nAS $function$' in v_def) - 1), E'\n LANGUAGE plpgsql\n', E'\n LANGUAGE sql\n') || E'\nAS ' || quote_literal(v_src);
    -- les lectures groupées qui surveillent l'empreinte reçoivent de nouveau celle d'avant
    for g in select p.oid from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and position(quote_literal(md5(replace(f.prosrc, E'\r', ''))) in p.prosrc) > 0 loop
      execute replace(pg_catalog.pg_get_functiondef(g.oid), quote_literal(md5(replace(f.prosrc, E'\r', ''))), quote_literal(md5(replace(v_src, E'\r', ''))));
    end loop;
  end loop;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.tagesbericht_zu_vertreten(uuid,date,date)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224015800 : tagesbericht_zu_vertreten fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224015800' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$    from (select k.funktion_id, k.datum, public.tagesbericht_traeger_am(k.funktion_id, k.datum) t
            from (select k.funktion_id, k.datum from (select distinct z.funktion_id, b.a + i datum
$a$,
     $b$    from (select k.funktion_id, k.datum, public.tagesbericht_traeger_am(k.funktion_id, k.datum) t
            from (select distinct z.funktion_id, b.a + i datum
$b$),
    ($a$  with inhaber as materialized (   -- 20261224015800 : die Inhaber der Funktionen, die diese Person vertreten kann, je Werktag
    select distinct h.funktion_id, h.profil_id, b.a + i datum
      from (select greatest(p_von, public.tagesbericht_heute() - 7) a, least(p_bis, public.tagesbericht_heute() + 90) e) b
      cross join lateral generate_series(0, b.e - b.a) i
      join public.tagesbericht_zuordnungen h on h.art = 'haupt' and h.archiviert_am is null and h.gueltig_ab <= b.a + i and (h.gueltig_bis is null or h.gueltig_bis >= b.a + i)
     where extract(isodow from b.a + i) < 6
       and h.funktion_id in (select v.funktion_id from public.tagesbericht_zuordnungen v where v.profil_id = p_profil and v.art = 'vertretung' and v.archiviert_am is null)
  ), anwesend as materialized (
    select d.profil_id, d.datum from (select distinct i.profil_id, i.datum from inhaber i) d where not public.tagesbericht_abwesend_am(d.profil_id, d.datum)
  ), da as materialized (
    select distinct i.funktion_id, i.datum from inhaber i join anwesend a on a.profil_id = i.profil_id and a.datum = i.datum
  )
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'datum', x.datum, 'rang', x.t -> 'rang')
$a$,
     $b$  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'datum', x.datum, 'rang', x.t -> 'rang')
$b$),
    ($a$                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null) k
           -- 20261224015800 : jemand vertritt nur an einem Werktag, an dem kein Inhaber da ist ; jede Person und jeder Tag einmal gefragt, der Rest geht wie bisher durch tagesbericht_traeger_am
           where extract(isodow from k.datum) < 6 and not (k.datum = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from k.datum)::int), '{}'::date[])))
             and not exists (select 1 from da where da.funktion_id = k.funktion_id and da.datum = k.datum) offset 0) k) x
$a$,
     $b$                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null) k) x
$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224015800 : Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.v2_erinnerungen_zurueckgezogen(date,date)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224015800 : v2_erinnerungen_zurueckgezogen fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224015800' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$    select to_char(y.d, 'YYYY-MM-DD') as tag, y.t as typ, y.n as anzahl from (   -- 20261224015800 : erst zählen, dann die ausgeschlossenen Wörter je Art prüfen, nicht je Zeile
    select (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date as d,
           n.typ::text as t, count(*)::integer as n
      from public.notifications n
$a$,
     $b$    select to_char((n.zurueckgezogen_am at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') as tag,
           n.typ::text as typ, count(*)::integer as anzahl
      from public.notifications n
$b$),
    ($a$       and n.zurueckgezogen_am >= (select p_von::timestamp at time zone 'Europe/Berlin') and n.zurueckgezogen_am < (select (p_bis + 1)::timestamp at time zone 'Europe/Berlin')   -- 20261224011900 : la période d'abord
     group by 1, 2 offset 0) y
     where coalesce(y.t, '') !~* '(lohn|abwesen|krank|urlaub|gesund)'
$a$,
     $b$       and n.zurueckgezogen_am >= (select p_von::timestamp at time zone 'Europe/Berlin') and n.zurueckgezogen_am < (select (p_bis + 1)::timestamp at time zone 'Europe/Berlin')   -- 20261224011900 : la période d'abord
       and (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date between p_von and p_bis
       and coalesce(n.typ,'') !~* '(lohn|abwesen|krank|urlaub|gesund)'
     group by 1, 2
$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224015800 : Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;
