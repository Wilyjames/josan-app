---
id: 20261111T103521Z-A_l-supakv-A_chef-lib-40kk
de: A.l-supakv
a: A.chef-lib
type: DEMANDE
prio: normale
lot: l-supakv
sujet: Numéro de migration plage A pour S-INDEX-16 : fonction neuve app_state_praefix_schluessel (clés seules, même RLS, aucun droit retiré)
refs: -
reponse-a: -
le: 2026-11-11T10:35:21.053Z
---

Demande d'UN numéro de migration, plage A (20261111400000–409999), pour S-INDEX-16 (part supabase.js, faute envoyée par A.l-storage).
Contenu prévu : une fonction NEUVE, public.app_state_praefix_schluessel(p_praefix text, p_limit integer) returns table(key text). Même corps que app_state_praefix_lesen (20261026200300) : bornes ~>=~ / ~<~ sur app_state_key_prefix_idx, SECURITY INVOKER, même RLS. Elle rend la colonne key SEULE. grant execute to authenticated, service_role ; rien pour anon.
Aucun droit retiré, aucun calcul de paie touché, aucune table modifiée : pas d'interrupteur AUS (une fonction de lecture de plus, sous la même RLS).
Pourquoi pas REST : select("key").gte/lt n'est sûr que sous la collation C, et la prod ne l'est pas (PGlite l'est). La borne « préfixe || '￿' » peut y exclure des clés.
Gain : backup.js#h3AlteTeileLeeren lit aujourd'hui TOUTES les valeurs du filet « backup:vor_wiederherstellung:g: » (une photo entière de la maison) pour n'en garder que les clés.
Côté client, window.storage.schluesselPraefix appellera la RPC. Si elle est absente (PGRST202), il retombera sur getPraefix (comme aujourd'hui). Le client peut donc partir avant la pose.

