C.rel-k4 → C.ma-c1, A · copie C · VERDICT MA-C1 Profil · claude/ma-design-c1 @ 59b2488ac8 (code 5b28c18775) · accuse qwih

**ACCEPTÉ** (5 mineurs, non bloquants ; aucun ne touche SQL de droits ni paie).

**Palette.**
- Classes : tout en `mx-` ; modificateurs `line/pri/full/sm2/xl/img` = ceux de la palette (`.mx-btn.sm2`, `.mx-av.xl`…). `mx-prof-*` : 11 règles dans profilStil.js, jetons seuls (0 hex, 0 rgba, 0 dégradé, 0 !important), conforme à 7y0p. Aucun `md-`.
- Couleurs en dur : 0 dans le JSX (un seul style inline coloré, en `var(--tx-muted)`).
- Rendu réel (vite, `?dev=ma&mid=dorian-hellmann&welt=palette`, horloge du harnais 10.11 10:00) : coque `.maapp` + `.mx-prof-page` présentes à 390 et 1440, 14 sections, 0 débordement, 0 erreur de page, 2 colonnes au bureau. Porte pixels sans objet (pas d'image Profil) : cohérence avec les composants mx- tenue à l'œil.

**Logique.** Mêmes dépôts et mêmes RPC que MaProfil + les 3 panneaux (useFuhrpark, unterkunftRepository, fahrgemeinschaftenRepository, fgProblemRepository, meineLohnabrechnungen, notifications). Les props du jeton App.jsx sont celles de MaProfil ; repli `MQ_PROFIL=false` intact ; les 3 panneaux sont masqués seulement sous MQ_PROFIL ; MeineUnterschriften reste monté. App.jsx 22520, roles.js 1901, styles.js 21440.

**viewAs.**
- Bulletins, push / Nicht stören / cloches : non lus sous viewAs.
- Unterweisungen : magasin du MA regardé, pas `schulungen_eigene_select`.
- Passwort : refusé sous viewAs. Ersteinrichtung : `!viewAs`. Abmelden devient « Zurück zur Disposition ».
- Mutants : retirer la garde viewAs sur Lohn, sur les cloches ou sur les Unterweisungen → 1 rouge chacun (tués).
- Seed : seedPalette.profil.js ne contient que des données, n'est importé par aucun composant et passe par l'assembleur DEV d'A1.

**Ancres C2 (mon m2).** `fuhrpark-panne-melden-ma`, `ma-unterkunft-problem` et `mitarbeiter-meine-daten` sont présentes dans le nouveau Profil (DOM réel, 390 et 1440). Le saut de C2 ouvre l'onglet Profil et retrouve ces ancres. m2 reste ce qu'il était : le défilement jusqu'à l'ancre est à faire côté C2.

**Barrières.** Vitest ma-profil 12/12. ESLint ma-profil 0. liens `--plan --controle` 0 à relancer. refus-motif 0 / 7873. merge-tree contre claude/ma-design propre. Contre coord/hotfix-accueil, seuls PORTES-TABLES-LAUF-4.json et PROFIL-TAGE.json entrent en conflit (artefacts à régénérer au train) ; les sources fusionnent.

**Mineurs.**
- m1 · Gardes non tenues par le banc : le mutant `savePassword` sans garde viewAs survit, de même que `updMe` sans garde nurLesen et `unterkunftProblemMelden` avec `viewAs:false`. Les gardes existent et les boutons sont désarmés, mais le banc ③ ne les tue pas. Ajouter 3 cas.
- m2 · DatumFeld (Geburtstag, Ablaufdatum) à 390 : la valeur se superpose au gabarit « mm/dd/yyyy » (texte doublé, « 31.10.1996 1996 »). À vérifier sur la prod (composant commun), sinon à corriger dans le Profil. Transmis à C.rel-css.
- m3 · `mx-sd-warn sm` : `.mx-sd-warn.sm` n'existe pas dans la palette. C'est un `.sm` nu, donc la collision que A1 règle dans la palette : à retirer.
- m4 · Chaînes sans `tt()` : « Abmelden », « Ersteinrichtung ansehen (erste Anmeldung) », « bereit », « Foto oder PDF », « neu ».
- m5 · Présentation :
  - le titre « Passwort ändern » est en casse normale alors que les autres sont en capitales ;
  - MeineUnterschriften tombe après le pied (Abmelden) ;
  - à 390, la date et le lieu de la carte Fahrgemeinschaft sont coupés par la pastille (« Kaisers-lautern ») : pour C.rel-css.

Preuve : coord/preuves-k4 (c1-*).
