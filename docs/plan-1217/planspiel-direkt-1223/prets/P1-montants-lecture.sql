-- P1-PROJEKTE (compte 4), 23.12.2026, pour COORD2.
-- LECTURE SEULE : une seule instruction, aucune écriture. Le résultat ne contient que des nombres de lignes,
-- jamais un nom, un numéro, une quantité ni un montant.
--
-- LA QUESTION : avant le correctif f792368cbf8, « 1.250 » tapé dans « Rechnung brutto » d'un LN ou dans
-- « Menge genehmigt » d'un Nachtrag était rangé 1,25. Combien de lignes rangées portent cette marque ?
--
-- LA MARQUE (les deux conditions ensemble) :
--   1. la valeur est entre 0,001 et 999,999 et a au plus trois chiffres après la virgule (« 2.000 » est rangé 2) ;
--   2. multipliée par mille, elle retombe près de la valeur qui sert de témoin :
--        * montant d'un LN : la facture du même numéro dans l'Ausgang (brut, ou net avec ou sans 19 %),
--          sinon la somme quantités x prix du même LN (avec ou sans 19 %) ;
--        * Menge genehmigt : la Menge demandée de la même position.
--      « sicher »  = à 2 % près. « moeglich » = entre le quart et le quadruple, sans être « sicher »
--      (pour une Menge : au plus la quantité demandée, car on accorde souvent moins).
-- SANS TÉMOIN : ces lignes sont comptées à part (petites valeurs sous 1000 qu'aucun témoin ne permet de juger).
-- NON JUGÉ : les Mehrleistungen (state:mehrleistungen) n'ont aucune valeur témoin ; elles ne sont pas dans la requête.
--
-- RIEN n'est corrigé ici. Une correction dans les données demande d'abord le oui du Chef.
with
kv as (
  select key, value::text::jsonb as v from app_state
  where key in ('state:projekte', 'state:nachtraege', 'state:rechnreg')
),
-- un magasin est une liste, ou un objet qui porte la liste sous « eintraege »
eintrag as (
  select kv.key, e.x from kv
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(kv.v) = 'array' then kv.v
         when jsonb_typeof(kv.v -> 'eintraege') = 'array' then kv.v -> 'eintraege'
         else '[]'::jsonb end) as e(x)
  where jsonb_typeof(e.x) = 'object'
),
reg as (
  select lower(btrim(x ->> 'nr')) as nr,
    max(case when x ->> 'netto'  ~ '^-?\d+([.]\d+)?$' then (x ->> 'netto')::numeric end)  as netto,
    max(case when x ->> 'brutto' ~ '^-?\d+([.]\d+)?$' then (x ->> 'brutto')::numeric end) as brutto
  from eintrag where key = 'state:rechnreg' and btrim(coalesce(x ->> 'nr', '')) <> '' group by 1
),
los as (
  select l.x from eintrag p
  cross join lateral jsonb_array_elements(case when jsonb_typeof(p.x -> 'lose') = 'array' then p.x -> 'lose' else '[]'::jsonb end) as l(x)
  where p.key = 'state:projekte' and jsonb_typeof(l.x) = 'object'
),
ln as (
  select a.x as a, los.x as l,
    case when a.x ->> 'rechnungBrutto' ~ '^\d+([.]\d+)?$' then (a.x ->> 'rechnungBrutto')::numeric end as wert
  from los
  cross join lateral jsonb_array_elements(case when jsonb_typeof(los.x -> 'abrufe') = 'array' then los.x -> 'abrufe' else '[]'::jsonb end) as a(x)
  where jsonb_typeof(a.x) = 'object'
),
ln_zeuge as (
  select ln.wert, r.brutto, r.netto,
    (select sum((m.value)::numeric * (p.x ->> 'preis')::numeric)
       from jsonb_each_text(case when jsonb_typeof(ln.a -> 'mengen') = 'object' then ln.a -> 'mengen' else '{}'::jsonb end) as m(key, value)
       join lateral (
         select q.x from jsonb_array_elements(case when jsonb_typeof(ln.l -> 'positionen') = 'array' then ln.l -> 'positionen' else '[]'::jsonb end) as q(x)
         where btrim(q.x ->> 'nr') = btrim(m.key) limit 1) p on true
      where m.value ~ '^-?\d+([.]\d+)?$' and p.x ->> 'preis' ~ '^-?\d+([.]\d+)?$') as mengen_netto
  from ln left join reg r on r.nr = lower(btrim(ln.a ->> 'rechnungNr'))
  where ln.wert is not null and ln.wert > 0
),
ln_urteil as (
  select wert,
    (wert < 1000 and wert = round(wert, 3)) as klein,
    array_remove(case when coalesce(brutto, netto) > 0 then array[brutto, netto, netto * 1.19]
                      else array[nullif(mengen_netto, 0), nullif(mengen_netto, 0) * 1.19] end, null) as zeugen
  from ln_zeuge
),
nt as (
  select case when p.x ->> 'mengeGenehmigt' ~ '^\d+([.]\d+)?$' then (p.x ->> 'mengeGenehmigt')::numeric end as wert,
         case when p.x ->> 'menge'          ~ '^\d+([.]\d+)?$' then (p.x ->> 'menge')::numeric end          as menge
  from eintrag n
  cross join lateral jsonb_array_elements(case when jsonb_typeof(n.x -> 'positionen') = 'array' then n.x -> 'positionen' else '[]'::jsonb end) as p(x)
  where n.key = 'state:nachtraege' and jsonb_typeof(p.x) = 'object'
),
nt_urteil as (
  select wert, menge, (wert < 1000 and wert = round(wert, 3)) as klein from nt where wert is not null and wert > 0
)
select 'LN: Rechnung brutto' as pruefung,
  count(*) as geprueft,
  count(*) filter (where klein and exists (select 1 from unnest(zeugen) z where z > 0 and wert * 1000 between z * 0.98 and z * 1.02)) as sicher,
  count(*) filter (where klein and not exists (select 1 from unnest(zeugen) z where z > 0 and wert * 1000 between z * 0.98 and z * 1.02)
                         and exists (select 1 from unnest(zeugen) z where z > 0 and wert * 1000 between z * 0.25 and z * 4)) as moeglich,
  count(*) filter (where klein and cardinality(zeugen) = 0) as klein_ohne_zeugen
from ln_urteil
union all
select 'Nachtrag: Menge genehmigt',
  count(*),
  count(*) filter (where klein and menge > 0 and wert * 1000 between menge * 0.98 and menge * 1.02),
  count(*) filter (where klein and menge > 0 and wert * 1000 >= menge * 0.25 and wert * 1000 < menge * 0.98),
  count(*) filter (where klein and coalesce(menge, 0) <= 0)
from nt_urteil
order by 1;
