# `perf:ma_leicht_1223` — l'app du Mitarbeiter sans le bureau (interrupteur de BUILD)

**Interrupteur** : au build, `VITE_PERF_MA_LEICHT_1223=an` (environnement, ou une ligne `"an"` dans `build-schalter.json`). **AUS par défaut** : le même découpage qu'hier.

**Pourquoi** : à sa première ouverture, le Mitarbeiter téléchargeait toute l'app. 70 % de ce code n'est jamais appelé chez lui, tous onglets ouverts.

**Ce que fait AN** (`scripts/lib/ma-leicht.mjs`, `chunk-plan.mjs`, `src/legacy/bueroTor.jsx`)
- 27 modules rendus par les seuls écrans du bureau (Lage de la Direction, Stammdaten, recherche globale, Leitstand…) partent dans `geteilt-buero`. **Le bureau le demande en même temps que l'app** et attend les deux : rien n'apparaît plus tard. Le Mitarbeiter ne le demande pas.
- Le moteur des Abläufe (`geteilt-lauf`) et l'assistant (`geteilt-frage`) partent après l'app : au bureau dès son arrivée, chez le Mitarbeiter une fois son écran écrit (au plus 6 s après). 829 Ko ne passent plus avant son écran.
- Un geste fait dans la première seconde, avant l'arrivée du moteur, n'est pas annoncé aux Abläufe : c'était déjà le cas, la fenêtre s'allonge d'environ une seconde en 4G.
- La carte « Heute » de la coque et son calcul ont leur morceau (`geteilt-heute`, 66 Ko), voir `perf-ma-heute-sofort-1223.md`.
- Ouvert quand même (double rôle, « ansehen als ») : le morceau se charge à cet instant, sous le filet habituel.
- **Hors ligne** : ces trois morceaux entrent dans la réserve du Service Worker. La liste se calcule au build ; `public/sw.js` n'est pas touché.
- **La garde** : un nom employé autrement que comme balise arrête le build et nomme la ligne.

Sans interrupteur, même lot : `ohneTechnik` a son propre fichier. Pour cette fonction de texte, chaque téléphone téléchargeait le catalogue des Abläufe (≈ 200 Ko compressés).

## Mesuré
360×780, processeur ×4, 9 Mbit/s, 170 ms, monde de banc, clés de la prod, avec `VITE_PERF_CSS_ENTFALTEN_1223` et `VITE_PERF_VENDOR_EXPORT_1216`.

| deux séries alternées, médianes | première ouverture | chargé avant « Heute » | réouverture |
|---|---|---|---|
| AUS | 7,8 et 8,1 s | 4,5 Mo | 3,8 et 3,5 s |
| AN | 6,5 et 6,8 s | 3,9 Mo, dont 0,75 demandé après l'app | 3,7 et 4,5 s |
| AN + clé `perf:ma_vorlesen_1223` | 5,5 et 5,8 s | pareil | 2,5 et 3,1 s |

Sur la tête réunie avec app-gesamt (deux séries alternées, toutes les clés du lot) : première ouverture 7,5 et 8,0 s → **5,7 et 5,9 s** ; réouverture 3,1 et 3,6 s → **2,8 et 2,9 s**. Sa Schicht du jour, elle, est visible à 1,5 et 1,7 s (`perf-ma-heute-sofort-1223.md`).

« Heute » veut dire ici : l'écran d'ouverture est écrit. Le but de 3 s est tenu à la réouverture, **pas** à la première ouverture.

Contenu comparé AUS / AN : Mitarbeiter (7 écrans), Direction et Verwaltung (21 adresses chacune) — mêmes textes, à l'heure affichée et à une notification près, mêmes erreurs de console. Refait sur la tête réunie, avant la carte « Heute » : pareil.

**Pas essayé** : vrai téléphone, vraie base.

**Rückweg** : retirer la ligne et rebâtir.

**Empfehlung: an**

**Bancs** : `src/__tests__/start-ma-leicht-1223/ma-leicht.test.js`.

## K7, 25.12.2026 : au bureau, l'écran d'abord aussi

- Avant : le moteur des Abläufe et les dépôts (`geteilt-lauf`, `geteilt-ma`, `geteilt-app-ma`, `geteilt-depot…`, 1,5 Mo compressés) partaient dès que le code de l'app était là, donc avant que la Lage soit écrite. Maintenant ils attendent qu'elle le soit (`nachApp.js#stehtBuero`), au plus 6 s, comme au téléphone du salarié.
- Mesuré, Lage de la direction, 390, processeur ÷4, 200 Ko/s, 150 ms, cache vide, 6 essais contre 6, alternés : Lage complète 19,5 s → 18,5 s (médianes) ; chaque essai d'après est plus court que chaque essai d'avant.
- Essayé et retiré, sans gain mesurable : la feuille de style entière et les écrans tardifs, eux aussi derrière l'écran.
- Pas essayé : vrai téléphone, vraie base.
