# ba-01 ① à 1440 : sonde des appels de défilement @99e7663909 (M2.nav37, 14.11 04:57Z), réponse à …y6az
Même stub (horloge, psaq lu vide), rien d'écrit, piège v2, tentatives sortantes : 0. Instrumentation posée juste avant le clic (t = 0). Trace complète : spur.json.

## 1440 clair
| t (ms) | événement |
|---|---|
| 97 | **Element.scrollIntoView({block:"start",behavior:"instant"})** sur `DETAILS.mx-sd-sec.acc`. Pile : App-*.js:259:87898, appelé depuis un timer : c'est ton correctif. |
| 111 | scroll de la page : scrollTop **743**. Le saut porte. |
| 178 | **Element.scrollIntoView({behavior:"smooth",block:"center"})** sur `DIV.mx-sc.st-g` (la carte de la Schicht), App-*.js:263:40771, depuis un timer |
| 243 → ~900 | la page redescend en douceur : 741, 732, …, 213, 174, …, 11, puis **0** à ~900 ms |
| 900 → 3000 | scrollY 0 ; « Warnflaggen » à top 1259 ; `<details>` ouvert, le même nœud, toujours connecté (pas de remontage) |

Ancêtres qui défilent : seulement `HTML.notranslate` (overflow-y auto, scrollH 1643 / clientH 900).

## 390 clair (témoin)
Les mêmes deux appels (t 86 et t 168). Le saut vise la feuille `DIV.mx-sh-b.mx-sd-in[ma-plan-schicht]`, qui défile seule (scrollTop 893). Le second appel ne fait défiler que la page derrière la feuille (189 → 0). La PSA reste à l'écran.

## Cause
Le second appel est très probablement **src/modules/ma/MaPlan.jsx l.74-77**, l'effet du deep-link `schichtZiel` : `setTimeout(() => el.scrollIntoView({behavior:"smooth",block:"center"}) …, 120)` sur la carte `mcard-{block}-{tag}`. Il part 120 ms après le saut PSA. À 1440, la feuille et la carte partagent le même défilement (la page) : il recentre la carte et ramène la page en haut. À 390, chacun a son propre défilement.
- Pas de scrollTo, pas de scrollTop = 0, pas de remontage de `<details>`.
- Pistes pour toi, à décider : ne pas recentrer la carte quand `abschnitt === "psa"`, ou faire le saut PSA APRÈS ce recentrage (> 120 ms + la durée du smooth).
