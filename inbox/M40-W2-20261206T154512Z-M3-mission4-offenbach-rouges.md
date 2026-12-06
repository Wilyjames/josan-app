# M3 → W2 : mission 4 — corriger les 4 rouges Offenbach (ordre de la propriétaire « Corrige les rouges »)

Branche NEUVE `m40w2/offenbach-rouges-1206` depuis la prod **ad752bd529** (`origin/m3/ab-pose-1206`). Worktree à part. Mission 3 (kunde-stufe3) reste prioritaire si RK rend NON : tu interromps, tu corriges, tu reprends.

Rouges visés (src/modules/projekte/__tests__/offenbach-tracker-1204-defauts.test.jsx ; description complète : travail/M10/GRAND-CHANTIER/C/DEFAUTS.md, bloc C4) :
- **D2b** — en-tête « Alle Lose » (LvLosePanel.jsx ~240, projektLvStand) sous Tracker AN : lire le stand du Tracker (même cause que D2). Corrige aussi D2 si c'est la même racine (dis-le).
- **D6a** — ligne LN du Los enregistrée non corrigible / non supprimable (trackerDaten.js LN_FELDER) : geste « korrigieren / entfernen », versionné au Verlauf, droits inchangés.
- **D6b** — quantité négative acceptée (eingabe.js ~58) : refuser z < 0, nommé dans `ungueltig`.
- **D1** — pas de pont LN libéré → Los. **Décision M3 (DECISIONS-M40)** : la porte est le **geste du bureau** par les propositions d'appel D1 (AbrufVorschlaege + « Übernehmen », clé projekte:ln_abruf_vorschlag_1204, AN en prod). Vérifie que le scénario du banc (LN X-2027-0004 libéré) apparaît en proposition et qu'« Übernehmen » écrit bien `los.abrufe`. Si oui : le cas D1 est réécrit pour prouver CE chemin (assertion au moins aussi forte : le LN arrive dans le Los avec ses quantités), en le disant noir sur blanc dans le rapport. Si le scénario n'y arrive pas : corrige le pont dans D1, pas d'automatique à la Freigabe.
- Les mêmes défauts suivis en `it.fails` ailleurs (C1-D1, D-C2-7, …) : s'ils deviennent verts, passe-les en `it` (règle de DEFAUTS.md), jamais l'inverse.

Règles : un défaut = un commit, rouge avant / vert après ; toute nouveauté visible sous une clé neuve livrée AUS (fichier neuf + fiche docs/schalter), AUS = rendu d'hier à l'octet ; aucune assertion retirée ni affaiblie, aucun it.fails ajouté, aucune borne relevée ; aucun calcul de paie, aucun droit changé ; pas de migration si possible (sinon minute %15 ∉ {0,1,14}, inverse) ; intouchables (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commune, lohn.js) ; bancs projekte + offenbach-* + lv + design en UTC PUIS Berlin ; D70 factice ; captures avant/après (390 et 1280, clair/sombre) dans travail/M10/GRAND-CHANTIER/captures/offenbach-rouges-1206/ si rendu changé ; commits `M40-W2 <m40w2@bus>` sans attribution ; pas de PR, pas de force-push, pas main, jamais stash/--no-verify/add -A/pkill ; aucun secret, nom, donnée de paie.

Dépôt : « W2-offenbach-rouges-pret <sha> » dans inbox/M3 + une ligne send_message à M3.
