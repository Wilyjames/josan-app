# `perf:sicherung_nur_kopf_1119` — Interrupteur `read_from["perf:sicherung_nur_kopf_1119"]` — SAUVEGARDE-PERF (train 45, M6.perf, 19.11.2026)

Code : `src/lib/perf/sicherungKopf.js` (fichier neuf : `SICHERUNG_NUR_KOPF_SCHALTER`, `fotoKopf`, `letztesResetBackupKopf`, `vorMonatOeffnenBackupKopf`, `vorMonatOeffnenBackupVoll`) ; `src/modules/diagnose/components/DiagnoseView.jsx` (5 lignes remplacées EN PLACE : l.69, 339, 346, 350, 887 ; aucun décalage). `src/lib/backup.js` (fichier à jeton), `src/lib/storage.js` et `src/supabase.js` ne sont PAS touchés.
Banc : `src/__tests__/t45-sauvegarde-perf-1119/t45-sicherung-nur-kopf.test.js` (EIN, AUS, le clic, « je ne sais pas », aucune photo, l'écran).
Aucune migration. Côté client seulement. Lecteur : `perfSchalterAn` (la ligne de `src/data/backendFlag.js` déjà posée pour tous les `perf:*`).

## Ce que c'est
Ordre du propriétaire (16.11, 04:18Z) : « plus de sauvegarde, ça rend l'app lente ». À l'ouverture de l'écran Datensicherung (Diagnose), l'app relisait trois photos ENTIÈRES de la maison :
`backup:admin_reset:latest`, `backup:werksreset:latest` et `backup:vor_monat_oeffnen:latest`. Chacune porte toutes les clés de BACKUP_KEYS, les semaines, les fils, les pièces et les vignettes. L'écran n'en montre que la date, le mois, le motif et la personne.

## AUS (défaut)
Rien ne change : les lecteurs d'avant (`letztesResetBackup`, `vorMonatOeffnenBackup`) sont appelés, et les photos entières sont lues à l'ouverture.

## EIN
À l'ouverture, seules les têtes sont lues, par le client Supabase de l'app (`select key, typ:value->>typ, erstelltAm:value->>erstelltAm, …` sur app_state, mêmes droits RLS que la lecture entière). L'écran montre les mêmes repères, au même endroit. La photo entière de la réouverture d'un mois n'est lue qu'au clic « Stand vor Monats-Wiedereröffnung wiederherstellen ». La restauration après une remise à zéro relisait déjà sa photo elle-même, elle ne change pas.
Une tête inconnue (démo, démo globale, magasin qui n'est pas le vrai serveur, lecture tombée) relit la photo entière, comme sous AUS. L'écran ne dit donc jamais « aucune photo » quand il y en a une.

## Qui perd quoi
Personne. Aucune photo n'est prise, retirée ni modifiée ; aucune donnée n'est écrite. Aucun texte neuf, aucun écran neuf.

## Basculer
1. Aucune ligne à poser dans `src/data/backendFlag.js` (le lecteur `perf:*` existe).
2. En base : `… value || '{"perf:sicherung_nur_kopf_1119":"an"}'::jsonb …` ; retour : `value - 'perf:sicherung_nur_kopf_1119'`.

## Limite connue
La tête est lue au serveur. Une photo écrite par CE poste et encore en file hors ligne n'est pas vue tant qu'elle n'est pas partie : l'écran montre alors la date précédente. C'est un affichage seulement ; le clic relit la photo par `sGet`, qui sert la file.
