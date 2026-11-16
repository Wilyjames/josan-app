# HF2 — essai d'écriture par M4 (2026-11-16T14:15Z), à la place du « Plan senden » au staging (le propriétaire ne peut pas : « je ne peux pas fais le toi-même »)
Méthode : pour de vrais comptes actifs de profil Dispo (rôle seul, 4 premiers caractères de l'id, aucun nom), on pose les claims JWT du compte dans la requête et on appelle le juge serveur public.app_state_schreibbar(clé). C'est la porte qui a refusé l'envoi. Lecture seule (fonctions STABLE), rien d'écrit.
| monde | rôle | compte | state:wa | state:wa_ohne |
|---|---|---|---|---|
| staging (migration HF2 posée) | teamleiter | 505e | true | **true** |
| staging (migration HF2 posée) | einsatzleiter | 86b0 | true | **true** |
| production (sans migration) | einsatzleiter | 3821 | true | **false** |
| production (sans migration) | einsatzleiter | aabe | true | **false** |
Lecture : la prod reproduit EXACTEMENT le défaut (state:wa ouvert, state:wa_ohne fermé → toast « Versand unvollständig ») ; le staging réparé ouvre state:wa_ohne. Contrôle négatif et positif sur la même requête.

## Après HF2.e (prod, 14:27Z)
| production (migration posée) | einsatzleiter | 3821 | true | **true** |
| production (migration posée) | einsatzleiter | aabe | true | **true** |
