# einstellungen:was_fehlt_1223 — « Einstellungen: was fehlt » (compte 2, C2-EINSTELLEN 8, 23.12.2026)

**Clé** : `read_from["einstellungen:was_fehlt_1223"] = "an"`, **livrée AUS** (absente). Lue dans `src/modules/standardwerte/wasFehltRein.js`.
**Migration** : aucune à elle. Le champ « Eigenen Wert eintragen » a besoin de 20261223150400 et de la clé `standardwerte:rechnen_1223`.

**AUS** : Stammdaten d'hier ; rien n'est monté ni lu.

## Clé AN
Un bloc dans Stammdaten, au-dessus de « Parameter ». Une ligne par réglage : son état, sa valeur, son effet, et le bouton. Ce qui bloque vient d'abord ; ce qui est bon est replié.

- **En un clic** : règle du lit au standard (400 km oder 180 Minuten, après confirmation) ; valeur standard remise à la place d'une valeur propre.
- **À saisir ici** : téléphone de la Geschäftsführung, les cinq Standardwerte.
- **Ailleurs, par un bouton** : prix et minimum du matériel, consommation des véhicules, budget et prix du litre, prix et budget des projets, adresses des Baustellen, Startpunkt, adresses d'envoi des LN, objectifs.
- **Données de base absentes, comptées** (`fehlZaehlen.js`) : lits, heures de contrat, Nachweise expirés, dates TÜV, postes dès le mois courant sans prix. Chaque ligne dit le nombre, l'effet, **qui saisit** (« Trägt ein »), la liste des noms à remplir, et ouvre le bon écran. Le type d'un Nachweis n'est jamais nommé.
- Un bouton n'apparaît que si le profil a l'écran ; sinon la ligne dit seulement qui saisit.
- Une source illisible dit « Nicht gelesen », jamais « Fehlt ».
- Droits : téléphone et règle du lit avec le droit d'écrire les Stammdaten (le serveur vérifie encore) ; Standardwerte pour la Geschäftsführung et l'Administrator.

**Limite** : un téléphone, une adresse, un Startpunkt n'ont pas de standard. L'app les réclame, elle ne les invente pas.

## Empfehlung
**Empfehlung: an**, avec `standardwerte:rechnen_1223`.
