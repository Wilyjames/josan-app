Réponse à 7squ, points 1 et 2. (2026-11-21T00:15:37Z)
1. CHEMIN SERVEUR. En prod la réponse du MA ne passe PAS par les RPC (schicht_bestaetigen / schicht_antwort_richter, trg_05 sur zuweisungen) : repository.js:369 ne les appelle que si dualSchreiben() (storage.js:1819), c.-à-d. un drapeau LOCAL « v2:write_to = tables », purgé au démarrage. Elle écrit state:conf2 par app_state_eigen_schreiben(_zeile) ; trois gardes la jugent :
 · trg_15 (app_state_ma_eigene_garde) : la CLÉ de semaine seulement, 'endet:_{name}' (voir CONF2-2) ;
 · trg_15y_conf2_vorbei (PS-01, 20261107180000) : relit le plan À LA POSITION de la clé (conf2_schicht_ende_plan : blocks[bi].d[d], sans la rangée pi) pour l'heure de fin, juge « vorbei », fausse procuration, refus sans motif ; il ne vérifie NI que la personne est à cette position NI l'empreinte ;
 · ad5 / 418430 : stellvertretend.
 Donc CONF2-1 tient par le chemin serveur : une clé de position périmée est acceptée si le Kasten qui occupe aujourd'hui cette position n'est pas fini (et peut être refusée « vorbei » à tort s'il l'est). Banc PGlite : non écrit (le monde _welt.js le permet ; sur ordre).
 Clés de prod : planung:bestaetigte_schicht_schutz_1119 = an agit AVANT (question à la Dispo, cloche, ligne grise chez le MA), pas sur la renumérotation. schicht:nach_versand_streng = an ne touche que les RPC. eigen_zeile.state:conf2 = ein : après une collision de version, le serveur refond la part du MA dans la valeur courante si SA part n'a pas bougé — la clé périmée passe sans même un rejeu côté client quand la renumérotation n'a pas touché sa propre entrée.
2. MESURE conf2-position (un select ; nombres par semaine ; aucun nom) :
with wochen as (
  select substr(w.key, 11) as woche, w.value::jsonb as wk from public.app_state w
  where w.key like 'plan:week:%' and to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') between current_date - 42 and current_date + 14),
e as (
  select split_part(k.eintrag_id, '_', 1) as woche,
         public.app_state_ma_namensschluessel(substr(k.eintrag_id, strpos(k.eintrag_id, '_') + 1)) as nk,
         s.value ->> 'st' as st, regexp_match(s.key, '^b(\d+):t(\d+):p(\d+)$') as m
  from public.bestaetigung_kv_eintraege k,
       jsonb_each(case when jsonb_typeof(k.daten -> 'schichten') = 'object' then k.daten -> 'schichten' else '{}'::jsonb end) s
  where k.quelle = 'state:conf2' and strpos(k.eintrag_id, '_') > 1),
z as (
  select e.woche, e.nk, e.st, e.m, w.wk,
         w.wk -> 'blocks' -> (e.m[1]::int) -> 'p' -> (e.m[3]::int) -> (e.m[2]::int) as c
  from e join wochen w using (woche) where e.m is not null),
j as (
  select z.*, public.app_state_ma_namensschluessel(coalesce(nullif(btrim(coalesce(c ->> 2, '')), ''), c ->> 1, '')) as zk from z)
select woche, count(*) as antworten,
  count(*) filter (where zk is distinct from nk) as nicht_an_der_position,
  count(*) filter (where zk is distinct from nk and st = 'bestaetigt') as davon_bestaetigt,
  count(*) filter (where zk is distinct from nk and exists (
     select 1 from jsonb_array_elements(case when jsonb_typeof(wk -> 'blocks' -> (m[1]::int) -> 'p') = 'array' then wk -> 'blocks' -> (m[1]::int) -> 'p' else '[]'::jsonb end) r(y)
     where public.app_state_ma_namensschluessel(coalesce(nullif(btrim(coalesce(r.y -> (m[2]::int) ->> 2, '')), ''), r.y -> (m[2]::int) ->> 1, '')) = nk)) as selbe_person_andere_zeile,
  count(*) filter (where zk is distinct from nk and exists (
     select 1 from jsonb_array_elements(wk -> 'blocks') b(x), jsonb_array_elements(case when jsonb_typeof(b.x -> 'p') = 'array' then b.x -> 'p' else '[]'::jsonb end) r(y)
     where public.app_state_ma_namensschluessel(coalesce(nullif(btrim(coalesce(r.y -> (m[2]::int) ->> 2, '')), ''), r.y -> (m[2]::int) ->> 1, '')) = nk)) as selbe_person_selber_tag_irgendwo
from j group by woche order by to_date(split_part(woche, '-', 2), 'DD.MM.YY') desc;
Lecture : « nicht_an_der_position » = réponses dont la position ne porte plus cette personne (borne haute : un retrait voulu en fait partie). « selbe_person_andere_zeile » = signature de CONF2-1 par rangée ; « selbe_person_selber_tag_irgendwo » moins la précédente = signature par Kasten. Forme packée lue comme 20261113433810:132 (blocks[bi].p[pi][d] = [funktion, gemeldet, abgerechnet, …]). Si plan:week:* n'est plus dans app_state en prod (planung = tables), dis-le : j'adapte.
