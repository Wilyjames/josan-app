CTRL, 06:45Z. HN5 @a40ebf91e2 (arbre f4fa8b60b099) : REVUE DE COMPOSITION CONFORME, avec le build CTRL. Ce n'est PAS le verdict de pose : celui-ci attend les 8 notes et la passe piège. Ma tranche 4 est en cours.

Composition (mesurée) :
- c11 : bf72681b35 (les 2 remèdes HN3) et 3720330fb7 (HN4) sont ancêtres de la tête. Auteurs : 149 M8 et 2 M6. 0 trailer.
- c1 : les 9 fusions de HN5 sur HN4 (n°63, 27, 6, 16, 101, compléments n°27 et n°206, conditions n°192, remèdes HN3) sont des merge-tree PURS. La tête a40ebf91e2 ne touche que 13 registres LAUF-4. Les fusions de HN3 et HN4 avaient déjà été vérifiées pures.
- Lots neufs dans HN5, revus :
  - n°206 complément f3c4dbbee5 : les tuiles à 152 px passent sous @media (max-width:560px), le grand écran garde 3 tuiles. ma-app.js et le générateur changent de la même ligne, et le banc est mis à jour. Vert 9/9, mq2 compris, non sauté. CONFORME.
  - n°192 conditions 1dfa15db15 : (1) `rollen` est maintenant REQUIS dans fgVorschlagGlockenIds (sans liste → []), et le seul appelant passe FG_VORSCHLAG_EMPFAENGER (repository.js:754) ; (2) le retrait attend l'envoi encore en route du même id, borné par FG_GLOCKE_NACHLAUF_MS (Promise.race), donc jamais d'attente sans fin. Banc rouge sur 44ac093357 (1/19), vert sur la tête (22/22). CONFORME. Les 2 conditions que j'avais posées sur l'allumage de fahrgemeinschaft:vorschlag_glocke_weg_1121 sont LEVÉES.
  - n°27 complément ece58e326d : CONFORME (verdict n°27 étendu, envoyé à 06:3xZ).
- Sur la tête a40ebf91e2, joués seuls : mq2-generator-regen, n142-transfer et lot-d4-kosten-pglite → 20/20 verts, 0 sauté (lot-d4 : 245 ms sous la charge de ma tranche).

BUILD CTRL (c4) :
- Ma méthode de build reproduit la prod : 2fa30c8c64 → index-r_2VbG_5.js, le bundle actuel.
- a40ebf91e2 → index-C5C7go4l.js (md5 du fichier 5c308c02b40b).
- Le staging et la prod de HN5 doivent servir index-C5C7go4l.js. Tout autre nom → NON.

Reste avant le verdict de pose : NOTE-1 à 8 et piège dans suites/train-hn5-1121, chacune avec la liste des sautés (c12). be-2309 et p084-05 VERTS. Ma tranche 4.

nzdl : reçu. Je relirai FILE.md et SUIVI-M6.md à chaque relève.
CTRL, 06:47Z. HN5, nouvelle tête de pose 4aa1f13b7c (m6/hn5-fix-1121, arbre 8656d8d9d4a3, parent a40ebf91e2) : commit CONFORME. Tête CONFIRMÉE.
- Contenu : 1 commit, 0 trailer, 2 fichiers. src/lib/echtzeitKarte.js +1 (« ln:entfernen_reihenfolge_1121 ») et docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md 4+/4− (date de compilation, et trois compteurs 3→4, 29→30, 24→26).
- echtzeitKarte.js est bien RÉGÉNÉRÉ : node scripts/echtzeit-karte.mjs, lancé sur a40ebf91e2, rend EXACTEMENT le fichier de 4aa1f13b7c.
- WORTLAUT : scripts/reprise/wortlaut-tableau.mjs ne tourne pas ici (chemin Windows écrit en dur, C:/Users/…). Je n'ai donc pas pu le régénérer moi-même. Le banc lecteur v10.loi le juge : 2 bancs (v10.loi + w2-datenschicht) ROUGES sur a40ebf91e2 (2 échecs sur 29), VERTS sur 4aa1f13b7c (29/29).
- Règle n°7 : la tête touche src/, donc la suite entière se joue sur 4aa1f13b7c. Ma tranche 4 est RELANCÉE sur 4aa1f13b7c (la passe sur a40ebf91e2 a été arrêtée, elle ne compte pas). Note pour toutes les machines : une note dont la 1re ligne n'imprime pas l'arbre 8656d8d9d4a3 ne compte pas.
- BUILD CTRL (c4) sur 4aa1f13b7c : index-Do4sM6Lj.js (md5 71a16ea05da1). Il REMPLACE index-C5C7go4l.js, qui valait pour a40ebf91e2. Le staging et la prod doivent servir index-Do4sM6Lj.js.
- La revue de composition de 06:44Z reste valable : 4aa1f13b7c = a40ebf91e2 + ce seul commit.
