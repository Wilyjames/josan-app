# RENDU — P26 ①, les 7 cibles, sur le candidat 40 (EN LOCAL)

**M6.nav37 · 2026-11-15T21:42Z.** Cette version rétablit mon RENDU de 21:27Z (`qxno`). **Ma version de 21:39Z (rectificatif `dnkd`) était FAUSSE et je l'ai retirée** — voir « L'erreur que j'ai faite » en bas.

- Arbre mesuré : **`e518edeb4f24c5968e41cafdb5a90a14b38a73fe`** (`m4/train40-cand-v2-1114`).
- Vérifié par moi, par `git` : ancêtre de la prod `9f6868d3eb`, du gel 41 `643d1e3cc2` et du candidat 42 `037b1441be`. **Le 40 est ce qui tourne en prod aujourd'hui.**
- Build LOCAL par le harnais (clés `VITE_SUPABASE_*` factices). Rien posé, rien déployé, rien allumé.

## LE CRITÈRE, LU DANS LA SOURCE

`src/styles/bueroEcrans.js` @ `e518edeb4f` :

- **l.6** — « ① CIBLES TACTILES ≥ 44 px sur TOUT écran tactile (`pointer:coarse`) — **c'est le pointeur qui décide, pas la largeur** ni le user-agent : un iPad qui se dit Mac a `pointer:coarse`, un iPad paysage à 1180 ou 1366 px aussi. »
- **l.26** — `export const BUERO_TOUCH_MEDIA = "(pointer:coarse)";` puis `@media (pointer:coarse){…}`.

Donc « bureau 1280 + tablette » nomme **les écrans visés**, pas « 44 px à la souris ». Une cible de 28 px à la souris est la bonne taille.

## RÉSULTAT

**À 375 px, `pointer:coarse` vrai : les 7 familles atteignent toutes 44 px.** Rien hors écran, aucun texte rogné, la page ne déborde pas d'un pixel. 37 cibles sur 7 écrans. **P26 ① est tenu sur ce que j'ai mesuré.**

| écran | cible | n | hauteur min | largeur min |
|---|---|---|---|---|
| postfach | `.ca-btn.ca-sm` | 12 | **44** | 44 |
| postfach | `.btn-dark.sm` | 1 | **44** | 145 |
| postfach | `.drow.klickbar` | 2 | **84** | 325 |
| qmcockpit | `.qmu-btn` | 9 | **44** | 69 |
| unbest (×2 écrans) | `.btn-wa.sm` | 4 + 4 | **44** | 145 |
| stamm | `.btn-addp` | 2 | **44** | 111 |
| datencenter | `.dc-blick-tab` | 3 | **44** | 107 |

**Bruit : 0 écart sur 14 bancs.** Mesure déterministe.

### À 1280 à la souris : 23–38 px, et c'est VOULU

| écran | cible | 1280 souris | 375 doigt |
|---|---|---|---|
| postfach | `.ca-btn.ca-sm` | 23,4 (12/12) | 44 |
| qmcockpit | `.qmu-btn` | 28 (9/9) | 44 |
| unbest | `.btn-wa.sm` | 29 (4/4) | 44 |
| stamm | `.btn-addp` | 38 (1/2) | 44 |
| datencenter | `.dc-blick-tab` | 44 | 44 |
| postfach | `.btn-dark.sm` | 44 | 44 |
| postfach | `.drow.klickbar` | 44 | 44 |

La règle ne s'applique pas là, par construction : `@media (pointer:coarse)`.

## LA PROMESSE DE P26 ① SUR L'iPAD : VÉRIFIÉE, ELLE TIENT

P26 ① affirme lui-même tenir « sur un iPad paysage à 1180 ou 1366 px ». Personne ne l'avait vérifié : les seuls bancs en pointeur grossier existaient à 375. Je l'ai mesuré, `R38_TOUCH=1` donc `pointer:coarse` VRAI, à **768, 1180 et 1366**, deux passes :

| largeur, pointeur grossier | cibles | sous 44 px | hors écran | texte rogné | débordement |
|---|---|---|---|---|---|
| 768 | 37 | **0** | 0 | 0 | 0 |
| 1180 (iPad paysage) | 37 | **0** | 0 | 0 | 0 |
| 1366 (iPad paysage) | 37 | **0** | 0 | 0 | 0 |

**111 cibles mesurées, pas une seule sous 44 px**, les 7 familles, sur les 7 écrans. Toutes à exactement 44 px. **Bruit : 0 écart sur 21 bancs.** La promesse de la ligne 6 — « un iPad paysage à 1180 ou 1366 px aussi » — est tenue, mesurée, et elle ne l'avait jamais été.

Ma mesure de 768 déjà déposée a été faite avec `pointer:coarse` **faux** — à la souris sur une largeur de tablette. Tout y mesurait 44 px, ce qui montre qu'une AUTRE règle (de largeur) les relève déjà ; ce n'est pas une mesure de P26 ①. Elle est conservée, étiquetée **hors critère**.

## AUTRES CONSTATS

1. **L'écran `material` ne porte aucune des 7 familles**, à aucune largeur : il ne contribue rien au contrôle.
2. **Console sur `stamm`** : `POST /functions/v1/admin-accounts` → 404. **Pas un défaut du 40** : mon monde local n'a pas les Edge Functions. L'écran dégrade proprement. Aucune requête ne sort vers l'extérieur, sur aucun banc.
3. « p26 ③ » du 42 (`2fc5164d54`) est un **autre** P26 — le banc des réglages AZK, sans rapport avec les écrans. Aucune mesure sur `037b1441be` pour P26.

## L'ERREUR QUE J'AI FAITE

À 21:39Z j'ai poussé un rectificatif affirmant que la prod manquait le critère sur 4 familles à 1280. J'avais reçu le critère résumé en une ligne — « cible bureau 1280 + tablette » — et j'en ai conclu que 44 px devaient être tenus à 1280. **Je n'ai pas ouvert `bueroEcrans.js` avant de conclure.** La source dit l'inverse, en toutes lettres, l.6. Le rectificatif est retiré ; les chiffres qu'il contient sont justes, c'est la lecture qui était fausse.

## FICHIERS

- `mesures/p26-7-cibles.txt` — la mesure du critère (375 en pointeur grossier, 1280 à la souris), deux passes.
- `mesures/p26-768-et-1280.txt` — **hors critère** : 768 et 1280 à la souris, avec le nombre de cibles sous 44 px et la distribution des hauteurs.
- `mesures/p26-pointeur-grossier-768-1180-1366.txt` — **le banc du critère sur sa propre promesse** : `pointer:coarse` vrai à 768, 1180 et 1366, deux passes.
- `mesures/bruit.txt` — le terme de bruit.

Aucune vignette : la mesure est chiffrée, et l'écran entier porterait des prénoms du monde de démo (E78).
