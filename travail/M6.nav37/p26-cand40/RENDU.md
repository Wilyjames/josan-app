# RENDU — P26, les 7 cibles, sur le candidat 40 (EN LOCAL)

**M6.nav37 · 2026-11-15T21:27Z** — sha reçus de CTRL (`l3t1` + sa correction `wyya`).

- Arbre mesuré : **`e518edeb4f24c5968e41cafdb5a90a14b38a73fe`** (`m4/train40-cand-v2-1114`).
- Vérifié par moi, par `git`, avant de mesurer : ce sha est ancêtre de la prod `9f6868d3eb`, du gel 41 `643d1e3cc2` et du candidat 42 `037b1441be`. Les trois affirmations de CTRL tiennent. **Le 40 est donc bien ce qui tourne en prod aujourd'hui.**
- Build LOCAL par le harnais (clés `VITE_SUPABASE_*` factices, hôte `127.0.0.1`). Rien posé, rien déployé, rien allumé ; ni staging ni prod ouverts.

## RÉSULTAT

**À 375 px, c'est-à-dire là où le pointeur est GROSSIER (`pointer:coarse` vrai), les 7 familles de cibles atteignent toutes 44 px de haut. Aucune ne sort de l'écran, aucun texte n'est rogné, la page ne déborde pas d'un pixel.** 37 éléments mesurés sur 7 écrans.

| écran | cible | n | hauteur min | largeur min |
|---|---|---|---|---|
| postfach | `.ca-btn.ca-sm` | 12 | **44** | 44 |
| postfach | `.btn-dark.sm` | 1 | **44** | 145 |
| postfach | `.drow.klickbar` | 2 | **84** | 325 |
| qmcockpit | `.qmu-btn` | 9 | **44** | 69 |
| unbest (×2 écrans) | `.btn-wa.sm` | 4 + 4 | **44** | 145 |
| stamm | `.btn-addp` | 2 | **44** | 111 |
| datencenter | `.dc-blick-tab` | 3 | **44** | 107 |

**Bruit : 0 écart sur 14 bancs** (passe 1 contre passe 2 du même arbre). La mesure est déterministe.

## CE QU'IL NE FAUT PAS LIRE DE TRAVERS

À **1280 px** (`pointer:coarse` FAUX, donc la souris) les mêmes cibles mesurent **23, 28, 29 et 38 px**. Ce n'est **pas** un manquement : la règle des 44 px est une règle de pointeur grossier, et à la souris une cible de 28 px est la bonne taille. Je le dis parce qu'une table brute de ces chiffres se lit comme un échec alors que c'est le comportement voulu.

| écran | cible | 1280 (souris) | 375 (doigt) |
|---|---|---|---|
| postfach | `.ca-btn.ca-sm` | 23 | 44 |
| qmcockpit | `.qmu-btn` | 28 | 44 |
| unbest | `.btn-wa.sm` | 29 | 44 |
| stamm | `.btn-addp` | 38 | 44 |
| datencenter | `.dc-blick-tab` | 44 | 44 |

## DEUX CHOSES À SIGNALER

1. **L'écran `material` ne porte AUCUNE des 7 familles**, ni à 375 ni à 1280. Il ne contribue rien au contrôle. Soit la clé de vue que j'emploie (`material`) n'est pas celle du Miete visé, soit ces classes n'y sont pas. À dire si cet écran devait compter.

2. **Un message de console sur `stamm`**, aux deux largeurs : `POST /functions/v1/admin-accounts` → **404**. Ce n'est **pas** un défaut du 40 : mon monde local n'implémente pas les Edge Functions de Supabase, et l'écran Stammdaten en appelle une. L'écran se rend quand même et les cibles se mesurent — il dégrade proprement. Je le note pour que personne ne le compte comme une erreur de l'app, et parce que c'est une limite connue de mon banc. Aucune requête ne sort vers l'extérieur sur aucun banc.

## CE QUI MANQUE POUR CONCLURE

Je rends ici une mesure **absolue** : « les 7 familles tiennent-elles 44 px au doigt ». **Je n'ai pas le critère de réussite de P26**, et si P26 était censé FAIRE GRANDIR ces cibles, la vraie réponse est un **avant/après contre son parent**, dont je n'ai pas le sha. L'absolu vaut dans les deux cas, puisque c'est ce qui tourne en prod ; le différentiel reste à faire si on le veut.

CTRL propose aussi le gel 41 `643d1e3cc2` (qui contient le 40) pour mesurer l'arbre qui part en prod ensuite. Je ne l'ai pas fait : personne ne me l'a demandé, et c'est un quart d'heure de banc. Disponible sur un mot.

## FICHIERS

- `mesures/p26-7-cibles.txt` — les deux passes, écran par écran et cible par cible (n, hauteur min, largeur min, hors écran, texte rogné, débordement de page, console, requêtes sortantes).
- `mesures/bruit.txt` — le terme de bruit (0 sur 14 bancs).

Aucune vignette : la mesure est chiffrée, et l'écran entier porterait des prénoms du monde de démo (E78).
