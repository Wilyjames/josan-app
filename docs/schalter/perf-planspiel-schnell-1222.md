# `perf:planspiel_schnell_1222` — la ville du Planspiel lit plus vite, les mêmes données

Empfehlung: an

**Profil** : Kein neuer Bildschirm (Leistung): jedes Profil, das das Planspiel öffnet. Anzeige, Texte und Rechte unverändert.
**Rückweg** : clé absente, illisible ou ≠ "an" → l'ordre de lecture d'hier. SQL : `update public.app_config set value = value - 'perf:planspiel_schnell_1222' where key = 'read_from';`

* **Clé CLIENT.** Livrée AUS. Aucune migration, aucune écriture, aucune fonction serveur neuve, aucun droit élargi.

## Ce qui se passait
La ville est peinte en ≈ 0,5 s, mais ses données arrivaient en 4 à 5,5 s. `appDatenLaden` attendait la première vague de
lectures, puis lisait encore cinq choses l'une après l'autre ; `leitstandLesen` faisait de même pour l'horaire d'envoi des
Leistungsnachweise et pour la mesure ; le Steuerpult redemandait `netz_zwilling_verlauf(28)`, la lecture la plus lourde,
pendant que la ville l'attendait déjà.

## Ce que fait la clé AN (`src/modules/planspiel1215/host/schnell1222.js`)
* Ces sept lectures partent avec la première vague et sont reprises à leur place, une seule fois. Une lecture tombée est
  relue à sa place. Mêmes fonctions, mêmes gardes, mêmes droits.
* Une lecture du Verlauf encore en vol est attendue par les deux demandeurs du même compte ; finie, elle n'est pas gardée.
* Le Steuerpult, long à dessiner (≈ 0,4 s), reçoit cette lecture une fois la ville lue, 2 s au plus tard. Reçue en même temps,
  il passait devant la ville et la retardait.
* La ville (`docs/planspiel-1215/plan/p3-karte.js`, `takt`) lit les positions de tous les points, puis les écrit : le
  navigateur ne recalcule plus la page entre deux points. Aucun bâtiment ni détail retiré.
* Avec `fix:planspiel_quellen_halten_1222` : la tenue des sources reste autour de ces lectures.
* Les autres écrans qui appellent `leitstandLesen` (Leitstand, Lage) ne passent pas `vorziehen` : rien n'y change.

## Mesure (C2-VITESSE-SERVEUR, banc de la recette, PAS la prod)
Du clic à « la ville est lue » (`PL_APP.lesen`), app montée, monde inventé, chefin, 1440, sessions alternées, 4 de chaque ;
réponses rejouées avec 60 ms de réseau et le double du temps de base de données du banc.

| Clés serveur P6 à P9 (`perf:…_1222`, migrations 125200 à 125500) | AUS | AN |
|---|---|---|
| AN | 3,49 s (3,32 à 3,85) | 1,90 s (1,76 à 2,09) |
| AUS | 2,56 s (2,48 à 2,74) | 2,28 s (2,20 à 2,36) |

`netz_zwilling_verlauf` : deux lectures AUS, une AN. P6 à P9 sans cette clé ralentissent l'ouverture (le Steuerpult, servi plus
tôt, se dessine avant la ville) : allumer cette clé avec eux. Non mesuré ici : 390 et la prod.

**Bancs** : `src/modules/planspiel1215/host/__tests__/schnell-1222.test.js`, `schnell-lesen-1222.test.js` (UTC et Europe/Berlin).
