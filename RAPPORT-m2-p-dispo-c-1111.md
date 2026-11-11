# RAPPORT m2/p-dispo-c-1111 — M2.p-dispo-c (n°45 enrichi, Einsatzleitung / Dispo, axe C = collisions)

Chef : M2.chef-profils-a. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).

## Fait
- Lu : PROTOCOLE §3 §5 §6 §7, AGENTS §3 §4, CONSIGNE-PROFILS-A-1111 ; boîte du bus : vide au départ.
- Build de prod local (exit 0), monde de banc, pilote commun `scripts/profils-1111/dispo-c-lib.mjs`
  (plusieurs contextes, relais temps réel, portes sur les requêtes) : connexion Einsatzleitung jouée, 0 requête étrangère.
- Cinq groupes d'écrans en cours de jeu (plan, zeit, antrag, objekt, komm) — détail : `docs/PROFILS-1111/dispo-c.md`.

## Fautes (trouvées / routées / corrigées / prouvées / restantes)
Aucune encore routée (jeu en cours).

## Bancs (liste + codes nus)
(à venir)

## Tranché sans Wilfrid
- Le monde de banc n'a qu'un compte par rôle : j'ajoute un SECOND Einsatzleiter dans le pilote (pas dans welt.mjs),
  par analogie avec le parcours 031 (comptes en plus dans la sonde). Raison : « deux Disponenten » est le cœur du poste.
- Le temps réel du pilote des parcours était muet ; je le relaie dans le pilote (signal seul, sans valeurs), sinon
  « le temps réel écrase une saisie en cours » ne peut pas être joué en local.

## POINT D'ARRÊT
Pilote poussé ; les cinq groupes d'écrans sont en cours ; prochaine étape : premières fautes prouvées → n° PR-dispo-c-NN,
bancs `.rouge`, RENDU « FAUTE … » au propriétaire.
