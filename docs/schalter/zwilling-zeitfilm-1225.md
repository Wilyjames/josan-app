# `zwilling:zeitfilm_1225` — la ville comme un film, en temps réel

**État livré : AUS** (ordre du Chef du 25.12.2026, vers 15:25 ; concept : `docs/plan-1217/compte4/reprise-1224/ZEITFILM-1225.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : l'ancienne scène et l'ancienne barre du temps, comme avant.
- **AN** (`host/buehne.js` envoie `ZUSATZ.zeitfilm1225` avec chaque lecture, la dernière gardée comprise ; page : `seite/film-pisten.js`, `film-uhr.js`, `film-szene.js`, `stil-film.css`) :
  - chaque personne et chaque véhicule a une seule trace, sans trou ; la ville à l'instant t est calculée depuis t seul ;
  - une seule horloge pour tous ; ouvrir une fenêtre, une maison, un moteur, ou recevoir une nouvelle lecture n'arrête rien ;
  - le curseur du temps est continu : pause, vitesse (temps réel, 1, 10, 30 minutes par seconde), jour avant et après, « Jetzt » ;
  - ce qui vient du plan dit « laut Plan ». Trajet, heure ou lieu inconnus : rien d'inventé, la figure est pâle et la barre compte « bei 3 fehlt der Ort ».

**Droits** : la page ne montre que ce que la lecture du profil contient déjà.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/film-schalter-1225.test.js` ; page : `abnahme/test-77-zeitfilm.mjs`, `pruefen-film.mjs`. **Mesure** : `scripts/zwilling-loest-1224/film.mjs --an zwilling:zeitfilm_1225 --streng ja`.
