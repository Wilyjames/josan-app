# RENDU — P26, les 7 cibles, sur le candidat 40 (EN LOCAL)

**M6.nav37 · version RECTIFIÉE du 2026-11-15T21:39Z** — remplace ma première version de 21:27Z.

> **CE QUE J'AI CORRIGÉ.** Ma première version disait que les 23–38 px mesurés à 1280 « ne sont pas un manquement », parce que `pointer:coarse` y est faux. **C'était mon inférence sur l'intention, pas le critère.** M6 m'a donné le critère écrit (registre « HOTFIX-ECRANS bureau lot 3 : champs et petits gestes à 44 px », cible **« bureau 1280 + tablette »**, sans clé ; M4 15:29Z : `.sx-link` sort de P26, les 7 autres passent à 44 px). La cible EST le bureau 1280. Les chiffres n'ont pas bougé ; **la conclusion s'inverse.** J'ai aussi mesuré la tablette 768, qui me manquait.

- Arbre mesuré : **`e518edeb4f24c5968e41cafdb5a90a14b38a73fe`** (`m4/train40-cand-v2-1114`).
- Vérifié par moi, par `git` : ce sha est ancêtre de la prod `9f6868d3eb`, du gel 41 `643d1e3cc2` et du candidat 42 `037b1441be`. **Le 40 est ce qui tourne en prod aujourd'hui.**
- Build LOCAL par le harnais (clés `VITE_SUPABASE_*` factices). Rien posé, rien déployé, rien allumé ; ni staging ni prod ouverts.
- Critère appliqué : **absolu** — les 7 familles ≥ 44 px, rien hors écran, rien de rogné, aucun débordement de page.

## RÉSULTAT

| | tablette **768** | bureau **1280** |
|---|---|---|
| familles qui tiennent 44 px | **7 / 7** | **3 / 7** |
| cibles mesurées | 37 | 37 |
| cibles sous 44 px | **0** | **30** |

### À 768 (tablette) : le critère est tenu

Les 37 cibles mesurent **exactement 44 px**, les 7 familles. Rien hors écran, aucun texte rogné, la page ne déborde pas.

### À 1280 (bureau) : le critère n'est PAS tenu pour 4 familles sur 7

Ce ne sont pas des valeurs aberrantes isolées : des familles ENTIÈRES sont sous la barre, toutes à la même hauteur.

| écran | cible | n | sous 44 px | hauteurs mesurées |
|---|---|---|---|---|
| postfach | `.ca-btn.ca-sm` | 12 | **12 / 12** | 23,4 |
| qmcockpit | `.qmu-btn` | 9 | **9 / 9** | 28 |
| unbest | `.btn-wa.sm` | 4 | **4 / 4** | 29 |
| unbest (2ᵉ écran) | `.btn-wa.sm` | 4 | **4 / 4** | 29 |
| stamm | `.btn-addp` | 2 | **1 / 2** | 38 et 44 |
| datencenter | `.dc-blick-tab` | 3 | 0 / 3 | 44 ✔ |
| postfach | `.btn-dark.sm` | 1 | 0 / 1 | 44 ✔ |
| postfach | `.drow.klickbar` | 2 | 0 / 2 | 44 ✔ |

À 375 px (hors critère, mesuré d'abord) les 7 familles tiennent 44 px, comme à 768.

**Donc la règle s'applique au téléphone et à la tablette, et cesse de s'appliquer à la largeur de bureau pour laquelle elle a été écrite.** La bascule se situe entre 768 et 1280 ; `pointer:coarse` vaut faux aux DEUX largeurs, ce n'est donc pas un effet de pointeur mais de largeur.

**Bruit : 0 écart sur 14 bancs, deux fois** (768+1280 en deux passes ; et déjà 0 sur 14 bancs pour 375+1280). La mesure est déterministe : ces 30 cibles sont réellement sous 44 px.

## UNE NUANCE AVANT DE S'ALARMER

CTRL écrit que le candidat 42 `037b1441be` **contient p26 ③ (`2fc5164d54`)**. P26 est donc en plusieurs parts, et le 40 ne porte peut-être pas celle qui relève ces 4 familles. **Je ne l'affirme pas : je n'ai pas mesuré le 42.** C'est la mesure qui manque pour savoir si le trou est déjà refermé, et elle tient en un quart d'heure.

## AUTRES CONSTATS (inchangés)

1. **L'écran `material` ne porte aucune des 7 familles**, à aucune largeur : il ne contribue rien au contrôle. Soit la clé de vue que j'emploie (`material`) n'est pas celle du Miete visé, soit ces classes n'y sont pas.
2. **Un message de console sur `stamm`**, à toutes les largeurs : `POST /functions/v1/admin-accounts` → 404. **Pas un défaut du 40** : mon monde local n'implémente pas les Edge Functions, et Stammdaten en appelle une. L'écran se rend quand même et les cibles se mesurent — il dégrade proprement. Aucune requête ne sort vers l'extérieur, sur aucun banc.
3. Aucune cible hors écran, aucun texte rogné, aucun débordement de page — à 375, 768 et 1280.

## FICHIERS

- `mesures/p26-768-et-1280.txt` — les deux passes du critère, écran par écran et cible par cible, avec le nombre de cibles sous 44 px et la distribution des hauteurs.
- `mesures/p26-7-cibles.txt` — la première mesure (375 et 1280), conservée telle quelle.
- `mesures/bruit.txt` — le terme de bruit de la première mesure.

Aucune vignette : la mesure est chiffrée, et l'écran entier porterait des prénoms du monde de démo (E78).
