# Écrans Z0 : Mein digitaler Zwilling et la ville (24.12.)

Comparé dans l'app montée (base de banc, pas la vraie base) : a638160e5ba avec ses clés, contre e693a0bb127 avec les clés d'aujourd'hui.
16 profils, 1440 et 390. Exceptions : statistiker à 390 n'a pas de mesure d'avant (la page de banc a manqué de mémoire) ; le mitarbeiter n'a pas de ville, ni avant ni maintenant.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Mein Überblick | « Deine Schritte nach Profil » | disparue (14 profils ; la paie et le mitarbeiter ne l'avaient pas) | `MeineSchritteV2.jsx` rendait vide avec la page neuve | 91dc750c0a2, en bas, fermée |
| Steuerpult | Einstellen, Netz-Motor, Ketten : boutons chez la Geschäftsführung | boutons chez personne | la clé `planspiel:rechte_1223` a donné le droit à l'Administrator côté serveur, la page attendait encore la Geschäftsführung | 2cf5c6d0ef9, chez l'Administrator (Chef, 23.12.) |
| Ville au téléphone | ligne « Echt · Echte Daten · Stand » | cachée sauf en simulation | `altbau.css.js`, dernière règle | ad84d4dd2ae |
| Mein Überblick et ville | bande « Josan denkt mit » avec « Lage öffnen » | remplacée par la ligne « Am dringendsten » | domaine de S1 | pas par moi, dit à S1 par COORD4 |
| Ville au téléphone | la ville commence à environ 450 points du haut | environ 650 : une rangée Überblick … Einstellen, une carte Lage … Organisation et la carte « So geht's » passent devant | fichiers de la page (COORD2) | non, à COORD2 |

**Déplacé, pas perdu** : tout le reste de l'ancien « Mein Zwilling » est dans « Alle Funktionen und Abläufe » (fermé au départ) ; tout le reste de l'ancien « Planspiel » est sous « Bisherige Ansicht », un geste de plus.

**Seulement renommé** : « Mein Zwilling » → « Mein Überblick », « Planspiel » → « Digitaler Zwilling », « Der Kreislauf » → « Der Regelkreis ». « Erste Anmeldung des Mitarbeiters » est toujours dans le catalogue, mais plus parmi les 40 premières lignes : « Mehr zeigen ».

**Fausse alerte écartée** : six profils semblaient avoir perdu Karte, Liste et Quartiere à 1440. C'était une mesure prise avant la fin du chargement. Refaite : tout y est.

Pas essayé : Safari, un vrai téléphone, la vraie base.
