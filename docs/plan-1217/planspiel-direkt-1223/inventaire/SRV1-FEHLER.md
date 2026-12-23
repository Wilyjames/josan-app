# SRV1-FEHLER : tableau des défauts

Preuves : A = `src/lib/__tests__/srv1-refus-vorab-1223.test.js`, B = `tag-editor.test.jsx` (cas SRV1), C = `voraus-zuruecknehmen-1223-pglite.test.js`.

| # | Défaut | Correction | Preuve | État |
|---|---|---|---|---|
| 1 | `arbeitsunfaelle_eigene` demandé par chaque session de bureau (64 refus en 24 h) | Seulement une session Mitarbeiter | A ②③ | FAIT |
| 2 | `verbandbuch_lesen` demandé sans le droit (41) | Seulement avec `lesen.verbandbuch` | A ②③ | FAIT |
| 3 | `tagesbericht_vertretungsplan` demandé hors direction (7) | Règle de la direction avant l'appel | A ② | FAIT |
| 4 | Chat : un fil refusé coupe Umfragen, Termine et Status partout | Le refus porte le fil, redemandé plus tard | A ④ | FAIT |
| 5 | Chat : un fil sans message est demandé au serveur, qui ne le connaît pas encore | Rien n'est demandé avant le premier message | relu dans le code, pas de banc propre | FAIT |
| 6 | Un refus reste en mémoire pour le compte suivant du même onglet | La mémoire porte le compte | A ⑤ | FAIT |
| 7 | Un suppléant pouvait être refusé par l'app alors que le serveur lui donne le droit | La suppléance du jour est lue avant de dire non | A ⑥ | FAIT |
| 8 | `vernetzung_ereignis_melden` envoyé hors bureau | Règle du bureau avant l'appel | A ② | FAIT |
| 9 | `zwilling_fristen_wirksam` demandé hors bureau par deux chemins | Même règle, même mémoire | relu ; bancs du Leitstand verts | FAIT |
| 10 | Tagesbericht : aujourd'hui part sans heures ni textes si on passe à un jour futur pendant la frappe | Le jour jugé est celui qui part | B, rouge puis vert | FAIT |
| 11 | Tagesbericht : « Speichern » avec une heure incomplète → 400 | Rien ne part, l'écran le dit | B, rouge puis vert | FAIT |
| 12 | Tagesbericht : un Urlaub posé d'avance ne se retire pas → 400 | Migration 20261223600000 | B, C | FAIT, à poser |
| 13 | Planspiel : sans le droit au Verbandbuch, la ville dit « nicht gelesen » au lieu de « kein Recht » (`qmLesen1220.js`, `ville-uploads/lesen.js`) | Chez COORD2 (page du Planspiel) | lu dans le code, pas vu à l'écran | MANQUE |

`zwilling_frist_wirkung` et `zwilling_auftrag_anlegen` : chez COORD2, pas touchés.
