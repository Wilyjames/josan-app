# R9 · sakra:conf2_team_projektion_1122 (lot n°81) — staging seul, 22.11.2026

## Verdict : IMPOSSIBLE

Aucun compte r9 n'est Sakra d'une Schicht avec un collègue r9. Et je n'ai pas pu en créer un par l'app.

## Ce qui a été vérifié

- **État de départ** : la clé était absente (donc AUS). La greffe « 20261122080000 n81 » est bien dans `app_state_ma_wkarte_sicht` au staging. L'autre clé `sakra:grund_neutral_1122` est absente aussi (je n'y ai pas touché).
- **Recherche d'un Sakra r9** : j'ai lancé `app_state_ma_wochen_kurz` sur toutes les semaines présentes dans state:conf2 et state:durchfuehrung, pour les trois fiches MA r9 (g1lkhu2, au5rgz4, 4ht0zoz). Résultat :
  - seule la fiche R9 Testperson est Sakra : en KW47, Block 15, Tag 5 ;
  - son collègue dans cette Schicht n'est pas un compte r9 ;
  - les deux autres fiches r9 ne sont Sakra nulle part.
- **Essai de création par l'app** (écran Dispo, compte r9-m6, Kasten « R9-C3 Kontingent », KW48, mardi) :
  - j'ai d'abord mis une fiche r9 en 150 SA à côté de R9 Testperson, puis R9 Testperson en 150 SA avec une fiche r9 en 100 SI ;
  - l'app a refusé les deux fiches. Message : « kann nicht eingeplant werden — Psychologische Untersuchung (fehlt), Bahnarzt-Untersuchung (fehlt) » ;
  - pour aller plus loin, il aurait fallu poser de nouvelles pièces sur les fiches. Je ne l'ai pas fait.
- **Plan remis en place par l'app** : les cellules sont revenues à l'identique (relu en SQL). La version du plan est passée de 349 à 353 (4 enregistrements). Aucune personne n'est restée posée.

## Lectures AUS puis AN (session de l'app, réponses réseau ; noms de champs seulement)

**Compte r9-buero (R9 Testperson, Sakra en KW47)**

C'est un compte `disposition` (rolle fuhrpark) relié à une fiche MA. Il lit conf2 par `rpc/kv_zeilen_lesen` et durchfuehrung par `rest/v1/app_state`, c'est-à-dire par le chemin Dispo et non par le projecteur MA `wkarte_team`. Il ne peut donc pas servir de preuve.

Ce qu'il reçoit, identique sous AUS et sous AN :

| Donnée | AUS | AN |
|---|---|---|
| conf2, ses entrées | 19 (empreinte 324ad75747) | identique |
| conf2, autres personnes | 70 entrées : grund,quelle,st,ts (5) ; quelle,snap,st,ts,v (63) ; quelle,st,ts (2) | identique |
| durchfuehrung, ses entrées | 10 (empreinte 2caa7bcf3b) | identique |
| durchfuehrung, autres personnes | 49 entrées : akteur,grundId,maId,notiz,st,ts,zugeordnetAm,zugeordnetVon | identique |

Sous AN, les entrées des autres gardent donc grund, quelle, notiz, akteur… C'est attendu : ce compte ne passe pas par la fonction modifiée.

Écran (Stunden, Team) affiché, 0 erreur JS, sous AUS comme sous AN. Une seule erreur réseau à chaque fois : un 403 sur `rpc/team_tausch_lesen` (et le message console du même 403). Elle est sans lien avec la clé, mais l'objectif « 0 HTTP ≥ 400 » n'est pas atteint pour ce compte.

**Compte r9-ma (MA simple, non Sakra)**

- conf2 par `rpc/kv_tabellen_lesen` : 0 entrée Schicht sous AUS comme sous AN (il n'a aucune Schicht au plan) ;
- durchfuehrung : rien reçu ;
- 0 HTTP ≥ 400, 0 erreur console, 0 erreur JS ;
- rien ne change entre AUS et AN.

## Clé à la fin

Remise à son état de départ : absente (`value ? 'sakra:conf2_team_projektion_1122'` = false), relue.

## Limites

- Le cœur du test n'a pas été fait : je n'ai pas vu la part d'un collègue réduite aux 7 champs dans une vraie session MA Sakra.
- Le compte r9 Sakra est un compte Dispo, il ne passe pas par la fonction.
- Le compte MA simple n'a pas de Schichten, la comparaison reste donc pauvre.
- Écritures faites :
  - clé basculée (AN, puis retirée) ;
  - 4 enregistrements du plan par l'app sur un Kasten R9, remis à l'identique ;
  - mots de passe des comptes r9 renouvelés par la méthode de connexion existante (UPDATE de auth.users sur les comptes r9 seulement).
- Aucune requête prod, aucun DELETE, aucun commit, push ni deploy.
- Pour lever le blocage, il faut l'une de ces deux choses :
  - un compte r9 de rôle `mitarbeiter` planifiable en SA, avec Psychologische Untersuchung et Bahnarzt-Untersuchung sur sa fiche ;
  - une fiche r9 planifiable en SI comme collègue de R9 Testperson, et un compte r9 pur MA lié à R9 Testperson.

Scripts : /tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/n81/ (plan.cjs, lese.cjs, out-*.json, shots/).

## Résumé (5 lignes)

1. Verdict IMPOSSIBLE : aucun Sakra r9 n'a de collègue r9, et l'app refuse de planifier les fiches r9 (examens Psychologische et Bahnarzt manquants).
2. Le seul Sakra r9 (compte r9-buero) est un compte Dispo : il lit conf2 et durchfuehrung par le chemin Dispo, donc rien ne change sous AN (grund, quelle, notiz, akteur restent).
3. MA simple r9-ma : identique sous AUS et AN, 0 erreur ; pour r9-buero, un 403 sur team_tausch_lesen, présent sous AUS comme sous AN.
4. Plan du Kasten R9 remis à l'identique par l'app (version 349 → 353), clé remise absente et relue.
5. Pour conclure, il faut un compte r9 pur MA planifiable en SA, ou un collègue r9 planifiable.
