# SRV2 · Josan sur la ville : de 6 s à moins d'une seconde (24.12.2026)

**Lot** : `c4/josan-stadt-bereit-1224` @ c8c790c3d28baae230c7bbda5f4ac43dfa1c69ae, sur la production 037ea0735a4. Aucune migration. Clé `josan:stadt_bereit_1224`, livrée éteinte.

## La cause
Josan relisait toute la ville lui-même, par 120 à 290 petites demandes, même quand le moteur de la ville venait de finir la même lecture. La base répond vite ; ce sont les allers-retours qui coûtent.

## Ce qui change, clé allumée
1. Le moteur de la ville est encore là pour ce compte (préparée au repos, ou quittée il y a moins de 5 minutes) : Josan prend sa lecture. Quelque chose a changé : seulement cela est relu.
2. Une lecture gardée de plus de 30 minutes est refaite une fois par session, app visible et au repos.
Sonnette du serveur coupée, autre compte, plus de 8 s : Josan lit lui-même, comme hier. Les phrases, les droits et le filtre des montants ne changent pas.

## Mesuré (app montée, données inventées, 60 ms par aller-retour, Geschäftsführung à 1440, une mesure par case)
| Cas | Question | Première réponse sur la ville | Réponse fraîche | Demandes |
|---|---|---|---|---|
| Lecture gardée, 22 s après l'ouverture, clé éteinte | Was brennt heute? | 2,1 s | 6,6 s | 249 |
| le même, **clé allumée** | Was brennt heute? | **0,6 s** | **0,6 s** | 13 |
| Lecture gardée, clé éteinte | Stunden in Gefahr | 0,5 s | 6,1 s | 227 |
| le même, **clé allumée** | Stunden in Gefahr | **0,2 s** | **0,2 s** | 10 |
| Compte sans aucune lecture gardée, question tout de suite | Was brennt heute? | 6,2 s | 6,2 s | 196 |
| le même | Stunden in Gefahr | 4,5 s | 4,5 s | 115 |

## Ce qui n'est pas à 2 s
- **Un compte qui n'a encore rien de gardé et demande tout de suite : 4,5 à 6 s.** Une seule fois par compte ; `planspiel:vorbereiten_1224`, déjà allumée, prépare la suite. Pour « Was brennt », Josan montre en attendant la liste connue (0,3 s).
- **Plus de 5 minutes après la préparation** : la réponse gardée vient en 0,5 à 2,1 s avec son heure, la fraîche en 6 s environ.
- Le serveur ne peut pas calculer la ville à la place de l'appareil : le moteur est du code de l'app.

## Suite du lot : 526d1b344cb4f3dda8ccf5366ae1355b65de282a (même branche, même clé)
Un compte sans lecture gardée : la ville se prépare 5 s après l'ouverture (au lieu de 12), avant « Mein Überblick ». Josan et le moteur lisent ensemble si le moteur tarde ; le premier arrivé répond.
| Compte vierge, app rechargée, une mesure par case | clé éteinte | clé allumée |
|---|---|---|
| Ville prête, après l'ouverture (trois fois) | 20,8 à 22,0 s | 15,0 à 16,4 s |
| Écran bloqué, total des 20 premières secondes (trois fois) | 3,4 à 5,0 s | 4,1 à 4,5 s |
| Question dès que le champ est là | 7,4 s | 6,9 s |
| Question 4 s après | 5,5 s | **7,7 s, plus lent** |
| Question 9 s après | 8,0 s | 4,4 s |

La question posée pendant que la ville se prépare peut donc attendre 2 s de plus, une seule fois par compte.

## Josan partout (toutes les autres questions), sur zug15-stand-1405
| Qui | Question dès que le champ est là | Les suivantes |
|---|---|---|
| Geschäftsführung, Einsatzleitung, Lohn, Teamleitung, Verwaltung, 1440 | 1,0 à 1,7 s | 0,1 à 1,1 s |
| Lohn, « is die abrechnung für dezember fertig », app calme | 1,6 s | |
| Mitarbeiter, 360, processeur quatre fois plus lent, 120 ms par aller-retour | 0,5 s | 0,2 à 0,4 s |

But de 2 s tenu. Une question demande 2 à 5 lectures ; les 20 à 60 autres comptées pendant ce temps sont le travail de fond de l'app après l'ouverture, elles partent aussi sans question. Sur ce téléphone lent, le champ de Josan n'est là que 7,8 s après l'ouverture : c'est le démarrage de l'app. `scripts/srv2-schnell/josan-tempo.mjs` et `josan-voraus.mjs`.

## Coût
Une lecture de la ville par session de bureau quand la lecture gardée a plus de 30 minutes. En face, une relecture complète de moins par question posée dans les 5 minutes.

## Tests
`josan`, `vorbereiten`, `host` : 277 verts, en UTC et à Berlin. Les 354 fichiers voisins : 5 747 verts, 46 rouges dans 7 fichiers ; les mêmes 46 sur la production 037ea0735a4 sans le lot. Les bancs PGlite et navigateur voisins ne sont pas joués.

## Pas prouvé
Un vrai téléphone, la vraie base, les autres profils que la Geschäftsführung à l'écran.

## Rejouer
`BANK_TMP=<d> node scripts/srv2-schnell/josan-erste.mjs --karte <CLES.tsv> --faelle gelegt --alt 120 --ruhe 22000 --worte --rufe [--an josan:stadt_bereit_1224]`
