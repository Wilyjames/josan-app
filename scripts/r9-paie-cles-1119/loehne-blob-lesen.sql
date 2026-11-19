-- R9 PAIE 1119 (M6.diag, demande M6 n3pj, point c) — LECTURE SEULE.
-- Question : le blob app:stammdaten porte-t-il encore les champs de paie (« loehne » & co.) ?
-- Rend, par champ : présent oui/non, son type, le NOMBRE d'entrées, et un md5 (empreinte, aucun montant).
-- Aucune valeur, aucune clé interne (donc aucun id ni nom), aucune écriture. À exécuter par M6
-- (prod et/ou staging, avant/après l'essai VW-15 : le md5 doit rester identique sous AN).
begin read only;
select f                                                         as feld,
       (s.value::jsonb ? f)                                      as vorhanden,
       jsonb_typeof(s.value::jsonb -> f)                         as typ,
       case jsonb_typeof(s.value::jsonb -> f)
         when 'object' then (select count(*) from jsonb_object_keys(s.value::jsonb -> f))
         when 'array'  then jsonb_array_length(s.value::jsonb -> f)
       end                                                       as eintraege,
       md5(coalesce((s.value::jsonb -> f)::text, ''))            as md5_feld
  from public.app_state s
 cross join unnest(array['loehne', 'zuschlaege', 'funktionsZusaetze', 'vma']) as f
 where s.key = 'app:stammdaten'
 order by f;
-- l'empreinte des quatre ensemble, et la version de la ligne (pour comparer avant/après)
select s.version,
       md5(concat_ws('|', (s.value::jsonb -> 'loehne')::text, (s.value::jsonb -> 'zuschlaege')::text,
                          (s.value::jsonb -> 'funktionsZusaetze')::text, (s.value::jsonb -> 'vma')::text)) as md5_lohnteil
  from public.app_state s where s.key = 'app:stammdaten';
rollback;
