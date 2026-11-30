with t as (select e from public.app_state a, jsonb_array_elements(a.value::jsonb -> 'todos') e where a.key = 'state:koordination')
select count(*) n_todos, count(*) filter (where e ? 'uebergabeAm') n_mit_uebergabe,
 (select count(*) from public.aufgabe_eskalation_soll(now())) n_soll_jetzt
from t
