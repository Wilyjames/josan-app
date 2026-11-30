# Interrupteur `read_from["ketten:bestaetigung_nach_senden_1130"]` — L1 (nuit du 30.11.2026, C03-ERSATZ)

Code : `src/lib/ketten/repository.js` (fin de fichier : `SENDE_PFLICHT_SCHALTER`, `mitSendePflicht`, `ersatzSiehtSchicht` ; appel dans `definitionVon` et `lageLesen`).
Banc : `src/__tests__/l1-plan-1130/kette-ersatz-bestaetigung.test.js`.
Aucune migration. Côté client seulement : la clé n'entre pas dans `ETAT-CIBLE.json` (T12 n'y admet que les gardes lues par une migration).

## Ce que c'est
L'étape 1 de la chaîne d'absence pose le remplaçant dans le Wochenplan ; l'étape 2 lui demande de confirmer
(« Ersatzschicht — bitte bestätigen »). Sous `ma:schichten_nur_versendet` (AN en prod), une case posée après
l'envoi de la semaine est invisible au Mitarbeiter jusqu'au prochain « Plan senden » : la demande arrivait sur
une Schicht qu'il ne voyait pas et ne pouvait pas confirmer.

## AUS (défaut)
La définition d'hier, au bit près : l'étape 2 part dès que l'étape 1 est faite.

## AN
L'étape 2 porte en plus la précondition `ersatz_plan_gesendet` (« Plan an den Ersatz gesendet ») : elle attend
que la case du remplaçant soit visible ET confirmable pour lui (`zelleBestaetigbar`, le juge de son écran).
Sans « Plan senden », l'étape reste « blockiert » avec ce motif, et elle se reprend telle quelle après l'envoi.
La logique d'envoi n'est pas touchée : la chaîne la lit.

## Qui perd quoi
Personne. Une demande qui ne pouvait pas aboutir attend l'envoi.

## Basculer
`update public.app_config set value = value || '{"ketten:bestaetigung_nach_senden_1130":"an"}'::jsonb where key = 'read_from';`
retour : `value - 'ketten:bestaetigung_nach_senden_1130'`. Aucun texte neuf hors du mot de la précondition.
