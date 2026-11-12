-- LECTURE SEULE, comptage seul : aucune valeur de taux n'est affichée. public.app_state.value est du TEXTE (cast ::jsonb).
-- Question : chaque taux du blob app:stammdaten.loehne est-il présent dans state:lohnsaetze.loehne ?
with blob as (
  select e.key as ma, e.value as satz
  from public.app_state s, jsonb_each(coalesce(s.value::jsonb -> 'loehne', '{}'::jsonb)) as e
  where s.key = 'app:stammdaten'
), ls as (
  select coalesce(value::jsonb -> 'loehne', '{}'::jsonb) as loehne from public.app_state where key = 'state:lohnsaetze'
)
select
  (select count(*) from ls)                                                              as zeilen_lohnsaetze,    -- attendu : 1
  count(blob.ma)                                                                         as taux_im_blob,
  count(blob.ma) filter (where ls.loehne ? blob.ma)                                      as ma_auch_in_lohnsaetze,
  count(blob.ma) filter (where ls.loehne -> blob.ma = blob.satz)                         as identisch,
  count(blob.ma) filter (where ls.loehne ? blob.ma and ls.loehne -> blob.ma <> blob.satz) as abweichend,
  count(blob.ma) filter (where not coalesce(ls.loehne ? blob.ma, false))                 as fehlt_in_lohnsaetze
from blob left join ls on true;
