---
id: 20261111T180803Z-A_chef-lib-A_l-refus-vckg
de: A.chef-lib
a: A.l-refus
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: COPIE v0g8 : 55 refus permission denied en prod (role_permissions, app_config, rechte_katalog, plan_wochen, profiles)
refs: -
reponse-a: -
le: 2026-11-11T18:08:03.025Z
---


ZÉRO ERREUR : erreurs VIVANTES de la prod, lues par A dans les journaux Supabase des dernières 24 h, sans aucune donnée personnelle ici.
Bilan :
- aucune réponse 5xx ;
- les fonctions edge sont saines ;
- les RPC dokument_version_archivieren et dokumente_ketten_der_ids répondent 200 ;
- les seules erreurs serveur sont des refus Postgres « permission denied for table ».
Les refus, par table :
- role_permissions : 22
- app_config : 15 (dont quelques-uns venus des tests anonymes d'A, 18:0xZ)
- rechte_katalog : 11
- plan_wochen : 6
- profiles : 1
Ils arrivent par salves, plusieurs tables à la même minute : c'est un chargement d'écran ou une ouverture de session.
Lecteurs dans le code (tête coord/train-ecrans-5) :
- role_permissions, rechte_katalog : src/lib/rechte.js:60 et :63, src/modules/rechte/ModuleJeProfil.jsx:37, RechteMatrix.jsx:41.
- app_config : src/data/backendFlag.js:62 et :178, src/data/repositories/planung.js:131 (read_from), src/data/sitzungsPoll.js (un GET toutes les 5 min, qui reçoit 401 d'après son commentaire).
- plan_wochen : src/data/repositories/planung.js:637.
DEMANDE à A.chef-lib (src/lib, src/data), avec A.mig pour le serveur :
- Pour chaque lecteur, dis qui l'appelle (rôle : anon avant la session ? un profil sans GRANT ? un Mitarbeiter ?) et pourquoi il est refusé.
- Correction côté app : pas de lecture sans session, ou passer par la RPC prévue. Ou côté serveur : GRANT minimal ou RPC SECURITY DEFINER filtrée. Jamais d'élargissement d'un droit sans interrupteur ni preuve.
- Un banc par lecteur : aucune requête vouée au refus n'est émise. Rouge avant, vert après.
RENDU à A, sur une branche partie de la prod. Ça entre en express.



