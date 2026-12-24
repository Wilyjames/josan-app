# Écrans Z0 : Mein digitaler Zwilling et la ville (24.12.)

Comparé dans l'app montée (base de banc, pas la vraie base) : a638160e5ba avec ses clés, contre e693a0bb127 avec les clés d'aujourd'hui.
16 profils, 1440 et 390. Exceptions : statistiker à 390 n'a pas de mesure d'avant (la page de banc a manqué de mémoire) ; le mitarbeiter n'a pas de ville, ni avant ni maintenant.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Mein Überblick | « Deine Schritte nach Profil » | partie (14 profils) | ordre du Chef, 23.12. à 17:42 et 22:31 : l'ancienne page | **ne revient pas** : voulu |
| Steuerpult | Einstellen, Netz-Motor, Ketten : boutons chez la Geschäftsführung | boutons chez personne | la clé `planspiel:rechte_1223` a donné le droit à l'Administrator côté serveur, la page attendait encore la Geschäftsführung | 2cf5c6d0ef9, chez l'Administrator (Chef, 23.12.) |
| Ville au téléphone | ligne « Echt · Echte Daten · Stand » | cachée sauf en simulation | `altbau.css.js`, dernière règle | ad84d4dd2ae |
| Mein Überblick et ville | bande « Josan denkt mit » avec « Lage öffnen » | remplacée par la ligne « Am dringendsten » | domaine de S1 | pas par moi, dit à S1 par COORD4 |
| Ville au téléphone | la ville commence à environ 450 points du haut | environ 650 : une rangée Überblick … Einstellen, une carte Lage … Organisation et la carte « So geht's » passent devant | fichiers de la page (COORD2) | non, à COORD2 |

**Déplacé, pas perdu** : tout le reste de l'ancien « Mein Zwilling » est dans « Alle Funktionen und Abläufe » (fermé au départ) ; tout le reste de l'ancien « Planspiel » est sous « Bisherige Ansicht », un geste de plus.

**Seulement renommé** : « Mein Zwilling » → « Mein Überblick », « Planspiel » → « Digitaler Zwilling », « Der Kreislauf » → « Der Regelkreis ». « Erste Anmeldung des Mitarbeiters » est toujours dans le catalogue, mais plus parmi les 40 premières lignes : « Mehr zeigen ».

**Fausse alerte écartée** : six profils semblaient avoir perdu Karte, Liste et Quartiere à 1440. C'était une mesure prise avant la fin du chargement. Refaite : tout y est.

Pas essayé : Safari, un vrai téléphone, la vraie base.

## Ce qui est « un geste plus loin » que le 22.12. (demande de COORD4, 24.12. midi)

Mesuré dans l'app montée, Geschäftsführung, 390 : a638160e5ba avec `CLES-AVANT-1222-CORRIGE.tsv`, contre h176 avec les clés de production. Monde inventé. Les 16 profils avaient déjà été comparés le matin (tableau du haut), avec l'ancien fichier de clés ; pas refait pour les 15 autres.

### Mein Überblick (avant : « Mein Zwilling »)
| Bloc | 22.12. | Aujourd'hui | Mot du Chef |
|---|---|---|---|
| Heute zuerst, Meine Aufgaben heute, Im Blick behalten | visible sans clic | 1 geste : « Alle Funktionen und Abläufe » | 23.12., 19:40 : « Les trucs informatifs doivent être en bas. » 22:27 : « Soit tu mets ça ganz unten. Soit tu enlèves. » 22:30, sur la nouvelle page : « la liste de tout ce qui est là est très bonne » |
| Heute nichts für dich, Signale, Auch in deiner Liste | visible | 1 geste, même endroit | les mêmes |
| Vertretung, Verteilung nach Katalog, Zwilling-Steuerung (Regler öffnen) | visible | 1 geste, même endroit ; la Steuerung a aussi son onglet | les mêmes ; onglet : 24.12., 00:04 |
| Quellen gelesen / nicht gelesen | ligne fermée | 2 gestes, même endroit | les mêmes |
| Bande « Josan denkt mit », « Lage öffnen » | visible | devenue la ligne « Am dringendsten » ; chez S1 | aucun mot trouvé |
| Deine Schritte nach Profil | visible | parti | 23.12., 17:42 et 22:31, selon COORD4 |

« Heute zuerst » revient visible sur la **Lage** (S5) : c'est là que RECETTE l'a vu manquer chez les 15 profils.

### La ville (avant : « Planspiel », aujourd'hui « Digitaler Zwilling » puis « Bisherige Ansicht »)
| Bloc | 22.12. | Aujourd'hui | Mot du Chef |
|---|---|---|---|
| La ville d'avant, Karte / Liste, Quartiere, Alles finden, Vollbild, Rundgang, Regelkreis | 1 geste (onglet Planspiel) | 1 geste : « Bisherige Ansicht », en bas de Mein Überblick | **aucun mot trouvé** pour cette place ; la nouvelle ville a l'onglet |
| Seit deinem letzten Blick, Zeichen · Betrieb | 1 geste | pareil | — |
| Steuerpult : Stopp je Bereich, Einstellen, Motor | 1 geste | pareil ; de nouveau des boutons chez l'Administrator (h170, en production à 12:05) | 23.12. : réglages chez l'Administrator |
| Rundgang der Prüfungen, Pilot der V2, Lage, Verdikte | 1 geste | pareil | — |
| Ligne « Echt · Echte Daten · Stand » au téléphone | visible | de nouveau visible (h169, en production à 12:05) | — |
| Au téléphone, la ville en premier | oui | 24e661dfc17, à poser | « tu me les remets dans tous les modules » |

**Bilan** : rien n'est perdu dans ces deux écrans, sauf « Deine Schritte nach Profil », parti sur ordre. Six blocs de Mein Überblick demandent un geste de plus.
