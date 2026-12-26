# `zwilling:zeitfilm_1225` — la ville comme un film, en temps réel

**État livré : AUS** (ordre du Chef du 25.12.2026, vers 15:25 ; concept : `docs/plan-1217/compte4/reprise-1224/ZEITFILM-1225.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : l'ancienne scène et l'ancienne barre du temps, comme avant.
- **AN** (`host/buehne.js` envoie `ZUSATZ.zeitfilm1225` avec chaque lecture, la dernière gardée comprise ; page : `seite/film-pisten.js`, `film-uhr.js`, `film-szene.js`, `stil-film.css`) :
  - chaque personne et chaque véhicule a une seule trace, sans trou ; la ville à l'instant t est calculée depuis t seul ;
  - une seule horloge pour tous ; ouvrir une fenêtre, une maison, un moteur, ou recevoir une nouvelle lecture n'arrête rien ;
  - le curseur du temps est continu : pause, vitesse (temps réel, 1, 10, 30 minutes par seconde), jour avant et après, « Jetzt » ;
  - ce qui vient du plan dit « laut Plan ». Trajet, heure ou lieu inconnus : rien d'inventé, la figure est pâle et la barre compte « bei 3 fehlt der Ort ».

  - **le direct** (`host/filmStrom.js`) : chaque ligne neuve du journal, de n'importe quel appareil, joue dans la ville. Droits, masques et sonnettes de la bande « Live » (`zwillingNeu/live`). Pas de lecture en boucle : le signal du serveur (migration `20261224022400`, clé `zwilling:live_1225` AN) fait lire tout de suite ; sans lui, au plus une lecture toutes les 15 s ; ville cachée : aucune. Paie, demandes et santé : « Vorgang », sans nom ni raison ;
  - vrai ou prévu : « gemeldet » plein, « laut Plan » pâle, « noch nicht gemeldet » jaune ; chaque figure, groupe et geste s'ouvre avec sa source et « Öffnen » (`seite/film-gesten.js`, `film-gruppen.js`).

  - **« Letzte 5 Stunden »**, à côté de « Jetzt » (ordre du Chef, 25.12. vers 22:30) : à l'ouverture, `filmStrom.js` lit une fois les 5 dernières heures par la même porte, 0,4 s après le premier dessin. Un appui : chaque geste réel rejoue à son endroit en 60 à 85 secondes, vite quand il n'y a rien, puis la ville continue en direct. Pause, curseur sur ces 5 heures, « Jetzt » en un appui. Les lignes que l'app note pour elle-même sont comptées (`strom.stumm`), pas jouées ;
  - rien de neuf depuis 2 minutes : « Seit 14:32 nichts Neues », seulement si le signal du serveur est branché (`zwilling:live_1225`) et la lecture réussie ;
  - `host/filmZiel.js` : `filmZielSetzen(ms)` juste avant d'ouvrir la ville la pose à cette minute (« In der Stadt ansehen »).
- **Sans cette clé** : le même bouton existe dans la ville d'avant (`seite/fuenf-alt.js`), avec la « Wiedergabe » qu'elle avait déjà.

**Droits** : la page ne montre que ce que la lecture du profil contient déjà.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/film-schalter-1225.test.js` ; page : `abnahme/test-77-zeitfilm.mjs`, `abnahme/test-78-fuenf-stunden.mjs`, `pruefen-film.mjs`. **Mesure** : `scripts/zwilling-loest-1224/film.mjs --an zwilling:zeitfilm_1225 --streng ja`.
