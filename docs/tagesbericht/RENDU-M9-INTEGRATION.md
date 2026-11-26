# RENDU M9 · intégration (m9/tb-integration, base c77f684d60)

Tête : voir le message RENDU. Ordre de M8 : schrift, kompakt, d5, schnell, design-rest, puis jeton R1–R4, Art. 13 v3, c2c4. Une fusion par commit, en `--no-ff`, sans rebase.
`git diff --stat c77f684d60` avant ce rendu : 139 fichiers, +10511 −196. App.jsx : la seule ligne 6127 (jeton) ; le patch C2 n'est pas appliqué. Paie : rien.

## Fusions et commits (first-parent)
- 5a87994c06 schrift 7065fe24a1 (apporte jeton 08e40a60a5) · 53780c8b65 kompakt b2da050f00 (100000) : sans conflit.
- d2b1b062aa d5 bf3da9503d (120000) · ae7e8089c9 060cb655f2 schnell (cherry-pick -x).
- 31adb92c9f 2c8d2cf57e 1b070beab7 design-rest (400b405cc5, 0d72ace3bd, 26756724e8 : R1 n° 13) (200000) · 31d8f89af4 couture des bancs.
- Couture jeton k97p :
  - c617b3b6d7 R1 : B4-3 sous la clé dialog (b4Termine.js) ;
  - b727da23fb R2 : `typ` dans mitteilungZeile ;
  - 3dc0a38446 R3 : banc b4-jeton ;
  - 37c92de777 R4 : ETAT-CIBLE vorschlag « an ».
- f3803cfe74 Art. 13 v3 (210000) · 3e9b39102f c2c4 977ab621b3 (110000) · e3d2f4a885 couture c2c4.

## Conflits, les deux côtés gardés
- **Listes PGlite** : union. **ETAT-CIBLE** : kompakt, fristen, vorrat_ruhe (`quelle` remis). **manifest** : les cinq entrées. **schalter.js** : tous les blocs.
- **ThemaKarte** : `felder` ET `frist`.
- **TagEditor** :
  - imports et props kompakt et d5 ;
  - le Geplant du jour, puis l'emplacement d5 de la Leiste ;
  - `punktUebernehmen` : `schnell || seitKontext`, puis la règle kompakt ;
  - `startAus(…, mitTag, mitOffen)` ; à l'envoi, la garde kompakt, puis les choix ouverts ; `geplant` est un choix ouvert lui aussi.
- **MeinTagesbericht** : SchriftWahl, puis le Provider des cases. **TagesberichteTeam** : Nur lesen + Fristen der Woche ; Nur lesen en tête du fragment Schrift.
- **KommTeam** : les imports de c2c4 R5 (`dmTerminFaden`) ET de jeton R1 (`b4DmFaden`). Les deux lectures restent, chacune sous sa clé.

## Coutures de bancs (aucune source)
- Mondes dans l'ordre de pose : chaque monde exclut les migrations posées après lui ; vorrat-ruhe exclut celles du 26.11 comme celles des 24–25.11.
- kompakt-aus-empreintes : « saisie an » allume design ; remesurée sur l'intégration sans kompakt, la tête est identique sur les 8 cartes.
- Art. 13 v3 : d-aus (l'écart nommé datenschutz) et kompakt-aus remesurées pour les seuls écrans de la carte du Hinweis. Le texte v2 remis les redonne à l'octet.

## Corps SQL (ordre de pose 100000 → 110000 → 120000 → 200000 → 210000)
| migration | corps remplacé | remplace | inverse |
|---|---|---|---|
| 100000 kompakt | tag_json, team / tag_schreiben, text_schwaerzen / tag_erfasst | 24210000 / 25120000 / 24230000 | = à l'octet |
| 110000 vorrat_ruhe | — (3 fonctions neuves) | — | drop |
| 120000 fristen | auskunft / aufbewahrung_purgen | 25380000 / 25430000 | = à l'octet |
| 200000 konten_namen | — (fonction neuve) | — | drop |
| 210000 Art. 13 v3 | hinweis_textfassung (`select 3`) | 25400000 | = à l'octet |

- Aucun corps n'est remplacé par deux migrations neuves. vergleich : 0 écart.
- md5 (migration / inverse) :
  - 100000 f33ea56e9d4e / 29eb6ee5e7a7 ;
  - 110000 2f6abfe17321 / 5ffa9539c571 ;
  - 120000 3bff54ede0e0 / 2824bba99665 ;
  - 200000 f04e86b7075f / 3c5cc41d96f1 ;
  - 210000 1268326e5f14 / 20b0050d78b0.
- Pose de l'Art. 13 v3 : le client d'abord (HINWEIS_TEXT_FASSUNG = 3), puis 210000. Entre les deux, « Verstanden » rend 22023.

## Bancs et build
- tagesbericht + dispoteam + notifications + todo + c2 (lib) + schrift : 296 fichiers, 3993 verts.
- **1 rouge**, schnell-ansicht cas 13 : `setInterval` dans tagesbericht/vorratRuhe.js. Il vient de c2c4 et rougit SUR sa propre branche (977ab621b3), donc ce n'est pas la fusion. Je ne touche pas le code de c2c4 ; à corriger par son auteur.
- Clés AUS (d-aus, design7, design8, kompakt-aus) : vertes. `npx vite build` : OK. Lint : aucune erreur neuve.

## Ouvert
- Le cas 13 de c2c4 ci-dessus. Ensuite, la fusion de konzept-a (220000) et de konzept-b (230000).

droits : code sur m9/tb-integration, aucune pose ; aucune donnée personnelle
