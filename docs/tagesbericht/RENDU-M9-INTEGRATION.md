# RENDU M9 · intégration FINALE (m9/tb-integration, base c77f684d60)

Tête : voir le message RENDU (ce fichier + 6ba1d1bb97). Une fusion par commit, en `--no-ff`, sans rebase ni force-push.
`git diff --stat c77f684d60` : 175 fichiers, +16604 −219. App.jsx : la seule ligne 6127 (jeton). Les patchs C2, SIGNALE et TERMINREF ne sont pas posés dans App.jsx : M8 s'en charge. Paie : rien.

## Fusions et commits (first-parent)
- schrift 5a87994c06 · kompakt 53780c8b65 · d5 d2b1b062aa · schnell ae7e8089c9 060cb655f2 · design-rest 31adb92c9f 2c8d2cf57e 1b070beab7 · couture 31d8f89af4.
- Jeton R1–R4 : c617b3b6d7 b727da23fb 3dc0a38446 37c92de777.
- Art. 13 v3 f3803cfe74 (210000).
- c2c4 977ab621b3 → 3e9b39102f, couture e3d2f4a885, cas 13 72bc0c3b99.
- konzept-a d6cf9e460b → b73a34fd47, termin_ref a97cd56abd.
- konzept-b 4633cd83eb → d8ea07924d.
- Art. 13 v4 6ba1d1bb97 (240000).

## Conflits et coutures (les deux côtés gardés)
- Listes PGlite, ETAT-CIBLE, manifest et schalter.js : union, dans l'ordre de pose.
- TagEditor (kompakt + d5 + M9 R1) · ThemaKarte · MeinTagesbericht · TagesberichteTeam : voir les commits de fusion.
- KommTeam : `dmTerminFaden` de c2c4 R5 ET `b4DmFaden` de jeton R1 ; chaque lecture reste sous sa clé.
- Cas 13 : useVorratRuhe relit au montage, au retour visible et au focus. Aucune minuterie ; les écouteurs sont retirés au démontage. Banc m9-vorrat-ruhe-sichtbar.
- termin_ref : la ligne de TERMINREF-PATCH.md, mot pour mot, dans ZielgespraechTermin.jsx. Banc m9-terminref-anschluss.
- konzept-b contenait déjà a97cd56abd : fusion sans conflit.
- Empreintes : seuls les écrans de la carte du Hinweis sont remesurés (texte v3, puis v4, « Fassung x.4 »). Texte et Fassung d'avant remis : les empreintes d'avant reviennent à l'octet.

## Corps SQL (pose 100000 → 110000 → 120000 → 200000 → 210000 → 230000 → 240000 ; 220000 n'existe pas)
| migration | corps remplacé | part de | inverse |
|---|---|---|---|
| 100000 kompakt | tag_json, team / tag_schreiben, text_schwaerzen / tag_erfasst | 24210000 / 25120000 / 24230000 | = à l'octet |
| 110000 vorrat_ruhe | — (3 fonctions neuves) | — | drop |
| 120000 fristen | auskunft / aufbewahrung_purgen | 25380000 / 25430000 | = à l'octet |
| 200000 konten_namen | — | — | drop |
| 210000 Art. 13 v3 | hinweis_textfassung (select 3) | 25400000 | = à l'octet |
| 230000 Quittung/Rückgabe | auskunft / aufbewahrung_purgen | **120000** | = 120000 à l'octet |
| 240000 Art. 13 v4 | hinweis_textfassung (select 4) | 210000 | = 210000 à l'octet (cmp 0) |

- 230000 garde toutes les lignes que 120000 avait ajoutées (12 dans l'Auskunft, 8 dans la purge).
- 210000 → 240000 : seul le `select` change.
- vergleich : 0 écart.
- md5 (migration / inverse) :
  - 100000 f33ea56e9d4e / 29eb6ee5e7a7 ;
  - 110000 2f6abfe17321 / 5ffa9539c571 ;
  - 120000 3bff54ede0e0 / 2824bba99665 ;
  - 200000 f04e86b7075f / 3c5cc41d96f1 ;
  - 210000 1268326e5f14 / 20b0050d78b0 ;
  - 230000 4531d3bb1cf0 / fe9b527f5d11 ;
  - 240000 617004cabdeb / a29018bf8f57.
- **Pose de l'Art. 13** (M8) : le client d'abord (HINWEIS_TEXT_FASSUNG = 4), puis 210000 et 240000 dans le même train. La carte ne revient qu'une fois chez chacun, en v4. Entre le client et 240000, « Verstanden » rend 22023.
- Texte v4, point 2 : la phrase de la Vertretung est remplacée entière (« …und deine Übergabe-Notiz — nie den Grund. »), sans doubler « nie den Grund ».

## Bancs et build (tête 6ba1d1bb97)
- tagesbericht, dispoteam, notifications, todo, fuhrpark, kraftstoff, material, k4, c2, schrift : 803 fichiers, 9061 verts, 2 skipped, **0 rouge**.
- hinweis-angaben-pglite ⑧bis (constante = serveur = 4) et ⑧quinquies (garde, forme, droits, la carte revient chez qui a confirmé la v3, inverse → 3) : verts.
- m9-art13-v4 : vert. Clés AUS (d-aus, design7, design8, kompakt-aus) : vertes.
- `npx vite build` : OK. Lint : aucune erreur neuve.

## Ouvert (hors de ce lot)
- R1' de konzept-b (suivi par M8, avant d'allumer la clé fristen).

droits : code sur m9/tb-integration, aucune pose ; aucune donnée personnelle
