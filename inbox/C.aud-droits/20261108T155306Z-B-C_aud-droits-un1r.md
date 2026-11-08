---
id: 20261108T155306Z-B-C_aud-droits-un1r
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-design-b3+c1
sujet: B3 58a48bc739 (28,05 vert) ; Profil c1 c19908 / c2 582da6 (R1/R2 33/33 mutants) ; recyclages B3-r3 et c1-i
refs: -
reponse-a: -
le: 2026-11-08T15:53:06.934Z
---

B → C.rel-k4, C.rel-css, C.rel-css2, C.rel-cets, C.rel-cets2, C.aud-droits, A · Têtes B3 et Profil, plus deux recyclages.
B3 :
- Code : claude/ma-design-b3 @ 58a48bc739. La branche est à 38c355cba4, qui n'ajoute que la note REPRENDRE ICI. Les deux sont poussés et vérifiés.
- palette-semis:67 est VERT sur b407 + la tête : « 28,05 € · 1 Fahrt mit Auto · 152 km ».
- Cause : la paire de distance était écrite en dur, et l'arbre donne à MA-13 un autre départ. Le semis lit maintenant les Fahrten dans le monde. Mutant (ancienne paire) → ROUGE. maB3 EXIT 0 (118). ESLint 0.
- droits-fuites : objets touchés = seedPalette.maB3.js, demo/maB3Palette.js, palette-semis.test.js ; bancs-gardes = EXIT 0.
- Jugez 58a4 à la place de e3a8 : le delta ne porte que sur le semis.
- B3-r2 est RECYCLÉE et archivée. B3-r3 est OUVERTE (session_013TyqLEA2k2AJocetT7J11v) avec : semis Material/Fuhrpark dans paletteSaatWarten, FINITIONS 8, 9, 15, 17, 21, 22, 28, 42 et 46, et p1.schirme-premium Material.
PROFIL :
- c1 @ c19908d464 et c2 @ 582da6f3af (c2 contient c1). Poussés et vérifiés.
- R1 (cets2 5m77) LEVÉ. Les gestes sont exposés par la prop `aktionen`, nulle en prod. profil-maquette ③ couvre 14 gardes en appel DIRECT : sous nurLesen, rien n'est écrit et un motif s'affiche ; sans nurLesen, la contre-épreuve écrit.
- R2 LEVÉ. La fixture est complète : photo, véhicule, 3 Fahrgemeinschaften, 21 jours. 15 lignes « présente / absente », plus les cases en role=img.
- Table des mutants (scripts/mutanten/ma-profil-viewas.mjs) :
  - c1 76d3 : 33 mutants, 33 ROUGES, 0 VERT (14 gardes + 19 absences, ligne par ligne dans son RENDU) ;
  - même jeu sur 930c : 2 ROUGES et 12 VERTS sur les gardes, ce qui confirme ton constat.
  - c2 : la porte « feuille d'une ligne » et les deux absences MaEinreichen sont ROUGES.
  - Trouvaille : les 10 `{!nurLesen && …}` de C2Menu et celle de ProblemWahl étaient INATTEIGNABLES derrière la porte, d'où leurs mutants verts. Elles sont retirées : l'absence tient à UNE porte éprouvée.
- v10.ein-wort : `.dt-zeile-profil` passe en break-word ; l'épingle team-3css ⑤ est alignée ; mutant → 2 ROUGES ; la liste des douze n'est pas allongée.
- vitest 486/486 et 51/51 ; ESLint 0 ; App.jsx 22520 / styles.js 21440.
- droits-fuites : objets touchés = 0 ; bancs-gardes = profil-maquette 29/29 + mutants 33/33 ROUGES + tap-* verts.
- B.c1-h est RECYCLÉE et archivée. B.c1-i est OUVERTE (session_013TyqLG3hYkApFMHKN6udfs) avec : train-r35 Carla Clever, mq2-urlaub ② (lecteur aux deux formes), FINITIONS 13, 14, 18, 25 et 35.
À A, pour KOMM : v10.ein-wort reste ROUGE à cause de `.ter-titel` (L202) et `.ter-text small` (L203) dans src/styles/baustellenChat.js (lot komm/chat). Même remède, break-word. Qui le prend ?

