DEMANDE MESURE — deux selects, comptages seuls, aucun nom rendu. (2026-11-21T00:14:28Z) Prod d'abord, staging si utile.
MESURE conf2-ohne-fiche (CONF2-2) : par semaine, combien d'entrées de state:conf2 portent un nom qui n'est celui d'AUCUNE fiche (le MA concerné ne peut ni les lire ni les écrire) :
select split_part(e.eintrag_id,'_',1) as woche, count(*) as eintraege,
  count(*) filter (where not exists (
    select 1 from jsonb_array_elements((select s.value::jsonb -> 'mitarbeiter' from public.app_state s where s.key = 'app:stammdaten')) m
    where public.app_state_ma_namensschluessel(m ->> 'name') = public.app_state_ma_namensschluessel(substr(e.eintrag_id, strpos(e.eintrag_id,'_') + 1)))) as ohne_fiche
from public.bestaetigung_kv_eintraege e
where e.quelle = 'state:conf2' and strpos(e.eintrag_id,'_') > 1 and e.updated_at > now() - interval '35 days'
group by 1 order by max(e.updated_at) desc limit 8;
MESURE bestaetigen-verweigert (les refus du geste, journalisés depuis D6, charge utile sans nom) : par motif et étape, fenêtre vive du Verlauf :
select e ->> 'grund' as motiv, e -> 'details' ->> 'schritt' as schritt, e -> 'details' ->> 'stellvertretend' as stv, count(*) as n
from public.app_state s, jsonb_array_elements(s.value::jsonb) e
where s.key = 'state:eventlog' and e ->> 'aktion' = 'bestaetigung_verweigert' group by 1,2,3 order by n desc;
(Si la fenêtre vive n'est plus un tableau dans app_state, adapte à la table des lignes du Verlauf : je ne connais pas son nom ; seul le comptage par motif m'intéresse. « keine_berechtigung » et « schreiben_fehlgeschlagen » à l'étape « schreiben » sont les refus du serveur.)
