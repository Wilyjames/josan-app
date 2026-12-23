# S5-LAGE : lots prêts (branche `c4/smart-josan-lage-1223`, base c8df5beecde + e783488af57 de S7)

## Lot 1 · une lecture du compte à l'ouverture · d00591f3693
- Avant : `josan_gedaechtnis_lesen` 3 fois et `smart_konto_lesen` 2 fois à l'ouverture, puis autant chaque minute (9 et 6 en un peu plus de deux minutes).
- Après, clé `josan:zwilling_eins_1223` allumée : `josan_konto_lesen` UNE fois ; relue au retour sur l'app, sinon toutes les 10 minutes, et toujours après un conflit d'écriture.
- Migration `20261223360000_josan_konto_lesen_1223.sql`, avec son retour, pas posée. Sans elle, l'app garde les cinq lectures d'hier.
- Vu dans l'app montée (base inventée, clés de la prod, Einsatzleitung, 360) : 1 lecture, 0 des anciennes.
- Tests joués : 57 (client, 12 fichiers) et 3 (PGlite, gardes et contenu égal aux fonctions d'hier). Non joués : la grande série ; la liste `docs/c3/garde-pglite-1219-bancs.txt` est à régénérer à la réunion (un banc PGlite de plus).
- Fichiers touchés hors de mon lot : `smart/speicher.js` (S2-HANDELN prévenue par ce fichier) ; `auftragRepository.js` pas touché.

## Lot 2 · la Lage, la bande et le bouton J sur la liste de Z0 · 440648f453c (avec le socle 4c7e87b72e8)
- **Lage** (`smart/components/LageNeu.jsx`, `lage-neu.css`) : « Was jetzt bei dir liegt » (cinq au plus, un bouton chacune), les sujets, Heute / Diese Woche / Dieser Monat, les sept dimensions avec leur compte, les ordres à Josan. L'ancienne Lage entière sous « Alle Zahlen und Ansichten », calculée seulement quand on l'ouvre.
- Hauteur à 360 : direction 33 280 → 2 503 px, Einsatzleitung 14 178 → 2 223. Première chose et son bouton visibles sans défiler, 10 profils à 360 et 4 à 1440. Aucun débordement.
- **Bande** : ce qui se règle ici, dans l'ordre de la liste ; sinon « Am dringendsten: … » avec son bouton. Toujours en fin de page, repliée (ordre 556).
- **Un seul chiffre** : tête de la Lage = bouton J sur la Lage = liste de Z0. Sur un autre écran, le bouton J compte ce qui se règle là.
- **« Später »** : la chose quitte la bande, la Lage et le bouton J, et reste partie après un rechargement (`scripts/smart-lage-1223/wege.mjs`, 8 sur 8, vrais clics).
- Clé éteinte : l'écran d'hier.
- Tests : 13 nouveaux, 484 voisins verts (44 fichiers). La grande série des fichiers qui lisent App.jsx tourne encore, son résultat suit ici.
- Pas encore : Projektmanager et le Mitarbeiter, 768, le sombre, la mesure du §12. « Laufende Abläufe, Aufgaben, Berechnete Fälle » se disent « nicht gelesen » : demandé à Z0, avec l'ordre (une facture passe devant une Schicht sans personne).
- Captures : `compte4/captures/zwilling-1223/S5-*.jpg` (noms inventés).
