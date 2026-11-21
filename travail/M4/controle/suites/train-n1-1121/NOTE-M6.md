# Train N1 @8986bb8c7f (arbre 2fd434ec8884) — tranches 1, 2 et piège (M6)
Journaux hors du bus (chez M6). Lancées avec passe-finale.sh, TZ=Europe/Berlin, --maxWorkers=2.

- Tranche 1 : 1110 fichiers verts, 6 sautés ; 9552 verts, 3 échecs attendus, 0 rouge.
- Tranche 2 : 1108 fichiers verts, 3 rouges, 5 sautés ; 9583 verts, 1 rouge.
  - tl-abwesenheiten-schirm et tl-antraege-schirm (parcours-015) : garde p015 hors piège — ATTENDU (ils passent sous le piège).
  - src/modules/chat/__tests__/be-2309-die-lesungen-stehen-nicht-in-der-schlange.test.js : « nachrichten » attend derrière la file chat:schreiben bloquée (expected 'attend' to be 'revenu').
    Rejoué SEUL : rouge 3/3 sur N1 ; rouge sur 3858760959 ; ROUGE SUR LA PROD 5e218490a6 (Berlin et UTC). N1 ne touche ni src/modules/chat ni src/lib/storage.js.
    → HÉRITÉ, pas un défaut du train. Confié à F3 comme défaut d'app à mesurer (n°71).
- Piège : 6 fichiers, 38 verts.
- Bilan M6 : 0 défaut du train ; 1 hérité nommé (be-2309).
