---
name: migration-echec-production-touchee
description: ECHEC_MIGRATION ne veut PAS dire production intacte — la porte applique fichier par fichier et peut en laisser N appliques avant d echouer
metadata: 
  node_type: memory
  type: project
  originSessionId: 56a37c1d-c0ef-4547-ba19-219641594b12
  modified: 2026-08-18T14:43:37.626Z
---

`scripts/marathon/migration-supabase.ps1` applique les migrations **une par une**.
Le statut final ne décrit que le **dernier** fichier : le 18.08 à 16:23, le
superviseur a journalisé `ECHEC_MIGRATION` (exit 7) alors que **4 migrations
étaient déjà écrites en production** — dont la RLS de `app_state`, la table où
vit tout l'état de l'app.

Conséquence pratique : le drapeau `MIGRATION-FRAICHE` n'est posé que sur
`APPLIQUE`. Sur `ECHEC_MIGRATION`, **rien ne déclenche la vérification**, et le
contrat dit « record it, continue » — donc personne ne regarde l'écran. Il faut
lire le journal (`%LOCALAPPDATA%\JosanMarathon\runtime\MIGRATIONS.log`, lignes
`application de … OK`) avant de conclure que la base n'a pas bougé.

Deuxième piège, mesuré le même jour : la vérification des droits de la porte
extrait les identifiants du SQL et les interroge **comme des tables**
(`select count(*) from public."app_state_ist_lohn"`). Quand la migration crée des
**fonctions**, c'est `42P01` et Postgres annule un fichier pourtant sain (rejeu
en mémoire vert). Forme (i) une porte de trop — dans l'outil, pas dans le produit.

**Why:** un statut qui résume une boucle ne dit pas ce que la boucle a déjà fait ;
s'y fier, c'est exactement l'erreur de juillet (migration au banc, jamais à l'écran).

**How to apply:** après tout statut de migration autre que `A_JOUR`, lire le
journal ligne à ligne, compter les `OK`, et si ≥ 1 → vérifier à l'écran migration
par migration, table par table, valeurs citées. Ne jamais réparer la porte pour
faire passer une migration : elle appartient au superviseur.
Voir [[deploiement-code-sortie]], [[banc-nest-pas-navigateur]],
[[port-ouvert-navigateur-mort]].
