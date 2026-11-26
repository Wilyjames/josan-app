# RENDU M9 · intégration (m9/tb-integration, base c77f684d60)

Tête : voir le message RENDU. L'ordre est celui de M8 (15:54Z), c2c4 À LA FIN (16:12Z) : c2c4 n'y est pas encore. Une fusion par commit, en `--no-ff`, sans rebase.
`git diff --stat c77f684d60` avant ce rendu : 102 fichiers, +8149 −142.
## Fusions (first-parent)
- 5a87994c06 : schrift 7065fe24a1 (FINALE, apporte jeton 08e40a60a5), sans conflit.
- 53780c8b65 : kompakt b2da050f00 (FINALE, 100000), sans conflit.
- d2b1b062aa : d5 bf3da9503d (FINALE, 120000).
- ae7e8089c9 · 060cb655f2 : cherry-pick -x de schnell 741b1f11c0 et 796c2ec10c, sans conflit.
- 31adb92c9f · 2c8d2cf57e · 1b070beab7 : design-rest 400b405cc5, 0d72ace3bd, puis 26756724e8 (R1 k97p n° 13 : choix ouverts gardés ; startAus prend mitTag kompakt ET mitOffen, et le Geplant du jour est un choix ouvert lui aussi) (200000).
- 31d8f89af4 : couture des bancs.
- App.jsx : la seule ligne 6127 (jeton) ; le patch C2 n'est pas appliqué. enteteModell, AuthGate, roles, styles.js intacts. Paie : rien.
## Conflits, les deux côtés gardés
- **Listes PGlite** (17 fichiers) : union des migrations.
- **ETAT-CIBLE** : objets kompakt puis fristen (`quelle` remis), JSON valide.
- **manifest-abweichungen** : `_zweck` et `ausstehend` gardent les trois entrées.
- **schalter.js** : les deux blocs de clés.
- **ThemaKarte** : `felder` ET `frist` ; aucun composant neuf nécessaire.
- **TagEditor** :
  - les imports et les props kompakt et d5 ;
  - le Geplant du jour, puis l'emplacement d5 qui porte la Leiste de dictée (le même emplacement d'enfant qu'hier) ;
  - `punktUebernehmen` : `schnell || seitKontext`, puis la règle kompakt ; `vorschlagPanel` garde `kompakt`.
- **MeinTagesbericht** : SchriftWahl, puis le Provider des cases de contexte autour de `{inhalt}`.
- **TagesberichteTeam** :
  - Cockpit : « Nur lesen », puis « Fristen der Woche » dans l'emplacement du Cockpit ;
  - Lesen : « Nur lesen » en tête du fragment Schrift.
## Couture 31d8f89af4 (bancs seulement)
- Mondes dans l'ordre de pose :
  - 200000 est hors des 15 mondes qui excluaient 100000 et 120000 ;
  - kompakt-pglite tourne sans 120000 ni 200000 ;
  - fristen-pglite tourne sans 200000.
- kompakt-aus-empreintes : les cartes « saisie an » et « … kompakt aus » allument tagesbericht:design, que Schrift et design-rest changent à dessein.
  - Elles sont remesurées sur la même intégration SANS kompakt (arbre local).
  - La tête rend les mêmes empreintes sur les 8 cartes ; les 6 autres gardent celles de 08e40a60a5.
## Corps SQL remplacés (ordre de pose 100000 → 110000 → 120000 → 200000)
| migration | corps | remplace | inverse |
|---|---|---|---|
| 100000 kompakt | tag_json, team / tag_schreiben, text_schwaerzen / tag_erfasst | 24210000 / 25120000 / 24230000 | = à l'octet |
| 120000 fristen | auskunft / aufbewahrung_purgen | 25380000 / 25430000 | = à l'octet |
| 200000 konten_namen | (fonction neuve) | — | drop |

- Aucun corps n'est remplacé par deux migrations neuves, donc aucune couture SQL n'est nécessaire.
- L'Auskunft lit le jour par `tag_json`, donc le Geplant du jour y est.
- md5 : 100000 f33ea56e9d4e / 29eb6ee5e7a7 · 120000 3bff54ede0e0 / 2824bba99665 · 200000 f04e86b7075f / 3c5cc41d96f1.
- vergleich : 0 écart.
## Bancs et build
- Suite tagesbericht (TZ Berlin, PGLITE_MODELL_ORT, 2 workers) : **98/98 fichiers, 2280 verts, 0 rouge** (avec R1). auftrag-bloecke est vert aussi.
- Clés AUS : d-aus-empreintes, design7-aus-teamziele, design8-miniwoche et kompakt-aus-empreintes sont verts.
- Hors module : design.schrift-einheitlich et todo/tb-ersatz-bericht-tag : 37/37.
- `npx vite build` : OK. Lint : seulement les erreurs des parents (TagEditor propre).
## c2c4 (à sa tête finale)
- Essai à blanc avec 8676a88dd7, en local, non poussé : 101/101 fichiers, 2298 verts ; build OK ; 0 écart.
- 110000 a 3 fonctions neuves et ne chevauche rien.
- Couture prévue :
  - 110000 dans les 15 mondes ;
  - kompakt-pglite sans 110000 ;
  - le filtre de vorrat-ruhe-pglite étendu au 26.11, car ses migrations exigent celles des 24–25.11.
- Art. 13 Textfassung 3 : proposition dans ART13-TEXTFASSUNG-3.md (konstanten.js intact).

droits : code sur m9/tb-integration, aucune pose ; aucune donnée personnelle
