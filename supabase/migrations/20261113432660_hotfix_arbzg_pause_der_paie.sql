-- =============================================================================
-- HOTFIX PAUSE (13.11.2026, ordre du propriétaire 17:24Z, M4 …7udl ; règle
-- A.mig …15l7) — LE JUGE ArbZG DÉDUIT LA PLUS GRANDE DES DEUX PAUSES.
-- AVANT (20261113432220, non réécrite) : brut moins la pause LÉGALE minimale
--  (> 360 : 30 ; > 540 : 45). 07–18 = 660 brut → 615 > 600 : refusé, alors que
--  la paie compte 600 (Pausenregel effective après le Stichtag : ≥ 10 h : 60).
-- APRÈS : par service, pause = greatest(légale, paie) : ≥ 600 → 60 ; > 540 →
--  45 ; > 360 → 30 ; sinon 0. Seul changement : la ligne « when brutto >= 600
--  then brutto - 60 » AVANT les deux lignes de 432220. Le reste mot pour mot
--  (CTE, journée coupée, repos 11 h, ACL : revoke public, anon, authenticated).
--  La MÊME règle que le client (src/lib/arbzg.js arbzgArbeitsMinuten).
-- Limites déclarées : une Pausenregel personnalisée (KV sd.pausenregel ou
--  app_config 'pausenregeln') n'est suivie par AUCUN des deux juges ; « P45 »
--  de la cellule non plus tant que PAUSE_AUS_SCHICHTMODELL est faux.
-- ROLLBACK : rejouer la définition de arbzg_tag_befund de 20261113432220.
-- =============================================================================

create or replace function public.arbzg_tag_befund(p_ma uuid, p_datum date)
returns text[]
language sql stable security definer
set search_path = public, pg_temp
as $$
  with s as (
    select distinct sc.id, sc.datum,
           (sc.datum + sc.von) as beginn,
           (sc.datum + sc.bis + case when sc.bis <= sc.von then interval '1 day' else interval '0' end) as ende
      from public.zuweisungen z
      join public.schichten sc on sc.id = z.schicht_id
     where z.mitarbeiter_id = p_ma
       and z.status <> 'abgelehnt'
       and sc.von is not null and sc.bis is not null
       and sc.status in ('geplant', 'bestaetigt', 'abgeschlossen')
       and sc.datum between p_datum - 2 and p_datum + 2
  ), m as (
    select s.*, extract(epoch from (ende - beginn)) / 60 as brutto from s
  ), f as (
    select m.*, lag(m.ende) over (order by m.beginn, m.id) as vorher_ende,
                lag(m.datum) over (order by m.beginn, m.id) as vorher_datum
      from m
  )
  select array_remove(array[
    case when (select coalesce(sum(case when brutto >= 600 then brutto - 60
                                         when brutto > 540 then brutto - 45
                                         when brutto > 360 then brutto - 30
                                         else brutto end), 0) from m where datum = p_datum) > 600
         then 'tag_plafond' end,
    case when exists (select 1 from f
                       where f.vorher_ende is not null
                         and (f.datum = p_datum or f.vorher_datum = p_datum)
                         and not (f.vorher_datum = f.datum and f.beginn >= f.vorher_ende)
                         and extract(epoch from (f.beginn - f.vorher_ende)) / 60 < 660)
         then 'ruhe' end
  ], null);
$$;
revoke all on function public.arbzg_tag_befund(uuid, date) from public, anon, authenticated;
