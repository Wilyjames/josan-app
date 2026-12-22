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
* La ville (`docs/planspiel-1215/plan/p3-karte.js`, `takt`) lit les positions de tous les points, puis les écrit : le
  navigateur ne recalcule plus la page entre deux points. Aucun bâtiment ni détail retiré.
* Un bâtiment ouvert couvre toute la ville : le décor (points, anneau) ne tourne plus derrière lui et reprend à la sortie (`takt`,
  `verdeckt1222` ; `innenZu` de p6-seite.js). Mesuré dans l'app montée : il prenait environ la moitié du temps d'ouverture.
* De même, la ville couverte n'est plus redessinée derrière le bâtiment (`neuZeichnen`) : une seule fois, à sa fermeture
  (`nachholen1222`). Au retour d'un écran de l'app, elle l'était trois fois avant que l'objet montre son nouvel état.
* Avec `fix:planspiel_quellen_halten_1222` : la tenue des sources reste autour de ces lectures.
* Les autres écrans qui appellent `leitstandLesen` (Leitstand, Lage) ne passent pas `vorziehen` : rien n'y change.

@@MESURES@@

**Bancs** : `src/modules/planspiel1215/host/__tests__/schnell-1222.test.js`, `schnell-lesen-1222.test.js` (UTC et Europe/Berlin).
