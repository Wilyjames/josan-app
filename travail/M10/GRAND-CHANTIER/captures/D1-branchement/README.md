# Porte visuelle de D1 branché (bloc AbrufVorschlaege), clé `projekte:ln_abruf_vorschlag_1204` — M40-W2, 06.12

Demande de M3, sur la prod **79df3b6abc**. Méthode de M40-P8 (C-versand) : harnais du circuit Offenbach.

## Conditions
- **Écrans** : le bloc n'est monté qu'à deux endroits (grep).
  - `LvLosePanel.jsx` l.170 : onglet « LV & Lose » du Tracker. Projet F, Nachtrag-Modell AUS. Préfixe **`heute`**.
  - `NachtragModellPanel.jsx` l.335 : onglet « Los 011 » du Nachtrag-Modell. Projet K, `nachtragModell: true`. Préfixe **`modell`**.
- **Monde** :
  - PGlite avec toutes les migrations et le double PostgREST ;
  - réseau bloqué hors 127.0.0.1 : **0 requête sortante** ;
  - clés `SCHLUESSEL_PROD` du harnais ; compte Leitung (`chefin`).
- **Build D70** :
  - 4 `VITE_SUPABASE_*` factices (`bauen()` du harnais) ;
  - 140 assets ;
  - le seul domaine `*.supabase.co` dans dist est le factice `bank.supabase.co`.
  - dist est resté dans le scratchpad, il n'est pas commité.
- **Données inventées** : 3 LN fictifs par projet, posés par `dokument_setzen` sous la Leitung.
  - **A** (`X-2026-01n1`) : proposition complète, lettre C.
  - **B** (`X-2026-01n2`) : une ligne de la lettre K → « zuzuordnen » avec son select.
  - **C** (`X-2026-01n3`) : déjà Abruf du Los (`ausLn`), puis repassé en Entwurf sans Freigabe → Abweichung « nicht mehr freigegeben ».
  - Les personnes portent « (erfunden) » et ne paraissent jamais à l'écran (relevé `namen: false`).
- **États** :
  - AUS : clé retirée de `read_from` ;
  - AN : clé à « an ».
- **Prise de vue** : Chromium, 390×844 et 1280×900, deviceScaleFactor 2, clair puis sombre (`data-theme=dark` + `prefers-color-scheme: dark`), TZ Europe/Berlin.

## Fichiers (40 PNG)
- `d1-{heute,modell}-{aus,an}-{390,1280}-{hell,dunkel}-bloc.png` (16) : pleine largeur, du bloc (en AUS : de l'endroit où il serait) jusqu'à « Leistungsnachweis erfassen ».
  - En 390, la barre du bas et la bulle « J » restent dans l'image (éléments fixes). C'est un artefact de la capture longue.
- `…-ecran.png` (16) : la fenêtre telle qu'on la voit. Le haut du bloc est à 160 px, défilement vérifié (`ecranTop`).
- `d1-*-an-*-wahl.png` (8) : la proposition B après le choix de la position au libellé le plus long. Relevé : `releve-wahl.json`.
- `releve.json` : par capture, débordements, cibles, contrastes, select, tailles et graisses de police, erreurs console, réseau.
- `d1-branchement-captures.mjs` : à lancer depuis la racine du dépôt : `node <script> --dist <d> --bilder <b> [--nur an]`.

## Relevé (16 états)
| | AUS (8) | AN (8) |
|---|---|---|
| pageerror / erreur console | 0 / 0 | 0 / 0 |
| débordement de page / hors écran / interne / texte coupé (CSS) | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| bloc présent | non | oui : 2 propositions + 1 Abweichung, aux deux onglets |
| noms de personnes à l'écran | — | aucun |
| contraste le plus bas du bloc | — | 5,78 en clair, 5,52 en sombre (AA tenu) |
| « Übernehmen » | — | 121×44 (390), 115×44 (1280) |
| select « zuzuordnen » | — | 220×46 (390), **180×42 (1280)** |
| libellé choisi dans le select | — | **coupé** : texte de 525 px dans 220 px (390), 417 px dans 180 px (1280) |
| tailles / graisses de police dans le bloc | — | 5 / 400 et 600 |

## Défauts → captures (je signale, je ne corrige pas)
| # | défaut | gravité | captures |
|---|---|---|---|
| V1 | **Retrait de la liste.** `ul.kf-liste` garde le retrait par défaut (≈ 40 px aux deux largeurs). Les propositions sont décalées à droite de l'Abweichung, des champs au-dessus et de « Leistungsnachweis erfassen » : l'alignement à gauche de la carte est rompu. | moyen | tous les `-an-*-bloc` / `-ecran` |
| V2 | **Libellé choisi coupé dans le select.** Les libellés du LV vont jusqu'à 66 caractères ; en 390 on lit « 03.01.0040 · [St] Sch ». La Leitung ne voit plus quelle position elle a choisie. | moyen | `*-wahl.png` |
| V3 | **390 : séparateur orphelin et lignes mal groupées.** Le morceau « · Einsatzstunden: 17,5 » passe seul à la ligne et commence par « · ». La ligne suivante (« 01.01.0020 … ») est plus près de cette quantité que de son propre libellé, donc on ne voit plus quelle quantité va avec quelle position. Même chose pour la ligne K : « Buchstabe K … » puis « · Einsatzstunden: 9 » puis le select. | moyen | `*-an-390-*` |
| V4 | **Hiérarchie « premium ».** Deux boutons primaires dorés « Übernehmen » empilés, sans carte ni séparateur entre les propositions. Les lignes de position et les quantités (la donnée clé) sont en `fns` 11 px en 1280 (12 px en 390), alors que le select est en 16 px. Le reste de la carte parle en 13–16 px. | moyen | `*-an-1280-*`, `*-an-390-*` |
| V5 | **Hauteur du select en 1280 : 42 px**, sous la cible de 44 px. | bas | `*-an-1280-*` |
| V6 | **Icône de l'Abweichung seule sur sa ligne**, au-dessus du texte au lieu d'être alignée avec lui. Visible aux deux largeurs. | bas | `*-an-*-bloc` |
| V7 | **Comportement à confirmer, pas visuel.** Sur B, « Übernehmen » reste actif tant que la ligne K est « zuzuordnen ». Un clic prend les deux lignes positionnées et laisse la ligne K sans rien dire. C'est le code voulu par D1 (`abrufAusVorschlag`), mais l'écran ne dit pas qu'une ligne reste de côté. | question | `*-an-*-bloc` (B) |

Préexistant, sans lien avec D1 : sous AUS comme sous AN, « Leistungsnachweis erfassen » est un lien centré dans `heute` et un bouton bordé à gauche dans `modell`.

## AUS
Aux deux onglets, l'écran est celui d'hier : ni bloc ni requête. Le banc md5 `ln-abruf-vorschlag-1204-aus` le garantit déjà ; les captures `-aus-` le montrent.
