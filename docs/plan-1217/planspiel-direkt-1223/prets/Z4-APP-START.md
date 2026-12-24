# Z4-APP-START — l'ouverture de l'app

## État du 24.12 : `c4/tempo-h98-1224` @ f62ea4f9e0a — PRÊT côté bancs
Les 8 commits de vitesse, réunis avec `c4/h98-essai-1224` @ b57a84fab94. Aucune migration, rien d'allumé. **Cette branche remplace `c4/app-start-tete-1223`.**
- Bancs des fichiers changés : 2 705 verts, 2 rouges (`ecrans-172`, `mz-1218` : « App.jsx modifié » ; App.jsx est identique à la base). La grande série a été arrêtée sur l'ordre de COORD4 : elle n'est donc pas finie.
- **Mitarbeiter, téléphone 360, CPU ×4, 4G, rien de gardé** : avec `perf:ma_heute_sofort_1223`, sa Schicht du jour se lit en **1,5 s** ; sans la clé, pas de carte. App complète : 5,9 à 6,1 s dans les deux cas. Réouverture : 2,3 à 3,1 s. Aucune erreur.
- **Lage de la Geschäftsführung, 360, CPU ×4** : visible en 2,9 s sans les clés, **2,3 s** avec `app_tempo`, `start_lesen`, `start_motoren`, `app_start_spaeter` (milieu de six ouvertures, build identique). **But de 2 s pas tenu.** Il reste 10 à 13 blocs de plus de 200 ms, et le détail entier n'est pas là après 9 s.
- Build : `VITE_PERF_MA_LEICHT_1223=an`, `VITE_PERF_CSS_DATEI_1223=an`.
- **À dire au Chef avant d'allumer** : « Bestätigungen 2 » devient 7, comme la liste.
- **Lohn-Monat, ouverture depuis la Lage, 360, CPU ×4 (Lohnbuchhaltung, trois ouvertures par côté)** : plus long blocage à la première ouverture 2,1 s sans clé, **0,6 s avec `perf:app_tempo_1223`** ; ensuite 1,5 à 1,7 s contre 0,4 s. La cause est le calcul AZK d'un seul bloc ; la clé le fait par étapes (travail de C2, rien à ajouter). Le but de 200 ms n'est pas tenu : environ 0,4 s de ce qui reste est la mise en page elle-même, mesurée deux fois par `kanteSetzen` ; à revoir après le travail de K11 sur les styles. Mesuré sur `c4/zwilling-lohn-1224` @ 23e5743e235.
- Essayé et retiré : un seul relevé des confirmations pour tout le plan (piste « Lohn-Monat 0,9 s » de C2-VITESSE.md). Résultat identique, aucun gain mesurable au banc (8 semaines, 4 000 entrées). La vraie cause est à la ligne d'avant.

---
Ci-dessous : l'état du 23.12.

Branche `c4/app-start-tete-1223` @ 107bfbcb501, base `c4/app-gesamt-1223` @ 0fb83a07858, plus MA-TELEFON 71d20a8d5a8. **PAS PRÊT : la grande série tourne encore** : parties 1 et 2 finies sur 9d3ea72cef7, 3 à 16 sur 81ba0db6f8b. Les 48 fichiers rouges vus jusqu'ici, rejoués seuls : 19 rouges sur la tête, les 19 mêmes sur la base nue. Aucune migration. Rien d'allumé.
Réunit : calculs du démarrage (Z4), lectures (Z5), règles de style, premier chargement du Mitarbeiter.

## Clés, dans l'ordre (COORD2 seul allume)
1. `perf:app_tempo_1223` 2. `perf:start_lesen_1223` 3. `perf:start_motoren_1223` 4. `perf:ma_vorlesen_1223` 5. `perf:ma_heute_sofort_1223` (4 et 5 : Mitarbeiter seulement ; 5 demande le build `VITE_PERF_MA_LEICHT_1223` pour son gain)
6. `perf:app_start_spaeter_1223` (**mon avis a changé, voir plus bas**)
Au build : `VITE_PERF_CSS_ENTFALTEN_1223`, `VITE_PERF_VENDOR_EXPORT_1216`, `VITE_PERF_MA_LEICHT_1223`, `VITE_PERF_CSS_DATEI_1223` (nouveau).
- **Le Chef d'abord** : `fix:vorwarnung_eine_zeile_1223` fait baisser les nombres du menu (Teamleiter 127 → 84), un préavis n'étant plus compté deux fois.

