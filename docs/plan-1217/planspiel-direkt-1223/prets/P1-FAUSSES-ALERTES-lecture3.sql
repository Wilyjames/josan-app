-- P1 · 24.12.2026 — TROISIÈME LECTURE : d'où viennent les « rechnung_fehlt » ouverts ? SELECT seuls, des COMPTES, aucun nom, aucune id.
-- Correction : @1 de la lecture 2 ne valait rien. Elle lisait le lundi de la semaine comme un jour nu ; c'est peut-être un horodatage, et alors aucune semaine n'était lue. @1 ici le montre.

-- @1 les semaines : combien, et sous quelle forme est leur lundi
with w as (select nullif(s.value, '')::jsonb v from public.app_state s where s.key like 'plan:week:%')
select count(*) semaines, count(*) filter (where public.uk_js_tag(v ->> 'monday') is not null) lundi_jour_nu, count(*) filter (where public.kv_ts(v ->> 'monday') is not null) lundi_lisible,
       count(*) filter (where (public.kv_ts(v ->> 'monday') at time zone 'Europe/Berlin')::date between (now() at time zone 'Europe/Berlin')::date - 96 and (now() at time zone 'Europe/Berlin')::date) des_90_jours from w where jsonb_typeof(v) = 'object';

-- @2 chaque cas ouvert d'un seul Kasten : le Kasten aujourd'hui (une ligne par état ; « redit » = redit depuis moins d'un jour)
with w as (select lower(x.v ->> 'tag') ltag, x.v from (select nullif(s.value, '')::jsonb v from public.app_state s where s.key like 'plan:week:%') x where jsonb_typeof(x.v) = 'object'),
f as (select z.letzte_am, z.melder, split_part(z.id, ':', 3) k from public.zwilling_fakten z where z.offen and z.regel = 'rechnung_fehlt' and z.id not like '%aelter|%'),
b as (select f.*, w.v is not null woche_da, w.v ->> 'tag' tag, substring(f.k from '\|(\d+)$') bi, w.v -> 'blocks' -> (substring(f.k from '\|(\d+)$'))::int b, (public.kv_ts(w.v ->> 'monday') at time zone 'Europe/Berlin')::date mo
        from f left join w on w.ltag = substring(f.k from '^(.*)\|\d+$')),
c as (select b.*, btrim(coalesce(b.b ->> 'rn', '')) <> '' numero,
        (select coalesce(bool_and(btrim(coalesce(d ->> 5, '')) <> ''), false) from jsonb_array_elements(case when jsonb_typeof(b.b -> 'd') = 'array' then b.b -> 'd' else '[]'::jsonb end) d where jsonb_typeof(d) = 'array' and coalesce(d ->> 0, '') <> '' and coalesce(d ->> 6, '') <> 'Storniert') re,
        exists (select 1 from public.app_state s, jsonb_each(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'object' then nullif(s.value, '')::jsonb else '{}'::jsonb end) e where s.key = 'state:ln' and starts_with(e.key, b.tag || '|' || b.bi) and jsonb_typeof(e.value) = 'object'
          and split_part(e.key, '|', 2) = b.bi and (e.value ->> 'st' in ('geprueft', 'whatsapp', 'excel') or e.value -> 'bestaetigt' = 'true'::jsonb)) ln_plan,
        exists (select 1 from public.ausgangsdokumente a, jsonb_array_elements(case when jsonb_typeof(a.daten -> 'entscheidungen') = 'array' then a.daten -> 'entscheidungen' else '[]'::jsonb end) e
          where a.vorlage like 'LNW-%' and a.zustand not in ('archiviert', 'abgelehnt') and e ->> 'art' = 'angenommen' and (a.baustelle = b.tag || '|' || b.bi or a.daten -> 'baustellen' ? (b.tag || '|' || b.bi))) ln_postfach from b)
select case when not woche_da then '1 semaine absente' when b is null then '2 Kasten supprimé' when numero then '3 numéro posé' when re then '4 RE coché' when mo + 6 >= (now() at time zone 'Europe/Berlin')::date then '5 semaine pas finie'
            when mo + 6 < (now() at time zone 'Europe/Berlin')::date - 90 then '6 plus vieux que 90 jours' when not ln_plan and not ln_postfach then '7 aucun LN accepté' when ln_plan then '8 vrai, LN accepté au plan' else '9 vrai, LN accepté au Postfach' end etat,
       count(*) cas, count(*) filter (where letzte_am >= now() - interval '1 day') redits, max(cardinality(melder)) temoins_max from c group by 1 order by 1;

-- @3 le monde entier, 90 jours : Kästen sans numéro ni RE, par source du LN accepté (ce que la règle devrait trouver, avant sa règle d'un jour ouvré)
with w as (select x.v ->> 'tag' tag, (public.kv_ts(x.v ->> 'monday') at time zone 'Europe/Berlin')::date mo, x.v from (select nullif(s.value, '')::jsonb v from public.app_state s where s.key like 'plan:week:%') x where jsonb_typeof(x.v) = 'object'),
k as (select w.tag || '|' || (b.n - 1) k from w, jsonb_array_elements(case when jsonb_typeof(w.v -> 'blocks') = 'array' then w.v -> 'blocks' else '[]'::jsonb end) with ordinality b(b, n)
       where w.mo + 6 < (now() at time zone 'Europe/Berlin')::date and w.mo + 6 >= (now() at time zone 'Europe/Berlin')::date - 90 and btrim(coalesce(b.b ->> 'rn', '')) = ''
         and (select count(*) > 0 and not bool_and(btrim(coalesce(d ->> 5, '')) <> '') from jsonb_array_elements(case when jsonb_typeof(b.b -> 'd') = 'array' then b.b -> 'd' else '[]'::jsonb end) d where jsonb_typeof(d) = 'array' and coalesce(d ->> 0, '') <> '' and coalesce(d ->> 6, '') <> 'Storniert')),
l as (select distinct split_part(e.key, '|', 1) || '|' || split_part(e.key, '|', 2) k from public.app_state s, jsonb_each(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'object' then nullif(s.value, '')::jsonb else '{}'::jsonb end) e
       where s.key = 'state:ln' and jsonb_typeof(e.value) = 'object' and (e.value ->> 'st' in ('geprueft', 'whatsapp', 'excel') or e.value -> 'bestaetigt' = 'true'::jsonb)),
p as (select a.baustelle k from public.ausgangsdokumente a where a.vorlage like 'LNW-%' and a.zustand not in ('archiviert', 'abgelehnt') and jsonb_typeof(a.daten -> 'entscheidungen') = 'array' and a.daten -> 'entscheidungen' @> '[{"art":"angenommen"}]'
      union select x from public.ausgangsdokumente a, jsonb_array_elements_text(case when jsonb_typeof(a.daten -> 'baustellen') = 'array' then a.daten -> 'baustellen' else '[]'::jsonb end) x where a.vorlage like 'LNW-%' and a.zustand not in ('archiviert', 'abgelehnt') and jsonb_typeof(a.daten -> 'entscheidungen') = 'array' and a.daten -> 'entscheidungen' @> '[{"art":"angenommen"}]')
select count(*) sans_numero, count(*) filter (where k in (select k from l)) ln_plan, count(*) filter (where k in (select k from p)) ln_postfach, count(*) filter (where k in (select k from l) or k in (select k from p)) l_un_ou_l_autre from k;

-- @4 le registre : la clé existe-t-elle ? depuis quand vide ? des factures ailleurs (numéros posés aux Kästen, zuordnung) ?
select (select count(*) from public.app_state where key = 'state:rechnreg') cle_presente, (select updated_at::date from public.app_state where key = 'state:rechnreg') derniere_ecriture,
       (select count(*) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'blocks') = 'array' then nullif(s.value, '')::jsonb -> 'blocks' else '[]'::jsonb end) b where s.key like 'plan:week:%' and btrim(coalesce(b ->> 'rn', '')) <> '') kaesten_avec_numero;
