# Note 431500 × rollen-inventar-wache (M2.s-wagons37a, 13.11 ~03:55Z)

Pour M2. Choisir entre un OUI pour la liste datée et une v4 par A.mig.

## Les 2 Stellen SQL
Migration 20261112431500 (f166500f, m2/fuehrerschein-tl-el-1112 @d8072e3415), fonction `public.fuhrpark_fs_rechte_ergaenzen()` (SECURITY DEFINER, service_role seul) :
- ligne 8 : donne `fuhrpark.voll_lesen` à toute rolle qui a `fuhrpark.daten_lesen` ou `schreiben.abschluss`, **`and rp.rolle::text not in ('teamleiter', 'einsatzleiter')`** ;
- ligne 16 : donne `fuhrpark.kosten_lesen` à toute rolle qui a un des 7 droits `ansicht.*` de coûts, **même exclusion par nom de rôle**.

## Pourquoi elles manquent à la liste
La liste datée (scripts/rechte/rollen-inventar-bestand.json, stand 2026-10-29) recense les Stellen du 29.10 et ses nachtraege. 431500 est neuve (12.11) : personne n'a fait le nachtrag. Le banc du wagon (fuehrerschein-tl-el-pglite, 11 essais) ne joue pas la wache ; la wache n'est sortie qu'avec les lecteurs du 37.

## Le fait vérifié tient-il si on les ajoute ? NON, à mon avis.
Fait vérifié par la wache (Rechte-Regel ③) : « kein Recht wird im Code fest an eine Rolle gebunden ».
- Si la fonction ne servait QU'À LA POSE, ce serait une Zuordnung (amorçage de role_permissions, ensuite éditable) : le fait resterait vrai, comme pour les 72 migrations qui font `insert into role_permissions values ('<rolle>', …)`.
- MAIS `fuhrpark_fs_anwenden()` (④, l.308) la RAPPELLE à chaque allumage : « les droits suivent l'éditeur de droits du jour ». Donc, à chaque AN, la règle par nom revient : si la direction donne `fuhrpark.daten_lesen` à un Teamleiter dans l'éditeur, il ne recevra JAMAIS `fuhrpark.voll_lesen`, quoi que dise role_permissions. C'est un droit refusé par le NOM du rôle dans le code : exactement ce que la règle ③ interdit (catégorie « tor », pas « zuordnung »).
- L'ajouter à la liste rendrait le banc vert sans que le fait soit vrai.

## Recommandation : v4 par A.mig (la migration n'est posée nulle part, donc une v4 est permise)
- Amorcer les 13 lignes de la fiche (l'acceptation (a) de 17:45Z) par un `insert into role_permissions values (…)` simple dans la migration, hors fonction (donnée, éditable ensuite) ;
- `fuhrpark_fs_anwenden()` ne recalcule plus les droits par nom de rôle (au plus : une dérivation par DROIT seulement, sans liste de rôles), ou ne les touche plus du tout ;
- garder le banc anon → 42501 (revoke 9/9 → 8/8 si la fonction disparaît), tabellen_klassen, et rejouer rollen-inventar-wache + les lecteurs complets.
- Nouveau md5 → nouveau OUI d'A.mig. La décision du propriétaire (TL/EL : classe et validité seules, sans numéro ni coûts) est tenue par les 13 lignes amorcées, sans règle par nom.

Alternative (OUI liste) acceptable seulement si M2 retire le rappel dans anwenden : alors les 2 Stellen ne s'exécutent qu'à la pose, et l'Einordnung « zuordnung » serait vraie.