## Mitarbeiter au téléphone (360, CPU ×4, 4G imitée, sur le sha réuni, médiane de deux séries)
| téléphone sans carte du jour | tout éteint | tout allumé |
|---|---|---|
| première ouverture : **sa Schicht du jour visible** | 8,0 / 7,5 s | **1,7 / 1,5 s** |
| première ouverture : app complète | 8,0 / 7,5 s | 5,9 / 5,7 s |
| réouverture : app complète | 3,6 / 3,1 s | 2,8 / 2,9 s |

But de 3 s : tenu pour l'essentiel (où, à quelle heure, prochaine Schicht) et à la réouverture. **Pas tenu** pour l'app complète à la première ouverture. Textes comparés éteint / allumé sur la tête réunie : Mitarbeiter 7 écrans, Direction et Verwaltung 21 adresses, pareils à l'heure près (avant la carte « Heute »).

**Défaut trouvé en production, corrigé par la clé 5** : 6 h après son début, la Schicht du jour sortait de la carte ; la coque disait alors « Heute kein Einsatz. »

## Lage de la Geschäftsführung, 360, CPU ×4, sur la tête réunie avec app-gesamt
Cadre visible en 3,2 à 4,0 s, 15 à 18 blocs de plus de 200 ms, le plus long 850 à 970 ms. **But de 2 s pas tenu.**

## Ajouté le soir
- **Styles en un vrai fichier** (`VITE_PERF_CSS_DATEI_1223`, build) : même texte à l'octet, même ordre des feuilles. Lage : 3,3 → 2,9 s (quatre essais alternés). Mitarbeiter, première ouverture complète : 6,3 à 6,5 → 5,8 à 6,1 s. Pas essayé : vrai iPhone, réseau coupé.
- **`perf:app_start_spaeter_1223`** : sur la tête réunie elle gagne ≈ 0,3 s (2,97 → 2,69 s, six essais alternés, beaucoup de bruit). Je la conseille maintenant, en dernier.
- **Mesure sans l'outil de profil** (il ralentit la page), neuf ouvertures alternées par côté, machine bruitée : Lage visible en 3,5 s tout éteint, 2,9 s avec quatre clés et le build. **But de 2 s pas tenu.** Le détail complet de la Lage n'arrive qu'après 9 à 11 s : c'est du calcul, pas de l'attente du serveur.
- **Semaine découpée une fois** : quatre calculs de la Lage de plus lisent la version gardée (sans clé, même texte : Direction et Einsatzleitung comparés).
- **À dire au Chef avant d'allumer** : les nombres du menu changent, parce qu'ils deviennent justes. Aujourd'hui le menu dit « Bestätigungen 2 » quand la liste dit 7 Fälle ; au banc, la première ouverture montre 3 points à traiter au lieu de 21 pendant 55 s. Le défaut de 55 s est aussi traité par `fix:netz_schritt_eins_1223` (Z0).

## Deux différences éteint / allumé trouvées et corrigées (b805ded06ad)
1. Un constat d'assistant (« LV fast verbraucht ») pouvait manquer dans la liste : 7 cas au lieu de 8. Vu au banc, où le direct du serveur n'existe pas. Il est relu 3 s après sa publication, si aucune lecture n'est partie entre-temps. **Vaut aussi clés éteintes** : une lecture de plus, au plus, par série de publications (`zwillingZustand/laden.js`).
2. Avec `perf:start_lesen_1223` ou `perf:start_motoren_1223`, le « 1 » du menu sur « Lage » manquait 20 à 40 s. Le menu recompte maintenant quand la file arrive ; clés éteintes : comme hier (`zwillingZustand/zustand.js`). Avec les trois clés, il est là au plus tard 9 s après l'ouverture.

Texte entier de la Lage après correction, tout éteint contre trois clés et build : identique à l'heure près, 360, Direction (deux fois), Verwaltung, Einsatzleitung, Teamleiter, Qualität (une fois chacun).

## Mesuré avant la réunion avec app-gesamt (médiane, données inventées, Lage de la Geschäftsführung)
| | h96g | tête, tout éteint | tête, clés et build |
|---|---|---|---|
| 360, CPU ×4 : app visible | 4,0 s | 3,5 s | 3,2 s |
| 360, CPU ×4 : chiffres | 19,6 s | 16,1 s | 9,0 s |
| 1440 : app visible | 1,5 s | 1,4 s | 1,3 s |
| 1440 : chiffres | 5,2 s | 4,4 s | 2,5 s |
| Mitarbeiter 4G, première visite | 6,8 Mo, 8,2 s | 4,8 Mo, 8,2 s | 4,5 Mo, 7,9 s |

