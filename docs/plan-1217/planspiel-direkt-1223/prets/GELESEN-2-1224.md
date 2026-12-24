# GELESEN-2 (LOTS-RESTES, 24.12.2026) : fausses phrases sur les pages du bureau

Branche `c4/h98-gelesen-2-1224` @ **fffbb6e8fff**, posée sur `c4/h98-essai-1224` @ 9ed1a0987f6. Elle contient aussi 7ebba436372 (A4), pour sa fonction `stammFehlt`.
Aucune clé neuve, aucune migration, aucun droit changé. App.jsx, l'entête, le menu et la barre du bas ne sont pas touchés.

## Corrigé
| Page | Avant, sans lecture | Maintenant |
|---|---|---|
| Stammdaten | « BÜRO-PERSONAL (0) », « Noch kein Büro-Personal. » | « Wird geladen … », ou l'avis de panne |
| Stammdaten | « Noch keine Nachweise für diese Person. » | « Wird geladen … », ou l'avis de panne |
| Stammdaten | « Alle einladbaren einladen (0) », « Niemand ist einladbar » | « (–) », « Wird geladen … » |
| Stammdaten, Konten prüfen | personnel non lu : chaque compte dit sans fiche, avec le bouton « Deaktivieren » | rien n'est jugé |
| Digitaler Zwilling, Übersicht et Berichte | « Heute ist noch kein Bericht fällig » | « Berichte von heute werden gelesen » |
| Digitaler Zwilling, Kalender | « Noch keine Berichte im Zeitraum » | « Berichte werden gelesen » |
| Digitaler Zwilling, Abläufe | « Das Netz arbeitet automatisch · Ruhig », « Gerade läuft kein Ablauf. », « Nichts hängt. », 0 | « Abläufe werden geladen », ou « nicht alles gelesen », « – » |
| Digitaler Zwilling, Ziele, Lesen, Stamm | « keine Funktionsziele », « Keine Entwicklungsziele », « Keine Personen », « Keine Büro-Konten bekannt. » | la phrase attend la lecture, la panne est dite |
| Koordination | « ARCHIV (0) » en panne | « (–) » |
| Aufgaben | « Heute fällig: 0 », « Keine offene Zusage. », « Keine Aufgabe an diesem Tag. » en panne | « – », ou la phrase de lecture incomplète |
| Abwesenheiten, un mois choisi | « Niemand — in diesem Monat keine Einträge. » en panne | « nicht gelesen … » |
| toutes les pages, « Josan denkt mit » | « Hier ist nichts zu entscheiden » pendant une lecture | « Hier ist gerade nicht alles geladen » |

Les phrases du Digitaler Zwilling suivent la clé `fix:kein_falsches_gruen_1219`, déjà allumée en production. Le reste vaut sans clé.

## Trouvé juste, pas touché
Verbandbuch, Einstellungen, Urlaub, « Heute abwesend (0) » et l'onglet Zeiterfassung : ces chiffres viennent de données déjà lues avant l'ouverture de l'écran.

## Preuves
- Banc `scripts/gelesen-2-1224` : l'app construite, un monde inventé, trois profils (Geschäftsführung, Verwaltung, Einsatzleitung). Le serveur se tait après l'ouverture, ou tout tombe. Avant et après.
- Tests : 16 550 tests sur 1 341 fichiers voisins. Il reste 9 tests rouges, rouges aussi sur la base. 4 à 5 bancs navigateur ne se lancent pas ici (autre version du navigateur). Construction : bonne.
- 11 tests neufs dans `src/__tests__/c4-gelesen-2-1224`.

## Pas vérifié
- Seule la Geschäftsführung ouvre le Digitaler Zwilling et la Koordination ; les deux autres profils y sont renvoyés à la Lage.
- Un téléphone, un vrai réseau, la vraie base : non.
- Après correction, « Mein Tagesbericht », Urlaub et « Tagesbericht · Stand » n'ont pas été rejoués ; je n'y avais rien trouvé de faux et rien corrigé.

## Reste, pour d'autres
- **Lage (S5-LAGE), prouvé** pour Verwaltung et Einsatzleitung quand le serveur se tait : « Für diese Rolle steht nichts offen. Die Warteschlange wurde gelesen. », « Keine offenen Aufgaben. », « Deine Aufgaben 0 », « Alle Aufgaben 0 », « Keine Aktion offen. », « Nichts weiter offen. » Ces phrases ne paraissent pas quand tout est lu.
- **A3** (déjà dans `c4/next-tout-1223`) : en panne, « Ziele heute 0/0 », « ESKALATIONEN & RADAR (0) » et « Heute ist noch kein Bericht fällig ». Non refaits ici.
- **Réunion avec next-tout** : par rapport à la base, six fichiers de plus se croisent. `TagesberichteTeam.jsx` vient de mes changements. `FahrzeugBedarf.jsx`, `FuhrparkBereich.jsx`, `MaterialZwilling.jsx` et les deux tests `kein-falsches-gruen…` ne sont pas dans mes propres commits : ils viennent du commit d'A4. Garder les deux côtés ; `fichenIndex.json` se régénère.
