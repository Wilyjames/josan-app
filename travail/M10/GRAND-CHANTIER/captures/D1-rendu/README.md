# D1 rendu — captures AVANT / APRÈS (bloc AbrufVorschlaege, clé `projekte:ln_abruf_vorschlag_1204`) — M40-W2, 06.12

- **AVANT** = la prod **429afa4127**. **APRÈS** = `m40w2/d1-rendu-1206` @ **1373ccbc03**.
- Même script que la porte (`d1-branchement-captures.mjs`), mêmes données inventées, même monde Offenbach. 0 requête sortante.
- Build D70 pour chaque côté : 4 `VITE_SUPABASE_*` factices, 140 assets, seul `bank.supabase.co` dans dist. dist n'est pas commité.
- Chromium, 390×844 et 1280×900, deviceScaleFactor 2, clair puis sombre, TZ Europe/Berlin.
- `avant/` : 40 PNG + `releve.json`. `apres/` : 40 PNG + `releve-aus.json` + `releve-an.json`.
  - Les AN d'après viennent du dernier passage, avec les cibles à 44 px sur bureau.
  - Les AUS d'après viennent du passage précédent : le composant n'est pas monté sous AUS, et seule sa CSS locale a changé depuis.
- Noms de fichier : `d1-{heute,modell}-{aus,an}-{390,1280}-{hell,dunkel}-{bloc,ecran,wahl}.png`.
  - `heute` = LV & Lose du Tracker ; `modell` = Los du Nachtrag-Modell.
  - `-wahl` = la proposition avec la ligne K, après le choix de la position au libellé le plus long.

## Relevé AN, avant → après (16 états chacun)
| | avant | après |
|---|---|---|
| pageerror / console / réseau sortant | 0 / 0 / 0 | 0 / 0 / 0 |
| débordement page / hors écran / interne (390 et 1280) | 0 / 0 / 0 | 0 / 0 / 0 |
| noms de personnes | aucun | aucun |
| contraste le plus bas, clair / sombre | 5,78 / 5,52 | 5,78 / **6,34** |
| « Übernehmen » 390 / 1280 | 121×44 / 115×44 | 122×44 et 177×44 / 110×44 et 157×44 |
| select 390 / 1280 | 220×46 / **180×42** | **306×46 / 520×44** |
| libellé choisi | coupé : « 03.01.0040 · [St] Sch » | redit en entier sous le select |
| retrait de la liste | ≈ 40 px | 0 : aligné sur la carte du Los |
| ligne K sans position | rien ne le dit | « 1 Position ohne Zuordnung — wird nicht übernommen » + bouton « 2 von 3 übernehmen » |
| boutons | 2 primaires dorés empilés | 1 bouton secondaire par carte, à droite, au pied de la carte |
| texte des lignes en 1280 | 11 px (`fns`) | 13 px (`--fs-sm`) |
| graisses | 400 / 600 | 400 / 600 |

## AUS
Ni bloc ni requête, aux deux onglets, avant comme après (`-aus-`). Le banc md5 `ln-abruf-vorschlag-1204-aus` reste vert : l'écran d'hier à l'octet.

## Reste visible, sans lien avec D1
- Sous AUS comme sous AN, « Leistungsnachweis erfassen » est un lien centré dans `heute` et un bouton bordé à gauche dans `modell`.
- En 390, la barre du bas et la bulle « J » apparaissent sur les captures `-bloc` longues (éléments fixes) : c'est un artefact de capture.
- Le select, fermé, coupe encore un libellé long. On ne peut pas l'éviter avec un `<select>` natif : le libellé complet est donc redit dessous.
