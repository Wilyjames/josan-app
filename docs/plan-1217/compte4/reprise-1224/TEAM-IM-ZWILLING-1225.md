# Team dans le Zwilling, le concept (25.12.2026, MAQUETTE)
Ordre du Chef, 17:18 et 17:20. Images : `docs/plan-1217/planspiel-direkt-1223/prets/ultra-premium-1225/team-im-zwilling/`.
Les écrans sont ceux de l'app, avec la nouvelle ville et un monde **inventé**. « Existe » : tourne déjà, clé `zwilling:team_1225`, éteinte. « Dessiné » : posé sur l'image, à construire.

**L'idée en une phrase : la ville montre qui parle avec qui ; un appui ouvre la vraie conversation, sans quitter la ville.**

| | Ce que le Chef y gagne | D'où vient l'événement | Qui le voit | Existe | Dessiné |
|---|---|---|---|---|---|
| **1. Le signe au bâtiment** (image 1) | Il voit quel service a des messages qui attendent. | `state:dispomsgs`, `team_gruppen_nachrichten`, `team_anforderung`, lus par `zwilling_team_zeichen_lesen` | Le signe : tout le bureau. Le texte : seulement les membres du chat. | La lettre et son nombre | La petite carte : de qui, depuis quand, lu ou non, « Chat öffnen » |
| **2. Le chat à côté de la ville** (image 2) | Il écrit, envoie une photo ou donne un Auftrag à Wily, et la ville reste là. | Le vrai écran Team | Les droits de Team, inchangés | Le volet entier, avec « Auftrag an Wily » | Sa place : dans la colonne de droite, en habit de nuit, sans couvrir l'en-tête ; un seul titre ; le trait entre les deux maisons |
| **3. Un problème a sa conversation** (image 3) | Tous les services concernés au même endroit, et la solution y est écrite : qui, quand. | `zwilling_gespraech_oeffnen`, `zwilling_gespraech_loesung` | Les services concernés | La conversation et la phrase de la solution | La carte du problème en haut ; la ville s'approche de la Baustelle |
| **4. Le message en route** (image 4) | Il voit le travail passer d'un service à l'autre. | L'heure d'envoi et l'heure de lecture | Tout le bureau, jamais le texte | Départ, arrivée, « gelesen », à la vraie heure | La lettre bien visible et son étiquette |
| **5. « Danach » : ce qui attend une réponse** (image 5) | Rien ne se perd : qui n'a pas lu, qui attend ta réponse. | Les mêmes lignes, sans heure de lecture | Chacun : ses propres messages | Les données | La liste dans la colonne de droite |
| **6. Au téléphone** (image 6) | La ville en haut, le chat en bas. « Zur Stadt » le ferme. | comme 2 | comme 2 | Le chat sur tout l'écran | La feuille sur deux tiers |

**Règles tenues** : pas de message, pas de signe. Une heure inconnue n'est pas inventée. L'en-tête, le menu et les droits ne changent pas.

**L'autre sens, le Zwilling dans Team** : « Frag Wily » dans Team ouvre déjà la ville sur l'endroit dont parle la réponse (`c4/maquette-film-team-1225`, clé `team:wily_buero_1225`, éteinte). Grand écran : le même chat, avec la ville vivante à côté.

**Ordre conseillé** : 2 et 6 (la place du volet), puis 1, puis 3, puis 5, puis 4. Il manque encore, dans la page de la ville, l'appui qui envoie `team-oeffnen` : sans lui, rien de cela ne s'ouvre d'un doigt. Les images 2, 3 et 6 l'ont envoyé à la main.
