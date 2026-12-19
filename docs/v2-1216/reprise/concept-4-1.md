# Concept 4.1 – 4.3 · état dans la version livrée (C2-REPRISE4, 18.12.2026)

Base vérifiée : `origin/reprise/pose-1217-l` @ 595db3517e. Aucune clé, aucune migration, aucun écran ajoutés : le chapitre 4
décrit ce qui existe déjà ; le lot prouve que c'est conservé.

## 4.1 Évolution entre les deux revues
Le tableau du concept nomme, par domaine, le « point d'appui » de la fusion `e81c9f001b`. Tous sont présents :

| Domaine | Point d'appui | Garde-fou qui tient toujours |
|---|---|---|
| Coordination et *Netz* | `docs/schalter/zwilling-autopilot-1214.md` (T01) | — |
| Planning | `docs/schalter/autopilot-planung-1214.md` (T02) | `TAUSCH_AUTO_FREIGEGEBEN = false` (`src/modules/autopilotPlanung/tauschAuto.js`) : l'accord n'inscrit pas l'échange seul |
| Ressources | `docs/schalter/autopilot-res-1214.md` (T03) | — |
| Argent hors paie | `docs/schalter/autopilot-geld-1214.md` (T04) | dernière définition de `geld_lexoffice_auto_freigeben` (20261214160200) : `modus = vorschlag`, `freigegeben = 0` |
| Administration | `docs/schalter/autopilot-verw-1214.md` (T05) | — |
| LN et leviers | `docs/schalter/concept-ziel-hebel-klick-1214.md` (T06) | — |
| Terrain | migrations `20261214140000`, `20261214140100` (T15, T16) | — |
| Communication | `docs/schalter/autopilot-komm-1214.md` (T07) | — |

Banc : `src/modules/v2/modell/__tests__/parcours-concept-4-1-4-2.test.js` (bloc « concept 4.1 »).
La colonne « travail V2 qui reste utile » est portée par les chapitres qui la détaillent (7, 9, 11, 14) ; elle n'est pas refaite ici.

## 4.2 Parcours à conserver et à prolonger
Pour chaque ligne (T08–T12, T14, N24–N28, S03) : fiche de la clé présente, code du parcours présent et nommant sa clé.
T10 est rejoué en plus : clé AUS → l'objectif LN est le même objet ; clé an → la règle « Zeitbefund offen » s'ajoute une fois.
Banc : même fichier, blocs « concept 4.2 ».

## 4.3 Ce que le correctif de couverture résout déjà
Chaîne rejouée telle quelle : `v2/personal/lesen/personenLesen.js` → `v2/personal/motor.js`, clé `hotfix:abdeckung_1214`
an et aus, dossiers complet / incomplet / expiré, deux postes concurrents.
- trois états conservés : valable · incertain (« offen », jamais exclu ni sûr) · exclu (expiré sans preuve) ;
- « si les incertitudes se levaient » = `summe.minutenBesetzbar` (16 Std.) face à `summe.minutenBereit` (8 Std.) ;
- unicité : une personne admissible sur deux postes concurrents n'est affectée qu'une fois (`RESSOURCE_GETEILT`).
Banc : `src/modules/v2/personal/__tests__/abdeckung-concept-4-3.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs — ce lot n'y touche pas.
