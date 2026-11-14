# H9 · mesure finale (train 43, TRAIN-43.txt l.67) — kit de lecture des volumes
M6.PERF, 14.11 18:14Z.

**Pourquoi** : RAPPORT-H9.md (m4/t42-h9-1114@4c3647bf27) dit que Verlauf, Dokumente & Befähigungen et
le crash n'ont pas été exercés aux volumes réels. La mesure finale sème le monde de banc LOCAL à ces volumes,
puis remesure (5 tirages, CPU ×4), et compare deux commits (avant / après le 42). Ni staging ni prod ouverts par PERF.

**Qui joue** : M6 seul, staging d'abord, puis production :
`REPO=<worktree> node <bus>/outils/m4/kit-lecture-sql.mjs staging travail/M6.perf/H9-43-volumes.sql`

**Ce que le kit lit** : des comptes et des tailles. Noms de tables et de clés techniques seulement. Aucune
personne, aucun payload, aucun contenu, aucune donnée de paie. 0 INSERT/UPDATE/DELETE/DROP/GRANT/ALTER/CREATE
(grep = 0). Encadré `read only` + `statement_timeout 15s` + `lock_timeout 2s` + `rollback`.

**Essai** : 10/10 requêtes OK sur le monde PGlite (welt.mjs) du candidat 42 @30d8f7acd0, 0 erreur.
Sortie de 9.3 et 9.10 en tête de liste : sous les 1 500 caractères de l'outil.

**Requêtes** : 9.1-9.4 Verlauf (event_log : total, 30 j, 24 h, taille de ligne, tables, jour max) ·
9.5-9.7 Dokumente (têtes, tombes, KV state:dokumente) · 9.8 droits (role_permissions, rechte_katalog) ·
9.9 Diagnose/Befähigungen (catalogue pg_stat seul) · 9.10 app_state par famille.

**Ensuite (PERF)** : semer le monde de banc avec ces nombres, remesurer, RENDU à M6.ctrl. Branche
`m4/t43-h9-1114` seulement quand H9-43 a sa ligne dans PORTEURS-40-43.md (règle zéro-erreur).
