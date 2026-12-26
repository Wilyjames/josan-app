# Suites de conversation : exemples pour le lecteur (S1, 26.12.2026)
Pour COORD (entraînement) et MA-1 (la fonction qui compose la phrase). Tout est inventé.

## Fichiers
| Fichier | Lignes | Contenu |
|---|---|---|
| `suites-1.tsv` | 276 | séries d1, d3, d7 : 197 suites annotées à la main, puis 79 lignes `nichts` écrites à la main (dont beaucoup commencent par « und » ou « nein ») |
| `suites-1-rien-connues.tsv` | 120 | lignes `nichts` faites par tirage : phrases seules de `outils/S1/einzelsaetze/alle7.txt`, mises derrière une phrase du même profil. À part, pour pouvoir les laisser dehors si l'une sert de mesure ailleurs. Les phrases de `kontrolle.json`, `fremd.json` et `z0-halt.json` sont retirées |

Suivent : d11 à d16, puis le cinquième gardé à part, dans un dossier à lui.

## Colonnes (tabulations, sans ligne de titre)
profil · classe de la phrase d'avant · phrase d'avant · suite · type · valeur dite · phrase entière voulue

- **Phrase d'avant** : déjà complète. Dans une chaîne, c'est la phrase voulue de la ligne précédente (« Wer arbeitet morgen? », pas « und morgen? »). L'app doit donc garder la phrase composée, pas la suite brute.
- **Classe** : première proposition du lecteur actuel (`c4/wily-trainiert-1225`), relue et corrigée par moi. `-` : aucune classe ne convient (7 lignes).
- **Marques** dans une phrase : à remplir avec la dernière réponse de Wily. `{p}` personne, `{pp}` toutes les personnes, `{p1}` `{p2}` première, deuxième ; `{f}` véhicule, `{o}` lieu, `{k}` client, `{h}` maison, `{x}` autre chose (Nachweis, projet, réglage).

## Types
Les neuf de MA-1 : `anderer_tag` (aussi semaine, mois), `andere_person`, `anderer_ort`, `person_korrigieren`, `gleiche_aktion_person`, `tag_dazu`, `abbrechen` (doch nicht, rückgängig), `warum`, `nichts`.

Quatre ajoutés, parce que plus de la moitié des vraies suites n'entrent dans aucun des neuf :
| Type | Sens | Exemple |
|---|---|---|
| `anderes_ding` | autre véhicule, article, maison, rôle | « und Bus 5? » |
| `wert` | donne ou corrige une valeur : heure, montant, durée, date de début ou de fin | « nein, 150 », « ab Januar » |
| `nur` | réduit la réponse | « nur Testdorf » |
| `bezug` | question ou ordre neuf qui montre quelque chose de la réponse d'avant | « mahn die an », « seit wann? » |

`bezug` est le plus gros type (108 lignes sur 197). Le type seul ne suffit pas pour lui : il dit qu'il faut la réponse d'avant, la phrase voulue dit quoi en faire.

## Limites
- `anderer_ort` n'a encore aucune ligne ; `tag_dazu`, `person_korrigieren`, `gleiche_aktion_person` en ont 2 ou 3. Trop peu pour apprendre : à compléter dans le morceau suivant.
- Une seule personne (S1) a annoté, sans deuxième lecture.
