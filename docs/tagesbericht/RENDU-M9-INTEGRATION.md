# RENDU M9 · intégration (branche m9/tb-integration, base c77f684d60)

Tête : voir le message RENDU (ce fichier y est commité). L'ordre est celui de M8 (15:54Z), avec c2c4 À LA FIN (bus 16:12Z) : c2c4 n'est PAS encore dedans.
Une fusion par commit, en `--no-ff`, sans aucun rebase. `git diff --stat c77f684d60` avant ce commit : 102 fichiers, +8149 −142.

## Fusions (first-parent)
| commit | ce qui entre |
|---|---|
| 5a87994c06 | m3/tb-schrift 7065fe24a1 (FINALE ; apporte jeton 08e40a60a5) — sans conflit |
| 53780c8b65 | m3/tb-kompakt b2da050f00 (FINALE, 100000) — sans conflit |
| d2b1b062aa | m3/tb-d5 bf3da9503d (FINALE, 120000) |
| ae7e8089c9 · 060cb655f2 | cherry-pick -x de schnell 741b1f11c0 et 796c2ec10c — sans conflit |
| 31adb92c9f · 2c8d2cf57e | m9/tb-design-rest 400b405cc5, puis 0d72ace3bd (le rendu seul) (200000) |
| 31d8f89af4 | couture : bancs seulement (voir plus bas) |

- App.jsx : une seule ligne change, 6127, celle de jeton. Le patch C2 n'est pas appliqué.
- enteteModell, AuthGate, roles, styles.js : intacts. Aucun chemin de paie.

## Conflits et résolution (les deux côtés gardés à chaque fois)
- **Listes des mondes PGlite**, 17 fichiers : union des migrations. basis et vertretung sont en deux lignes chez M9, et les trois y sont.
- **ETAT-CIBLE.json** : l'objet kompakt, puis l'objet fristen (`quelle` remis). C'est un JSON valide.
- **manifest-abweichungen.json** : `_zweck` reçoit les trois suffixes, et `ausstehend` les trois entrées (100000, 120000, 200000).
- **schalter.js** : les blocs kompakt et fristen, à la suite.
- **ThemaKarte** : `felder` (kompakt) ET `frist` (d5) dans la signature. Aucun composant neuf n'a été nécessaire.
- **TagEditor** :
  - les imports kompakt, d5 et M9 ;
  - les props `felder` et `frist` ;
  - le Geplant du jour (kompakt), PUIS l'emplacement d5 qui porte la Leiste de dictée. C'est le même emplacement d'enfant qu'hier ;
  - `punktUebernehmen` : `schnell || seitKontext`, puis la règle kompakt ;
  - `vorschlagPanel` (M9) garde `kompakt`.
- **MeinTagesbericht** : SchriftWahl, puis le Provider des cases de contexte autour de `{inhalt}`.
- **TagesberichteTeam** :
  - les imports ;
  - Cockpit : « Nur lesen » sur OffenePunkte, puis « Fristen der Woche » dans l'emplacement du Cockpit ;
  - Lesen : la ligne « Nur lesen » en tête du fragment Schrift.

## Couture 31d8f89af4 (bancs seulement, aucune source)
- Ordre de pose dans les mondes :
  - 200000 est hors des 15 mondes qui excluaient 100000 et 120000 ;
  - kompakt-pglite tourne sans 120000 ni 200000 ;
  - fristen-pglite tourne sans 200000.
- kompakt-aus-empreintes : deux cartes, « saisie an » et « … kompakt aus », allument tagesbericht:design, et Schrift et design-rest changent ce rendu à dessein.
  - Elles sont remesurées par ce banc sur la même intégration SANS kompakt (arbre local).
  - La tête rend les mêmes empreintes sur les 8 cartes.
  - Les 6 autres cartes gardent les empreintes de 08e40a60a5.

## Corps SQL remplacés (ordre de pose 100000 → 110000 → 120000 → 200000)
| migration | corps remplacé | remplace | inverse |
|---|---|---|---|
| 100000 kompakt | tag_json, team | 20261124210000 | = à l'octet |
| 100000 kompakt | tag_schreiben, text_schwaerzen | 20261125120000 | = à l'octet |
| 100000 kompakt | tag_erfasst | 20261124230000 | = à l'octet |
| 120000 fristen | auskunft | 20261125380000 | = à l'octet |
| 120000 fristen | aufbewahrung_purgen | 20261125430000 | = à l'octet |
| 200000 konten_namen | — (1 fonction neuve) | — | drop |

- Aucun corps n'est remplacé par deux migrations neuves, donc aucune couture SQL n'est nécessaire.
- L'Auskunft (120000) lit le jour par `tag_json` (100000) : le Geplant du jour y est.
- Essai avec c2c4 8676a88dd7 : 110000 n'a que 3 fonctions neuves et ne chevauche rien.
- md5 (12) des migrations / inverses :
  - 100000 : f33ea56e9d4e / 29eb6ee5e7a7 ;
  - 120000 : 3bff54ede0e0 / 2824bba99665 ;
  - 200000 : f04e86b7075f / 3c5cc41d96f1.
- `db-manifest vergleich` : 0 écart (1092 acceptés).

## Bancs et build
- Suite tagesbericht (TZ Berlin, PGLITE_MODELL_ORT, 2 workers) : **98/98 fichiers, 2276 verts, 0 rouge** (1 skip ; auftrag-bloecke est vert lui aussi).
- Clés AUS : d-aus-empreintes, design7-aus-teamziele, design8-miniwoche et kompakt-aus-empreintes sont verts.
- Hors module : design.schrift-einheitlich et todo/tb-ersatz-bericht-tag : 37/37.
- `npx vite build` : OK (exit 0).

## c2c4 (à sa tête finale)
- Essai à blanc avec 8676a88dd7 (branche locale, non poussée) : suite tagesbericht 101/101, 2298 verts ; build OK ; vergleich 0 écart.
- Les conflits attendus : ETAT-CIBLE, schalter.js, manifest, les listes basis/vertretung.
- La couture prévue :
  - 110000 dans les 15 mondes ;
  - kompakt-pglite sans 110000 ;
  - le filtre de vorrat-ruhe-pglite étendu au 26.11, car ses migrations exigent celles des 24–25.11.

## Ouvert
- Jeton est en relecture et c2c4 en correction. Si une tête bouge, je refais la fusion concernée.
- Lint : les erreurs des parents seulement (aucune neuve ; TagEditor propre).
- Art. 13 Textfassung 3 : la proposition est dans ART13-TEXTFASSUNG-3.md.

droits : code sur m9/tb-integration, aucune pose ; aucune donnée personnelle
