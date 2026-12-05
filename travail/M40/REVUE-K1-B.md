# REVUE K1 — intégration B (m10/b-integration-1204)

- **SHA relu : `f26d8c94d6`** (« P8-B-pret », inbox/M3/20261205T161537Z), en avance rapide depuis 4a2d53c4ff (dernière tête relue : code GO, visuel GO avec remarques, RC 08:11Z).
- Relectrice indépendante K1 : n'a écrit ni B ni ses fusions. Rien corrigé, rien poussé sur la branche relue.
- Périmètre (D136 : une relecture par lot, sur la tête finale) : le delta 4a2d53c4ff → f26d8c94d6 = 8 merges de prod (afd5b1e51c, lots 29 et 32, train19, train20, 29-bis, train21, train22) et 6 régénérations lauf4 ; plus la preuve 137 et la composition B × prod.

## Verdict : **GO**, à une condition de porte (137 A), sans nouvelle relecture
**Condition :** la tête posée doit CONTENIR la prod du journal actuelle — front **8de73ed3ef** (train23) **et 9544f12474** (lot Admin, 102200, migration seule) — et les bancs ci-dessous doivent être refaits **après** cette fusion, en UTC puis en Berlin. f26d8c94d6 ne les contient pas (P8 l'annonce : « M3 les fusionne à la pose »). Comme le recouvrement est vide (K1-B-5) et que les conflits ne portent que sur des registres et des listes, cette fusion relève de la décision 136 (« sans relecture M40 : bancs verts UTC = Berlin, commande dans le rapport ») — **sauf** si une résolution touche autre chose que les registres/listes ci-dessous : alors relecture.

## Constats
**K1-B-1 (OK) — rien de neuf écrit par B dans ce delta.** Les commits non-merge de P8 ne touchent que `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` et `LIENS-PLAN.json` (générateurs, D61). Le seul autre commit non-merge du delta (e9f23d78d0, P5, décision 117) est déjà dans la prod. **Aucune migration** dans B contre la prod (137 C sans objet).

**K1-B-2 (OK) — résolutions des merges.** Chaque merge comparé à l'arbre automatique (`git merge-tree`) : écarts seulement sur LIENS-LAUF-4/PLAN (régénérés ensuite), `docs/schalter/ETAT-CIBLE.md` et `vertretung-pglite.test.js`. Contrôle des unions sur la tête : ETAT-CIBLE.md (et .json) — 0 ligne de la prod perdue, 0 ligne de B@4a2d53c4ff perdue, 0 ligne en double ; vertretung NACH — même ensemble de 169 migrations que la prod, aucune perdue ni en double, tri numérique respecté ; la seule ligne qui diffère de la prod est le **commentaire** de fin de ligne (traces de fusion), aucune donnée.

**K1-B-3 (OK) — preuve 137 A sur e3873c04c0.** La tête contient e3873c04c0 (train22) et 6edf9df64a (29-bis). Voir la condition ci-dessus pour 8de73ed3ef et 9544f12474.

**K1-B-4 (OK) — intouchables.** Contre la prod e3873c04c0 : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun et src/lib/lohn.js inchangés.

**K1-B-5 (OK) — 137 B, croisement indépendant.**
- Delta de prod 36f731e830 (base commune) → e3873c04c0 × ce que B change : un seul fichier commun, ETAT-CIBLE.md (union, K1-B-2) — conforme au rapport. Modules communs sans fichier commun : projekte (prod : ProjekteBereich.jsx, projektDetailStil.js ; B : Checkliste, LvLosePanel, NachtragNachweis/Zahlung, TrackerAntrag/Parameter, export, kontrolleEntwurf, lvImport, repository) et statistik (prod : StatistikBereich.jsx, mieteNichtGemessen.js ; B : nachtragPeriode.js, wirtschaft.js). Pour couvrir un recouvrement de comportement (T15 ⑥), j'ai joué sur la tête de B **les bancs des deux deltas** (ci-dessous) : tous verts.
- e3873c04c0 → 8de73ed3ef (train23 : App.jsx, fuhrpark, material) et 9544f12474 (102200) × B : aucun dossier de code commun, aucune migration dans B ; `git merge-tree` : conflits sur LIENS-LAUF-4/PLAN, ETAT-CIBLE.md, vertretung (train23) et ETAT-CIBLE.md, vertretung, manifeste `ausstehend` (lot Admin) — registres et listes seulement.

**K1-B-6 (remarque) — non rejoué par K1.** Le passage « mod » complet (4596), x 854, fuhrpark 1561, audit+design 1275, lauf4 : chiffres de P8 repris sans vérification. Le rouge hotfix-1113-register-v5 (build partagé /tmp/rech-v5-dist) n'est pas dans ma sélection : je reprends le constat de P8 (préexistant, identique sur 2a6dfe85c4, vert seul).

## Bancs K1 sur f26d8c94d6 (`--maxWorkers=1`, UTC PUIS Europe/Berlin, 3 morceaux < 10 min)
- Union des fichiers de test du delta de prod 36f731e830→e3873c04c0 (82) et de ceux que B change contre la prod (50) : **131 fichiers, 1577/1577 UTC ; 1577/1577 Berlin** (48/880, 43/353, 40/344 par morceau, identiques dans les deux fuseaux).
- t12-etat-cible : 6/6 UTC, 6/6 Berlin.
- db-manifest vergleich : **0 écart** (2713 acceptés).
- Build D70 (4 VITE_SUPABASE_* factices) : **140 assets**, 0 sous-domaine de projet `*.supabase.co` dans dist/ ; dist/ supprimé, jamais commité, aucune valeur affichée.

## Clés (toutes AUS à la livraison ; je n'allume rien)
Ordre de P8 repris : glocke:panel_v2 puis einsatzsteuerung:avis_eine_pro_woche_1204 ; planung:fond_lesen_ohne_cas_1204 ; verwaltung:nicht_planbar_rueckzug_1204 ; rechte:rt_wieder_lesen_1204.

## Addendum K1 (05.12 17:12Z) : points de la demande de M3 (inbox/M10/20261205T161602Z)
1. **AUS = prod à l'octet** : rien de neuf dans le delta (K1-B-1). Les bancs AUS de B font partie des 50 fichiers de B rejoués : verts en UTC puis en Berlin.
2. **Ordre d'allumage** : celui du rapport, repris au bas de ce fichier. Les 5 clés sont absentes de la prod (AUS à la livraison).
3. **Aucun banc affaibli** : dans le delta, la seule résolution qui touche un banc est vertretung, où seul le commentaire change (K1-B-2). Les commits de P8 ne touchent aucun test.
4. **Rouge register-v5, rejoué par K1 sur la tête f26d8c94d6** (UTC, `BANK_TMP` propre au scratchpad, variables factices D70) :
   - hotfix-1113-register-v5.test.js seul : **19/19** ;
   - hotfix-1113-register-v5-browser.test.js seul : **6/6** (2 min 40) ;
   - hotfix-1113-register-v5-rendu-browser.test.js seul : **pas de verdict**. Il dépasse ma tranche de 10 minutes (timeout à 590 s, sans aucun rouge affiché). Les trois fichiers ensemble dépassent aussi 10 minutes.
   Les règles imposent des morceaux de 10 minutes au plus, au premier plan. Je n'ai donc **ni reproduit ni infirmé** le rouge à trois fichiers, et je n'ai pas rejoué la prod pour ce banc. Je n'ai contourné aucune limite. Le build fait par le banc ne contient aucun domaine réel (grep : 0).
   **Ce point reste ouvert** : la preuve « préexistant, identique sur 2a6dfe85c4, vert seul » repose sur le rapport de P8. Ce banc ne touche que le module ln (rendu de registre), et le delta de B ne contient aucune modification ln propre (seulement des fusions de prod). Mon GO tient ; M3 décide si ce point doit être prouvé avant la pose.
5. **D70** : fait (140 assets, 0 domaine réel).
L'int6 est déclarée prête (08003c70d5) : je passe dessus en priorité.
