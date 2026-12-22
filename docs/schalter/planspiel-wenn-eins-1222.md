# planspiel:wenn_eins_1222 — Planspiel : UNE entrée de simulation dans « Wenn? », événements combinés (C2-PS-WENN-EINS P1, 22.12.2026)

**Clé** : `read_from["planspiel:wenn_eins_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/wennEins1222.js` (`wennEinsAn`), appelée par `host/wennSimulation1221.js` (`wennSimAnlegen`).
Composant et calcul chargés par `import()` à l'ouverture de l'onglet : `host/WennEins1222.jsx`, `host/wennEinsModell1222.js`.

**Retour / Rückweg** : « aus » ou absente → la Probe d'hier (`planspiel:wenn_simulation_1221`) et la liste d'hier, à l'octet ; aucun
module chargé. Retrait complet : supprimer les trois fichiers, rendre leurs lignes à `wennSimulation1221.js` et `p1b-app.js`
(commentées « WENN-EINS »), retirer `gesamtImHintergrund` de `v2/anschluss/laufHintergrund.js`, régénérer `planspiel.gen.js`.

**Pourquoi** : le Chef (22.12) : « Les interactions sont vraiment nulles… Est-ce que toutes les simulations sont bonnes ? »
Réponse vérifiée : « Jemand fällt aus » ne pouvait pas trouver de remplaçant dans la semaine lue. Son moteur (`v2/resilienz/ersatz.js`) attend
`verfuegbar` rempli et `funktionen` en liste ; la lecture réelle rend `verfuegbar: []` et `funktionen` en objet (banc ②).

**Dépend de** : `concept:planspiel_1215` et `concept:v2_echte_daten_1217`. Remplace le bloc de `planspiel:wenn_simulation_1221` (et
donc la question de `planspiel:baustelle_weg_1222`), qu'elles soient AN ou AUS.

## Ce que fait la clé AN

- Sept questions : Jemand fällt aus · Fahrzeug weg · Baustelle weg · Neuer Auftrag · Nachweis läuft ab · Bett fehlt · Frist.
- Chaque choix s'ajoute à « Deine Ereignisse » ; la combinaison est calculée EN UNE FOIS sur une copie de la semaine, par le moteur
  des verdicts de Lage et du Wochenplan (`szenario/gesamt.js` : personnel, 11 Std. de repos, véhicules, lits, matériel).
- « Vorher » est le verdict que l'app affiche déjà. Par Schicht touchée : vorher → nachher, qui manque, qui remplace et sous quelle
  réserve, ce qui n'est pas couvert, la cause. En tête : Schichten et Std. « nicht möglich », avant et après.
- Seules les Schichten qui n'ont pas commencé sont jouées ; choix de la semaine s'il y en a plusieurs.
- Ville : étiquettes en mots sur l'Einsatzleitung, les profils concernés et les Projekte der Woche.
- La liste dessous ne montre plus les Hebel dont l'effet n'est pas calculé, ni « Machbarkeit … wird hier nicht durchgespielt ».
- Droits : le filtre de la V2 (`anschluss/sicht.js`), le même que Lage et Wochenplan. Sans droit « plan » : rien n'est calculé, l'écran
  dit pourquoi ; sans Fuhrpark, Unterkunft ou Verwaltung : la question correspondante reste fermée ; un chantier caché n'est ni proposé
  ni montré (il est compté, et c'est dit). Lecteur inscrit dans `LAUF_LESER`.
- Rien n'est écrit ; la copie n'entre pas dans le cache de `lauf`. Source non lue : « nicht gelesen », la question reste fermée.

## Limites (dites)

- **Frist** : l'app ne lit aucun délai de remplacement ; le Vorlauf est une hypothèse de l'utilisateur, affichée « deine Annahme ». Une
  personne proposée à une Schicht dont la Frist est passée n'est pas redistribuée à une autre Schicht.
- **Neuer Auftrag** : trois plages horaires, et seulement les fonctions du plan lu (les autres n'ont pas été jugées par la lecture).
- **Nachweis** : le verdict est celui de l'app ; un titre expiré que l'app ne bloque pas reste « zu bestätigen ».
- Le lit et la Zuordnung : le lit d'une personne absente reste occupé ; son véhicule est rendu disponible sur la copie.
- « Mit deinen Proben » (`planspiel:konzept_versuche_ausfall_1222`) n'apparaît plus sous l'entrée unique : il compte les remplaçants
  avec l'ancien moteur.

## Empfehlung

**Empfehlung: an** — lecture seule ; corrige un résultat faux de l'onglet actuel.

## Bancs

`src/modules/planspiel1215/host/__tests__/wenn-eins-1222.test.jsx` (valeurs calculées à la main, monde `_wennEinsWelt.js`). Captures :
`scripts/planspiel-wenn-eins-1222/wenn-cap.mjs` (données inventées).
