-- LOTS-RESTES, 24.12.2026, pour COORD2. LECTURE SEULE : des nombres, aucun nom, aucun montant, aucune écriture.
-- Leistungsnachweis : les jours REFUSÉS qu'un « Akzeptieren » de la carte entière a pris avec lui (avant c4/h98-ln-karte-abgelehnt-1224).
-- On le reconnaît ainsi : la ligne du jour dit encore « abgelehnt », et la carte, confirmée APRÈS ce refus, nomme ce jour (ou n'en nomme aucun = tous).
--   mit_neuem_ln   : un LN plus neuf, pas refusé, couvre ce jour par sa période → l'acceptation est juste, rien à reprendre.
--   ohne_neuen_ln  : aucun nouveau LN → c'est le défaut. ln_kreuz / re_kreuz : ces jours-là portent au plan la croix LN (facturable) / RE (déjà facturé).
--   ohne_uhrzeit   : l'heure du refus ou de la carte manque, l'ordre ne se lit pas → à regarder à la main, pas compté ailleurs.
-- Limite : un jour SANS ligne propre, couvert par la période d'un LN refusé d'un autre jour, n'est pas compté.
with st as (select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end j from public.app_state where key = 'state:ln'),
e as (select x.key k, x.value r, regexp_replace(x.key, '\|[^|]*$', '') kasten, substring(x.key from '[^|]*$') ende
        from st, jsonb_each(case when jsonb_typeof(j) = 'object' then j else '{}' end) x where jsonb_typeof(x.value) = 'object'),
z as (select *, regexp_match(kasten, '^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})\|(\d+)$') m,
             greatest(nullif(r ->> 'ts', '')::timestamptz, nullif(r ->> 'pruefTs', '')::timestamptz) zeit from e),
tag as (select *, ende::int d, m[6]::int bi, make_date(2000 + m[5]::int - case when m[2]::int > m[4]::int then 1 else 0 end, m[2]::int, m[1]::int) montag
          from z where ende ~ '^[0-6]$' and m is not null),
box as (select * from z where ende = 'box' and r -> 'bestaetigt' = 'true'),
fall as (select t.*, (t.zeit is null or b.zeit is null) ohne_zeit,
                exists (select 1 from tag n where n.kasten = t.kasten and n.d <> t.d and n.r ->> 'st' in ('hochgeladen', 'digital', 'geprueft', 'whatsapp', 'excel') and n.zeit > t.zeit
                           and to_char(t.montag + t.d, 'YYYY-MM-DD') between n.r #>> '{zeitraum,von}' and n.r #>> '{zeitraum,bis}') neu
           from tag t join box b on b.kasten = t.kasten
          where t.r ->> 'st' = 'abgelehnt' and (b.zeit > t.zeit or t.zeit is null or b.zeit is null)
            and (jsonb_typeof(b.r -> 'tage') is distinct from 'array' or b.r -> 'tage' @> to_jsonb(t.d))),
kreuz as (select f.*, upper(btrim(coalesce(s.roh ->> 3, ''))) = 'X' ln, upper(btrim(coalesce(s.roh ->> 5, ''))) = 'X' re
            from fall f left join public.plan_wochen w on w.monday = f.montag and w.deleted_at is null
                        left join public.plan_bloecke p on p.woche_id = w.id and p.block_index = f.bi
                        left join public.schichten s on s.block_id = p.id and s.wochentag = f.d)
select coalesce(to_char(montag + d, 'YYYY-MM'), 'ZUSAMMEN') monat, count(distinct kasten) kaesten, count(distinct k) abgelehnte_tage_akzeptiert,
       count(distinct k) filter (where neu and not ohne_zeit) mit_neuem_ln, count(distinct k) filter (where not neu and not ohne_zeit) ohne_neuen_ln,
       count(distinct k) filter (where not neu and not ohne_zeit and ln) davon_ln_kreuz, count(distinct k) filter (where not neu and not ohne_zeit and re) davon_re_kreuz,
       count(distinct k) filter (where ohne_zeit) ohne_uhrzeit
  from kreuz group by rollup (to_char(montag + d, 'YYYY-MM')) order by 1;
