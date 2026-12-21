# planspiel:wenn_simulation_1221 — Planspiel : l'onglet « Wenn? » lance une vraie simulation (C2, 21.12.2026, paquet P1 de PLANSPIEL-KONZEPT-ABDECKUNG-1221)

**Clé** : `read_from["planspiel:wenn_simulation_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/wennSimulation1221.js` (`wennSimAn`, `wennSimAnlegen`), appelée par `host/spaet.js` (la même
ligne d'export que les flux). Composant chargé par `import()` à l'ouverture de l'onglet : `host/WennSimulation1221.jsx`.
Ville : `docs/planspiel-1215/plan/p1b-app.js` (`frage("wenn")`) et `p6-seite.js` (`frageMalen`) ; `planspiel.gen.js` régénéré.

**Retour / Rückweg** : « aus » ou absente → `wennSimAnlegen` ne pose rien sur `PL_APP` ; la ville ne voit pas `wennSim` :
l'onglet « Was wäre, wenn? » rend la liste d'hier, à l'octet ; aucun module chargé, aucune lecture, aucune écriture.
Retrait complet : supprimer les deux fichiers `host/wennSimulation1221.js` et `host/WennSimulation1221.jsx`, rendre leurs lignes à
`spaet.js`, `p1b-app.js`, `p6-seite.js` (les trois commentés « WENN-SIMULATION 21.12 »), l'entrée `V2_HOSTS` de
`src/modules/v2/zeit/__tests__/zeit.test.js`, régénérer `planspiel.gen.js`.

**Pourquoi** : le Chef (21.12) : « Où est-ce qu'on fait les simulations ? ». L'onglet « Wenn? » ne lançait rien : il listait
l'effet des réglages (lesen/wasWaere.js). Les Szenarien n'étaient atteignables que par le bâtiment « Probe » (L5), et la ville
ne montrait jamais le résultat. Carte : `docs/plan-1217/compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md`, trou T1.

**Profil** : tous les profils du Planspiel qui voient l'onglet « Wenn? ». Les noms suivent la règle de la V2 (`namenSicht`) :
bureau = le nom, Mitarbeiter = « Du » pour lui seul, sinon « eine Person ». Aucun montant.

**Dépend de** : `concept:planspiel_1215` (la ville) et `concept:v2_echte_daten_1217` (l'état de l'app déposé, `appStand`).
Sans semaine lue : « Wochenplan: nicht gelesen », rien n'est durchgespielt.

## Ce que fait la clé AN

En tête de l'onglet « Was wäre, wenn? » du Planspiel, un bloc **« Probe auf der echten Woche »** :
- deux questions (boutons, aucun `<select>`) : **« Jemand fällt aus »** (les personnes de la semaine) et **« Ein Fahrzeug fällt weg »** (le Fuhrpark lu) ;
- un clic sur une personne ou un véhicule **lance la simulation** : le calcul de Zwilling-Steuerung › Szenarien, appelé tel quel
  (`v2/ansicht/szenarienEcht/modell.js` : `wocheLesen`, `ausfall` → `resilienz/fragilitaet.js#entfernen` ; `fahrzeugWeg` →
  `anschluss/echt.js#echteVerdikte` sur une copie) ; aucune ligne de calcul nouvelle ;
- **dans le tiroir** : chaque Schicht touchée (Baustelle · jour TT.MM.JJJJ), son état (bereit / zu bestätigen / nicht möglich),
  les heures touchées, le remplaçant trouvé ou ce qui manque ; pour un véhicule, avant → après ;
- **dans la ville** : une étiquette sur l'Einsatzleitung, la Teamleitung (personne) ou le Fuhrpark (véhicule), et sur les
  Projekte der Woche touchés : « Probe: Schicht ohne Ersatz » (rouge), « Probe: Ersatz gefunden » (or), « Probe: nicht betroffen ».
  La caméra les montre. Fermer l'onglet efface les étiquettes. Les étiquettes n'ont pas de chiffre (règle de la ville dans l'app).
- Le choix survit aux relectures de la ville (60 s). Rien n'est écrit : « Nur durchgespielt: im Einsatzplan wird nichts geändert. »

## Empfehlung

**Empfehlung: an** — c'est la réponse à la question du Chef ; lecture seule, même calcul que l'écran Szenarien.

## Bancs

`src/modules/planspiel1215/host/__tests__/wenn-simulation-1221.test.jsx` (UTC et Europe/Berlin) : AUS = rien posé ;
AN = simulation sur une semaine inventée, tiroir et étiquettes ; sans semaine = « nicht gelesen » ; ville AUS à l'octet.
