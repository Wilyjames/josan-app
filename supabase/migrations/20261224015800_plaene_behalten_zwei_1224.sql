-- =============================================================================
-- 20261224015800 · Z1 (24.12.2026, compte 4, audit du serveur V5) : « MEIN ZWILLING » PLUS VITE, MÊMES RÉPONSES.
-- ÉCRITE SEULEMENT : COORD la pose, sans ordre imposé. Aucune clé.
--
-- CONSTAT (production, 24.12., 23:20, lectures n° 21 et 22) : zwilling_schirm_mein_lesen 130 à 185 ms ; dedans zwilling_mein_zwilling_profil_lesen 50, qui pèse aussi seule
--   dans les paquets du Planspiel.
--   ① Douze petites fonctions en « language sql », appelées une fois par ordre ou par jour : PostgreSQL les replanifie à chaque appel.
--   ② tagesbericht_zu_vertreten demandait « qui porte cette fonction ce jour ? » pour chaque fonction et chacun des 14 jours, week-ends compris.
--   ③ v2_erinnerungen_zurueckgezogen, 65 ms : les mots exclus étaient jugés pour chaque cloche retirée, des milliers de fois.
-- CORRECTIF : ① les mêmes textes, mot pour mot, en plpgsql : le plan est gardé (la méthode de 20261223624000, SRV2). ② d'abord les jours ouvrés sans titulaire présent, chaque
--   personne et chaque jour demandés une fois ; pour ceux-là, la même question qu'avant. ③ d'abord compter par jour et par sorte, puis juger chaque sorte.
--   ①b Une lecture groupée peut vérifier l'empreinte d'une de ces fonctions avant de prendre sa voie rapide (netz_traeger_tage_1223, tagesbericht_traeger_tage_1224) :
--   elle reçoit la nouvelle empreinte, sinon la voie rapide s'éteindrait sans bruit.
-- CE QUI NE CHANGE PAS : les réponses, au caractère ; droits, signatures, volatilité, SECURITY DEFINER, search_path.
-- ROLLBACK : supabase/rollback/20261224015800_plaene_behalten_zwei_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/plaene-behalten-zwei-pglite.test.js
-- =============================================================================
do $z1$
declare
  f     record;
  g     record;
  v_def text;
  v_neu text;
  v_n   int := 0;
begin
  for f in
    select w.name, p.oid, p.prosrc, l.lanname, p.proretset, p.prosqlbody is not null as neu
      from unnest(array[
    'public.fix_eine_abwesenheit_1217_an()',
    'public.tagesbericht_abwesend_am(uuid,date)',
    'public.vernetzung_auftrag_zeile(public.zwilling_auftraege)',
    'public.zwilling_ja_satz(text,text,text)',
    'public.zwilling_ja_zeile(public.zwilling_auftraege)',
    'public.zwilling_ja_zustaendige_an()',
    'public.zwilling_profil_abwesend(text,date)',
    'public.zwilling_rueck_darf(public.zwilling_auftraege)',
    'public.zwilling_schirm_lohn(text)',
    'public.zwilling_verteil_konten(text)',
    'public.zwilling_verteil_profile(uuid)',
    'public.zwilling_zeile_profile(text[])']) w(name)
      left join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
      left join pg_catalog.pg_language l on l.oid = p.prolang
     order by w.name
  loop
    if position('Z1 20261224015800' in coalesce(f.prosrc, '')) > 0 then continue; end if;   -- déjà posée
    if f.oid is null then raise exception '20261224015800 : % fehlt', f.name; end if;
    if f.lanname <> 'sql' or f.proretset or f.neu then raise notice '20261224015800 : % ist nicht (mehr) language sql, bleibt', f.name; continue; end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    execute replace(left(v_def, position(E'\nAS $function$' in v_def) - 1), E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n') || E'\nAS ' || quote_literal(
      E'#variable_conflict use_column\nbegin return ( /* Z1 20261224015800 ' || md5(f.prosrc) || ' : le texte d''hier, mot pour mot */' || regexp_replace(f.prosrc, ';\s*$', '') || E'\n/* Z1 ende */ );\nend;');
    if (select p.prolang from pg_catalog.pg_proc p where p.oid = f.oid) = (select l.oid from pg_catalog.pg_language l where l.lanname = 'sql') then raise exception '20261224015800 : % nicht umgestellt', f.name; end if;
    select md5(replace(p.prosrc, E'\r', '')) into v_neu from pg_catalog.pg_proc p where p.oid = f.oid;
    for g in select p.oid from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and position(quote_literal(md5(replace(f.prosrc, E'\r', ''))) in p.prosrc) > 0 loop
      execute replace(pg_catalog.pg_get_functiondef(g.oid), quote_literal(md5(replace(f.prosrc, E'\r', ''))), quote_literal(v_neu));
    end loop;
    v_n := v_n + 1;
  end loop;
  raise notice '20261224015800 : % fonctions gardent leur plan', v_n;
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
  if position('20261224015800' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$    from (select k.funktion_id, k.datum, public.tagesbericht_traeger_am(k.funktion_id, k.datum) t
            from (select distinct z.funktion_id, b.a + i datum
$a$,
     $b$    from (select k.funktion_id, k.datum, public.tagesbericht_traeger_am(k.funktion_id, k.datum) t
            from (select k.funktion_id, k.datum from (select distinct z.funktion_id, b.a + i datum
$b$),
    ($a$  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'datum', x.datum, 'rang', x.t -> 'rang')
$a$,
     $b$  with inhaber as materialized (   -- 20261224015800 : die Inhaber der Funktionen, die diese Person vertreten kann, je Werktag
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
$b$),
    ($a$                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null) k) x
$a$,
     $b$                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null) k
           -- 20261224015800 : jemand vertritt nur an einem Werktag, an dem kein Inhaber da ist ; jede Person und jeder Tag einmal gefragt, der Rest geht wie bisher durch tagesbericht_traeger_am
           where extract(isodow from k.datum) < 6 and not (k.datum = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from k.datum)::int), '{}'::date[])))
             and not exists (select 1 from da where da.funktion_id = k.funktion_id and da.datum = k.datum) offset 0) k) x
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
  if position('20261224015800' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$    select to_char((n.zurueckgezogen_am at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') as tag,
           n.typ::text as typ, count(*)::integer as anzahl
      from public.notifications n
$a$,
     $b$    select to_char(y.d, 'YYYY-MM-DD') as tag, y.t as typ, y.n as anzahl from (   -- 20261224015800 : erst zählen, dann die ausgeschlossenen Wörter je Art prüfen, nicht je Zeile
    select (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date as d,
           n.typ::text as t, count(*)::integer as n
      from public.notifications n
$b$),
    ($a$       and n.zurueckgezogen_am >= (select p_von::timestamp at time zone 'Europe/Berlin') and n.zurueckgezogen_am < (select (p_bis + 1)::timestamp at time zone 'Europe/Berlin')   -- 20261224011900 : la période d'abord
       and (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date between p_von and p_bis
       and coalesce(n.typ,'') !~* '(lohn|abwesen|krank|urlaub|gesund)'
     group by 1, 2
$a$,
     $b$       and n.zurueckgezogen_am >= (select p_von::timestamp at time zone 'Europe/Berlin') and n.zurueckgezogen_am < (select (p_bis + 1)::timestamp at time zone 'Europe/Berlin')   -- 20261224011900 : la période d'abord
     group by 1, 2 offset 0) y
     where coalesce(y.t, '') !~* '(lohn|abwesen|krank|urlaub|gesund)'
$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224015800 : Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;
