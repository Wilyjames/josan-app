# Lot L11 P-V2-PILOT-PULT — résultat (compte 3, K-PS-RUNDGANG, 21.12.2026)

Ordre n°138. Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0), lot L11.
Branche `c3/planspiel-pilot-pult-1221`, partie de la prod 173df27d63. Clé neuve **`planspiel:v2_pilot_pult_1221`**, livrée **AUS** ;
1 ligne au plan du pilote (`src/modules/v2/pilot/plan.js`), 1 fiche (`docs/schalter/planspiel-v2-pilot-pult-1221.md`), index des fiches régénéré par son script (`--pruefen` 0).

## Ce qui est monté, et où

Planspiel › sous la ville › **Steuerpult** › en bas : « **Pilot der V2** » (Geschäftsführung et Administrator seulement), deux onglets :
- « Reihenfolge L0–L7 » : concept 17.1 (texte du concept traduit, aucun état affirmé : « Stand: nicht gelesen »).
- « Phasen und Ablauf » : l'écran « Pilot » de la Zwilling-Steuerung (`src/modules/v2/ansicht/pilot/V2Pilot.jsx`) **monté tel quel** (mêmes octets, banc ④), avec ses propres clés et lectures.

Aucun fichier épinglé touché (PlanspielTor*, MeinZwilling.jsx, V2MeinZwilling.jsx… : 0 ligne). Point d'accroche : `host/pupitre/Pupitre.jsx` (non épinglé), une ligne de rendu ; le morceau est chargé par `import()` seulement clé AN.

## Une ligne par partie

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Données | Capture 390 (avant → après) |
|---|---|---|---|---|---|
| 17.1 | Ordre de réalisation | **FAISABLE** | Planspiel › Steuerpult › Pilot der V2 › « Reihenfolge L0–L7 » | texte du concept ; état de chaque lot : « nicht gelesen » (aucune source) | [avant](captures-planspiel-pilot-pult-1221/avant-steuerpult-unten.jpg) → [après](captures-planspiel-pilot-pult-1221/apres-17-1-reihenfolge.jpg) |
| 17.3 | Déploiement aux équipes | **FAISABLE** | Planspiel › Steuerpult › Pilot der V2 › « Phasen und Ablauf » › Fünf Phasen, Sofort anhalten, Schalter je Profil | carte read_from réelle (clés AN comptées) ; compteurs de suspension : réels si concept:v2_pilot_befunde_1220 AN, sinon « nicht gemessen » | [avant](captures-planspiel-pilot-pult-1221/avant-steuerpult-unten.jpg) → [après](captures-planspiel-pilot-pult-1221/apres-17-3-phasen.jpg) |
| 17.4 | Déroulé du pilote | **FAISABLE** | Planspiel › Steuerpult › Pilot der V2 › « Phasen und Ablauf » › Umfang, Ablauf Tag für Tag, Abweichungen je Motiv, Übergang in die Vorbereitung | comparaison V1/V2 réelle si concept:v2_vergleich_1219 AN (semaine déjà chargée), sinon « nicht gemessen » ; validation du passage par sa porte (concept:v2_pilot_passage_1220) | [avant](captures-planspiel-pilot-pult-1221/avant-steuerpult-unten.jpg) → [Ablauf](captures-planspiel-pilot-pult-1221/apres-17-4-ablauf.jpg), [Übergang](captures-planspiel-pilot-pult-1221/apres-17-4-uebergang.jpg) |

Autre profil (Einsatzleitung), clé AN : aucune section Pilot ([capture](captures-planspiel-pilot-pult-1221/apres-einsatzleitung.jpg)).

## Bancs

- `src/modules/planspiel1215/host/pupitre/__tests__/pilot-pult-1221.test.jsx` (10 tests) : ① clé (seul « an ») ; ② AUS = empreintes du Steuerpult relevées sur la prod 173df27d63 AVANT le lot, 12 combinaisons profil × Bereich × réglages, clé absente, AUS et illisible ; ③ §17.1 huit lots, « Stand: nicht gelesen » × 8, aucun ✓ ; ④ §17.3/17.4 = l'écran « Pilot » à l'octet ; ⑤ profils et chargement à la demande. UTC et Europe/Berlin : verts.
- Captures : `node scripts/planspiel-pilot-pult-1221/pilot-390.mjs` (Berlin, images + texte.json) et `--tz=UTC` (texte-utc.json) : 6/6 vues ok, 0 erreur de page, dans les deux fuseaux. Même montage que le banc de la carte (scène reprise de `scripts/planspiel-carte-1221/szene/carte.jsx`, apportée sur la branche).

## Écarts déclarés

1. §17.1 n'avait aucun écran nulle part (la carte renvoyait à « Pilot », qui ne montre pas L0–L7) : la liste L0–L7 est le texte du concept, sans aucun état (« nicht gelesen »). Rien n'est affirmé fait.
2. Banc du plan du pilote : `pilot-173-174.test.js` tient une liste EXACTE des fiches hors `concept-v2-*` qui ont leur ligne au plan ; la fiche neuve y est ajoutée (liste élargie d'un nom, aucune assertion affaiblie), comme pour concept:planspiel_innen_univers_1220.
3. Scène de capture : la porte de l'app (`v2/kern/appTor.js`) y reçoit le profil de la scène et le droit standard `sonder.vollzugriff` (Geschäftsführung + Administrator), ce que l'app dépose elle-même. Données inventées ; dans la scène, « Schalter an » compte la carte read_from de prod relevée le 19.12 + les clés du Planspiel simulées AN (pas un état réel).
