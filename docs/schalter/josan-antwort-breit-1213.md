# josan:antwort_breit_1213 — la réponse de Josan sur la largeur du moniteur du bureau (Z1 · J3, 13.12.2026)

**Clé** : `read_from["josan:antwort_breit_1213"] = "an"` — **AUS par défaut**. N'utilise pas la clé interdite `ui:responsive_gesamt`.

**Pourquoi.** L'écran du bureau est un LG 34" 21:9 en 2560 × 1080 (WORTLAUT 489). La carte de réponse de Josan posait tout en une colonne : à 2560 px, le texte occupait ~1000 px et le reste de la carte restait vide.

## AN

La MÊME carte de réponse : mêmes éléments, mêmes classes, même ordre dans le document. Elle est rangée selon la largeur de la **carte** (container query : juste dans le tiroir comme sur la page) :

| Largeur de la carte | Rangement |
|---|---|
| < 1100 px (390, tiroir) | une colonne, l'écran d'hier |
| ≥ 1100 px (1440) | en tête : en-tête Josan et « Verstanden » ; à gauche (1,5 fr) la réponse : phrase de tête ou tuiles de D16, Quelle, blocs, « Woher? » ; à droite (≥ 320 px), ce qu'on en fait : « Zu beachten », Rückfrage / Verfeinern, Relais, gestes |
| ≥ 1700 px (1920, 2560) | idem (1,7 fr / ≥ 420 px), et les blocs de faits se rangent en grille, une liste de 4 faits ou plus passe sur deux colonnes de lecture, la phrase de tête n'est plus bridée à 62ch, les gestes se partagent leur colonne |

Rien n'est perdu ni réordonné : gauche puis droite = l'ordre d'hier. Les rappels (gestes, propositions, relais) restent ceux d'hier.
La carte reste celle d'hier quand elle n'a rien à mettre à droite, ou quand sa forme n'est pas reconnue.

## Code

- `src/modules/assistent/antwortPremium/AntwortBreit.jsx` : appelle la carte d'hier (`Antwort`, sans hook) comme une fonction et range ses enfants. Il pose une seule feuille, une fois (`#jab-stil-1213`), avec les jetons existants (`--sp-*`).
- `src/modules/assistent/antwortPremium/AntwortPremium.jsx` (D16) : `<Standard …>` devient `<AntwortBreit Standard={Standard} …>` (deux appels). AUS : rendu identique.
- `AssistentFrage.jsx` : **aucune ligne** (951).
- Scène : `josan-voll.html?voll=1&premium=1&breit=1&kette=1&f=…`.

## Bancs

`src/modules/assistent/__tests__/j3-antwort-breit.test.jsx` :
- AUS au caractère près ;
- AN : deux colonnes, même texte dans le même ordre, rappels d'origine ;
- forme inconnue → la carte d'hier ;
- les classes reconnues existent dans AssistentFrage.jsx, 951 lignes, la carte sans hook ;
- jetons existants seulement.

Plus D16, 33 tests, inchangés.

## Retour

`read_from` sans la clé (ou ≠ « an »). Rien en base.
