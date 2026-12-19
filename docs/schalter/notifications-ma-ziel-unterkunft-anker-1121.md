# Interrupteur `read_from["notifications:ma_ziel_unterkunft_anker_1121"]` — n°159 (nuit 21.11.2026, M8.projektierung)

Code : `src/modules/notifications/maZiel.js` (`maZielAnker`, `maAnkerSpringen`), appelé au clic d'une cloche du Mitarbeiter (`src/legacy/App.jsx`, `onOpen` de la cloche MA).
Banc : `src/__tests__/m8-nuit-1121/unterkunft-glocke-anker.test.js`.

## Ce que c'est
Sous `notifications:ma_ziel_unterkunft_1121` (« an » en prod depuis la nuit), la cloche « Unterkunft zugewiesen / geändert / freigegeben » ouvre l'onglet Profil, mais en haut de la page : le bloc « Unterkunft » est plus bas.

## Pourquoi une clé NEUVE
L'ancienne clé est déjà « an » en prod : y accrocher le défilement l'allumerait au déploiement, sans AUS. La clé neuve est exigée EN PLUS de l'ancienne.

## AUS (défaut : absente, "", "aus", "ein", true, "AN", carte illisible)
Aujourd'hui, octet pour octet : pas d'ancre, l'onglet Profil s'ouvre en haut.

## AN (la seule valeur "an", et l'ancienne clé « an »)
La cible d'une cloche `view: "unterkunft"` porte l'ancre `mitarbeiter-unterkunft` (ou l'ancre propre de la cloche si elle en porte une, format contrôlé). Après le changement d'onglet, l'écran défile jusqu'au bloc (`scrollIntoView`, quelques essais pendant ~2 s), en tâche de fond : le clic n'attend jamais. Lue au clic, la cible vaut aussi pour les cloches déjà en base ; aucune ligne serveur ne change.

## Qui perd quoi
Rien : le Mitarbeiter arrive sur son logement au lieu du haut du profil.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19892` (`maZielAnker`).