L'objectif de 2 s n'est pas atteint au téléphone. Gain de chaque clé seule : pas séparé.

## Styles
Une insertion dans la page recalculait ≈ 5 280 éléments, maintenant ≈ 2 710. Rendu : 15 écrans × 360/768/1440, 0 écart (thème clair ; sombre et survol pas couverts). Garde : `src/__tests__/css-seitenweit-1223/`.

---
Ci-dessous : l'état d'avant la réunion (branche `c4/app-start-rechnen-1223`).

## Pour COORD2 : ce que je prends, ce que je laisse
- **Je prends** : les calculs du menu au démarrage dans App.jsx et les fonctions qu'il appelle.
- **Je ne touche pas** : lecture du serveur, SQL, mémoire et vagues du Planspiel, « Lage d'abord » (P1), feuille de style critique (P4), `chunk-plan`.
- **Une ligne chez quelqu'un d'autre** : `zwillingZustand/zustand.js` (la publication attend les calculs, seulement clé allumée).

## Mesuré avant (téléphone 360, processeur ×4, semaine inventée, 26 semaines, Geschäftsführung, écran `/lage`)
| fonction | appels | pour quoi |
|---|---|---|
| `mitFicheEintrag` | 5 257 | parcourait toute la carte des confirmations pour chaque personne et chaque jour |
| `weekEinsaetze` | 97 au démarrage, plus ≈ 200 vers 10 s | dépliait chaque semaine à neuf pour chaque compteur du menu |
| `lohnIstAbweichung` | toutes les semaines | une ligne du menu ; le plus long bloc avant l'écran (≈ 860 ms) |
| `berlinMitternacht` | à chaque ligne de la file | 70 à 160 ms par tour |

## Fait
**Sans clé, même résultat, plus vite**
- La carte des confirmations est lue une fois par semaine dépliée.
- Six compteurs du menu se servent de la semaine déjà dépliée.
- Une semaine hors de la fenêtre demandée, ou sans heure réelle « ok », n'est plus dépliée.
- Minuit de Berlin est gardé par jour.

**Clé `perf:app_start_spaeter_1223` (livrée éteinte)** : cinq sources du menu se calculent après l'écran, par morceaux. Fiche : `docs/schalter/perf-app-start-spaeter-1223.md`.

App.jsx : douze compléments, nommés mot pour mot dans `src/__tests__/c2-reiter-emoji-1222/_komplemente.js` (`START_APP`), aucune ligne ajoutée.

## Même résultat, prouvé
- 14 bancs neufs comparent chaque raccourci à l'écriture d'hier, sur des plans tirés au sort.
- Texte entier de l'écran Lage comparé avant / après, clé éteinte et clé allumée, 8 profils : identique, sauf l'Einsatzleitung (26 ou 28 points). La version d'avant bascule elle-même entre 26 et 28 d'un passage à l'autre.
- Trouvé grâce à cette comparaison et corrigé : clé allumée, la liste partait au serveur avant la fin des calculs, et « Rechnung fehlt » manquait une minute.

## Pour ceux qui tiennent les styles (S5, CSS-SOCLE, COORD2) : la moitié des blocages qui restent
Ce n'est plus du calcul. Au démarrage, le navigateur recalcule une quinzaine de fois le style de **toute** la page (1 200 à 1 450 éléments) : 3,2 s au total, 110 à 370 ms chaque fois.
- **Ajouter un seul `<div>` dans `.content` coûte 300 à 650 ms.** Sans les règles de position (`:nth`, `:first`, `:last`, `:has`, `+`, `~`) : 1 ms.
- Cause : des règles qui finissent par « n'importe quel enfant » après une position, par exemple `… > .addweek > *`, `… > div:first-of-type > *`, `.content > :last-child > :last-child`. Une seule suffit à tout recalculer (jusqu'à 543 ms).
- 63 règles trouvées, liste : `docs/plan-1217/compte4/app-start-1223/regles-css-page-entiere.txt`. **Liste incomplète** : la recherche a été coupée faute de mémoire, et retirer ces 63 règles n'a pas encore été essayé.
- La même feuille `.v2e{…}` (185 règles) est posée au moins cinq fois dans la page.
- Correction probable : nommer l'enfant par une classe au lieu de `*` ou `:last-child`. Outil : `scripts/app-start-1223/stil-schuld.mjs`.
