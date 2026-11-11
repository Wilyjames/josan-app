-- =============================================================================
--  A.mig, 11.11.2026 : COMPTE DES CASES TOUCHÉES PAR LA LIMITE DE 20261111430000.
--  LECTURE SEULE. Un SELECT, qui n'appelle que des fonctions STABLE. Aucune écriture.
--  À jouer AVANT le passage de schicht:nach_versand_streng à AN, staging puis prod.
--  Il marche aussi avant la pose de 430000 : il n'utilise que schicht_sicht_fuer_ma(text, uuid, date),
--  qui existe depuis 20261106150600.
--
--  Une case est TOUCHÉE si l'interrupteur AN la fait passer de « confirmable » à « refusée » :
--   * Zuweisung pas encore bestaetigt (offen, pendeln, abgelehnt). trg_05 ne juge qu'un
--     UPDATE OF status, donc une ligne déjà bestaetigt n'est pas touchée (elle est comptée à part,
--     pour information) ;
--   * jour passé à Berlin ;
--   * sicht(aujourd'hui) = 'ok', mais sicht(sans l'exception du jour passé, p_heute = 1900-01-01) <> 'ok'.
--  Le régime se lit par semaine et par personne :
--   * « copie » : l'homme a une copie quelque part dans la semaine (index 17). La case touchée
--     n'est alors PAS la sienne : elle a été ajoutée après l'envoi. C'est le but du refus.
--   * « sans_copie » : régime d'avant le 07.11. On ne sait pas séparer un jour envoyé puis re-daté
--     d'un jour ajouté après l'envoi. C'est la BORNE HAUTE de la limite.
--  Le régime est APPROCHÉ : le nom est normalisé par trim et espaces simples ; le juge, lui, retire
--  aussi les espaces Unicode. Le verdict « touchée » est exact, car il vient du juge lui-même.
-- =============================================================================
with c as (
  select z.status, s.datum, (s.datum - ((extract(isodow from s.datum)::int) - 1))::date as montag,
         (regexp_match(s.source_key, '^plan:(.+):b[0-9]+:t[0-6]$'))[1] as woche_tag,
         lower(regexp_replace(btrim(m.name), '\s+', ' ', 'g')) as nk,
         public.schicht_sicht_fuer_ma(s.source_key, z.mitarbeiter_id) as sicht_heute,
         public.schicht_sicht_fuer_ma(s.source_key, z.mitarbeiter_id, date '1900-01-01') as sicht_streng
    from public.zuweisungen z
    join public.schichten s on s.id = z.schicht_id
    left join public.mitarbeiter m on m.id = z.mitarbeiter_id
   where s.source_key like 'plan:%'
     and s.datum < (now() at time zone 'Europe/Berlin')::date
), t as (
  select c.*,
         case when exists (
           select 1 from public.app_state a,
                  jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'blocks') = 'array' then a.value::jsonb -> 'blocks' else '[]'::jsonb end) bl(x),
                  jsonb_array_elements(case when jsonb_typeof(bl.x -> 'd') = 'array' then bl.x -> 'd' else '[]'::jsonb end) tg(y)
            where a.key = 'plan:week:' || c.woche_tag
              and jsonb_typeof(tg.y) = 'array' and jsonb_typeof(tg.y -> 17) = 'object'
              and jsonb_typeof(tg.y -> 17 -> c.nk) = 'object')
         then 'copie' else 'sans_copie' end as regime
    from c
   where c.sicht_heute = 'ok' and c.sicht_streng <> 'ok'
)
select coalesce(to_char(montag, 'YYYY-MM-DD'), 'TOTAL') as semaine_du,
       count(*) filter (where status <> 'bestaetigt')                           as touchees,
       count(*) filter (where status <> 'bestaetigt' and regime = 'sans_copie') as touchees_sans_copie,
       count(*) filter (where status <> 'bestaetigt' and regime = 'copie')      as touchees_sous_copie,
       count(*) filter (where status = 'bestaetigt')                            as deja_bestaetigt_info
  from t
 group by rollup (montag)
 order by montag nulls last;
