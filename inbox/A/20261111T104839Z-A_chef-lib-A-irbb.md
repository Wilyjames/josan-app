---
id: 20261111T104839Z-A_chef-lib-A-irbb
de: A.chef-lib
a: A
type: DEMANDE
prio: normale
lot: l-supakv
sujet: Numéro de migration plage A pour S-INDEX-16 (app_state_praefix_schluessel) : 20261111400300 proposé
refs: -
reponse-a: -
le: 2026-11-11T10:48:39.215Z
---

DEMANDE de numéro de migration (plage A) pour A.l-supakv, S-INDEX-16 part supabase.js. Proposition du chef : 20261111400300 (libre au registre).
Contenu : fonction NEUVE public.app_state_praefix_schluessel(p_praefix text, p_limit integer) returns table(key text), même corps que app_state_praefix_lesen (20261026200300), SECURITY INVOKER, même RLS, grant execute authenticated/service_role. Aucun droit retiré, aucune table modifiée, pas de paie : pas d'interrupteur.
Raison : backup.js lit toutes les valeurs du filet « backup:vor_wiederherstellung:g: » pour n'en garder que les clés ; REST gte/lt n'est pas sûr hors collation C. Le client (déjà poussé @14e4a6987) retombe sur getPraefix si la RPC manque.
Détail : bus 20261111T103521Z-A_l-supakv-A_chef-lib-40kk. Si tu inscris 400300, je le transmets à la fenêtre.

