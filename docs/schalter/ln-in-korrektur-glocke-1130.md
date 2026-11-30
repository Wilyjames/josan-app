# Interrupteur `ln:in_korrektur_glocke_1130` — « Zur Korrektur zurückgeben » arrive chez l'émetteur

Nuit du 30.11.2026, lot L3 vague 2 (C10-LN, étape 6b). Client seul, aucune migration. `"an"` = allumé ; sinon AUS.

- Défaut : la phase `in_korrektur` (LnDossier) ne sonnait qu'au LN-Management (`ln_phase` → `dispo:lnb`), et l'écran ne transmettait jamais la Frist (`korrekturFrist` restait vide).
- AN :
  - LnDossier montre « Korrekturfrist » (date) pour la phase `in_korrektur` ;
  - `lnDossierRepository.phaseSetzen` envoie `ln_in_korrektur` à `ma:<émetteur>` (le déposant du rec, `lnEinreicherName`), avec le motif et la Frist. Une seule cloche par dossier, id `ln-in-korrektur:<clé>` ;
  - une Frist illisible est refusée ;
  - `phaseZuruecknehmen` retire la cloche.
- AUS : arguments, écran et cloches d'hier.
- Code : `src/modules/ln/inKorrekturGlocke.js`, `dossierRepository.js`, `components/LnDossier.jsx`.
- Banc : `src/__tests__/nuit-1130-l3/v2-1-in-korrektur-glocke.test.js` (rouge 3/5 → vert 5/5).
