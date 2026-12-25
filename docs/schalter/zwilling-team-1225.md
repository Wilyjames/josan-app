# `zwilling:team_1225` — Team dans le Zwilling, tranche 1

**État livré : AUS** (ordre du Chef du 25.12.2026, 17:18 et 17:20 : « intégrer Team dans le Zwilling »). La même clé est lue par l'app et par le serveur.

- **AUS** : rien n'est chargé, demandé ni montré ; les deux portes du serveur répondent `null` ou `0A000`.
- **AN, un signe vrai** (`bauer/kern.js` `teamBauen`, `kern/film.js` `filmTeam`) : un message, une Aufgabe ou une Anforderung du bureau part du bâtiment de celui qui écrit, arrive au service qui la reçoit, et passe à « gelesen » à l'heure où elle fut lue. Jamais son texte, pour personne. Une heure que l'app n'a pas gardée est dite, pas inventée. Le fil à ouvrir (`faden`) n'est donné qu'à qui y participe. Le film et la ville reçoivent ces signes avec les autres (`ZUSATZ.kern.film.vorgaenge`, ids `team:…`).
- **AN, le fil à côté** (`src/modules/planspielFassung/team/`) : la page envoie `{ kanal: "josan-planspiel", v: 1, art: "team-oeffnen", nr, ziel }` ; le vrai écran Team s'ouvre à droite de la ville, au téléphone sur tout l'écran. Mêmes portes, mêmes droits, mêmes photos que dans Team. L'app répond `{ art: "team-stand", nr, offen }`. `ziel: null` ferme.
  - `{ art: "person", id?, name }`, `{ art: "dienst", id: drole }`, `{ art: "baustelle", name }`, `{ art: "problem", id: "<ursache>:<ding>", name, dienste?: [drole] }` (sans `dienste` : le service de l’`ursache` dans le contrat des solutions, et le mien), `{ art: "faden", id }`.
  - Deux personnes conviennent : la personne choisit. Aucune : une phrase et « An das ganze Team schreiben », aucun fil créé.
  - « Auftrag an Wily » : une ligne, puis la fenêtre de Wily s'ouvre au-dessus de la ville avec la question ; Wily demande le Ja comme toujours.
  - Sans fenêtre Wily pour ce profil, le bouton n’est pas montré. Au téléphone, « Zurück » ferme le volet, la ville reste.
- **AN, la touche dans la ville** (page `seite/team-stadt.js`, `ZUSATZ.team1225` envoyé par `host/buehne.js`) : « Schreiben » chez une personne et chez un service, « Baustellen-Chat » chez un chantier, « Im Team besprechen » sous les boutons d’un problème ; la page y joint les services dans les maisons desquels il se trouve.
- **AN, un problème a sa conversation** : une vraie Gruppe du Team, avec les comptes des services concernés, créée au premier « ouvrir ». Après le Ja, la phrase du résultat s'y écrit au nom de la personne ; après « Rückgängig », cela aussi. Sans conversation ouverte, rien n'est créé.

**Migrations** : `20261224022600_zwilling_team_zeichen_1225.sql`, `20261224022700_zwilling_gespraech_1225.sql` (inverses dans `supabase/rollback`). **Droits** : aucun changé. Une conversation de problème peut être ouverte par tout service concerné, même sans le droit de créer des Gruppen librement.

**Retour** : `aus` ; les conversations déjà créées restent lisibles dans Team. **Bancs** : `src/__tests__/team-t2k/zwilling-team-1225-pglite.test.js`, `src/modules/planspielFassung/team/__tests__/team-stadt-1225.test.js`.
