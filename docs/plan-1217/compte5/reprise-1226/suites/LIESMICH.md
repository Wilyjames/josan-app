# Suites de conversation : exemples pour le lecteur (S1, 26.12.2026)
Pour COORD (entraînement) et MA-1 (la fonction qui compose la phrase). Tout est inventé.

## Fichiers
| Fichier | Lignes | Contenu | Entraîner |
|---|---|---|---|
| `suites-1.tsv` | 276 | d1, d3, d7 : 197 suites annotées à la main, 79 lignes `nichts` écrites à la main | oui |
| `suites-2.tsv` | 510 | d11 à d16 : 363 suites annotées à la main, 147 lignes neuves pour les types maigres | oui |
| `suites-3.tsv` | 217 | lignes neuves : chaque type a maintenant au moins 40 lignes | oui |
| `suites-4-artikel.tsv` | 119 | FONCTIONS-1 : « der, die, das, den » article (« wer hat den … », `nichts`) ou vrai pronom (« wer fährt den? »), moitié-moitié ; une seule personne a écrit et annoté | oui |
| `suites-1-rien-connues.tsv`, `suites-2-rien-connues.tsv` | 120 + 138 | `nichts` par tirage dans `outils/S1/einzelsaetze/alle7.txt` | non, décision de COORD |
| `gardees-NE-PAS-ENTRAINER/gardees.tsv` | 231 | le cinquième gardé à part : 137 suites annotées, 94 `nichts` tirées | **jamais, seulement mesurer** |

MA-1 ne lit pas `gardees.tsv`. La classe y est celle du lecteur, sans correction, comme dans l'app.

## Colonnes (tabulations, sans ligne de titre)
profil · classe de la phrase d'avant · phrase d'avant · suite · type · valeur dite · phrase entière voulue

- **Phrase d'avant** : déjà complète. Dans une chaîne, c'est la phrase voulue de la ligne précédente (« Wer arbeitet morgen? », pas « und morgen? »). L'app doit donc garder la phrase composée.
- **Classe** : dans les parties 1 et 2, proposition du lecteur actuel (`c4/wily-trainiert-1225`), relue et corrigée par moi ; écrite à la main pour les lignes neuves. `-` : aucune classe ne convient.
- **Marques**, à remplir avec la dernière réponse de Wily : `{p}` personne, `{pp}` toutes les personnes, `{p1}` `{p2}` première, deuxième ; `{f}` véhicule, `{o}` lieu, `{k}` client, `{h}` maison, `{x}` autre chose.

## Types et nombres (entraînement : 1 003 lignes, parties 1 à 3)
| Type | Lignes | Sens | Exemple |
|---|---|---|---|
| `bezug_ding` | 126 | reprendre une chose : véhicule, Nachweis, Antrag, projet, maison, client | « nimm ihn an » |
| `bezug_person` | 114 | reprendre une ou plusieurs personnes ; s'il faut aussi une chose, elle est dans la phrase voulue | « erinner ihn daran » |
| `nichts` | 109 | phrase nouvelle, ne rien reprendre | « Und wer ist heute krank? » |
| `bezug_thema` | 108 | rien à remplir, garder le sujet et le jour | « wie lange? », « wer genau? » |
| `wert` | 81 | donner ou corriger une valeur | « nein, 150 », « ab Januar » |
| `abbrechen` | 45 | arrêter, ou défaire ce qui est fait | « doch nicht » |
| `bezug_ort` | 45 | reprendre la Baustelle | « wer leitet das? » |
| `person_korrigieren` | 44 | la mauvaise personne dans un ordre | « nicht Kira, Oda » |
| `gleiche_aktion_person` | 44 | même ordre pour une personne de plus | « Elif auch » |
| `anderer_ort` | 43 | autre Baustelle | « und in Probeheim? » |
| `anderer_tag` | 41 | autre jour, semaine ou mois | « und morgen? » |
| `nur` | 41 | réduire la réponse | « nur Testdorf » |
| `tag_dazu` | 41 | un jour de plus | « Mittwoch auch » |
| `warum` | 41 | demander la raison | « wieso so wenig? » |
| `andere_person` | 40 | même question, autre personne | « und Cleo? » |
| `anderes_ding` | 40 | autre véhicule, article, client, rôle | « und Bus 5? » |

`abbrechen` : la phrase voulue commence par « Mach die letzte Änderung rückgängig » quand l'ordre est déjà fait, sinon elle finit par « brich den Auftrag ab ».

## Limites
- Une seule personne (S1) a annoté, sans deuxième lecture. La coupe de `bezug` est faite par une règle, puis corrigée à la main.
- Les lignes neuves viennent de peu de phrases d'avant et sont plus régulières que de vraies suites.
- `nichts` fait 11 % de l'entraînement. Dans l'app, c'est sûrement bien plus : à la mesure, regarder d'abord combien de phrases neuves sont prises pour une suite.
- Des suites courtes reviennent dans l'entraînement et dans `gardees.tsv` (« seit wann? », « bis Freitag »), avec une autre phrase d'avant. Les conversations gardées ont aussi été vues pendant mes réparations de règles. Le vrai chiffre demande des conversations écrites par une autre fenêtre.
- Certaines phrases voulues demandent un geste que Wily n'a peut-être pas (« Ruf {p} an », « Mach einen Vertrag für Oda »).
