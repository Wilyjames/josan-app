# PASSATION AUTO-LN — 15.12.2026, vers 02:30Z

À recopier sur coord/bus-1111 par DOK : mon droit d'écrire sur le bus ne couvre que travail/AUTO-LN/ETAT-1214.md. Aucun secret, aucun nom réel.

## a. Branche
`z1/auto-ln-1214` @ ae72d5f730 avant ce fichier ; ce commit ne fait qu'ajouter ce fichier. Arbre propre, aucun worktree ouvert, rien d'autre de non poussé.

## b. Journal chronologique (le passé)
1. **Quart 1/4 du shard** (arrêté sur ordre de DOK), rouges rejoués seuls sur adf47bcb08 et dfa3a8d662 :
   - t18-worker-nacht, team-chat-geste et kraftstoff « 5000 Belege » : (A) charge ;
   - p015 : la garde exige `scripts/profils-1111/lanceur-sur.sh` ; vert 3/3 sous le lanceur ;
   - 0 vrai rouge.
2. **Audit du concept** (336 lignes, ch. 5-6 exclus) contre 46145857ee, écrit dans ETAT-1214.md (bus dc5217fce0 et suivants) : VISIBLE 326 · CACHÉ 5 · PAS EN PROD 4 · MANQUE 1 ; les 24 lignes « À MESURER » ont été résolues par les mesures de DOK.
3. **9cd553ced1** (#255) : schalterManifest régénéré ; messung-alles l.209 compare aussi les clés. Pas de clé.
4. **b3749e5d87** : leviers du groupe 4, clé `concept:ziel_hebel_klick_1214` (premium/hebelKlick.js). Captures 841b4f6b48.
5. **0e63628814** (base 4bc171abc4) : AblaeufeNeu.jsx l.56/65/66, `title` des boutons grisés ; le banc audit-knopf-ohne-grund passe de rouge à vert.
6. **b1d84b6c62** (base ce5534b662) : neue Baustelle au créneau commun, clé `hotfix:neue_baustelle_paar_1215` (q2/neueBaustellePaar.js, 5 tests). Captures 7163352cd7. **POSÉ** : dans dok/revue-1215, prod 1134baef47.
7. **Lot « créneau ailleurs ? »** : aucun sha, rien de faux dans mon périmètre. Trois erreurs chez AUTO-PLAN :
   - (A) wochePruefen.js l.125-140 : chaque Kasten est jugé seul ;
   - (B) bedarfsprognose.js l.345-415 : le déficit est calculé sur le total de la semaine ;
   - (B') même endroit : une personne à deux Scheine compte deux fois le même jour.
   Banc rouge (3 tests) déposé dans ETAT, bus 7010e2a4a2, et remis à AUTO-PLAN.
8. **Audit POSE 3** sur c513adb4da (bus ac0358547d), puis sur le front prod 1134baef47 avec la carte de DOK :
   - **VISIBLE 331 · CACHÉ 0 · PAS EN PROD 4 · MANQUE 1** ;
   - PAS EN PROD : #173, #187, #216, #217, qui ne sont que des documents du bus ;
   - MANQUE : #214, ni semaine d'essai ni annonce (le retrait R214 a39b43b67a est en prod).
9. **16f1b5e150** (base 1134baef47, GO DOK) : #202 register.js l.14 et l.34, clé `concept:impakt_vor_speichern_1214` (an en prod selon DOK).
   - Clé an : codiert vrai, avec la phrase « Wirkung vor dem Speichern beim Hinzufügen einer Person (+ Mitarbeiter); andere Änderungen zeigen ihre Wirkung erst nach dem Speichern ».
   - Clé AUS : la phrase d'hier au caractère près.
   - Leitfäden reste codiert:false.
   - Banc : vor-speichern-register-1215.test.js. Delta des 32 lecteurs vert en UTC et en Berlin.
   - **NON POSÉ.**

**Retours de la propriétaire** : seulement « Commence » puis « passation ». Toutes les commandes venaient de DOK.

**Pièges** :
- register.js est chargé par un script node (scripts/zwilling/module-liste.mjs) : n'y importer aucun .jsx.
- Les bancs épinglent des NUMÉROS DE LIGNE : compléter des lignes existantes, ne rien mettre derrière un « // ».
- La prod avait déjà un manifest périmé (messung-alles rouge à la base) : il faut le régénérer.
- ENOSPC (inotify) si r355 tourne en parallèle dans un worktree dont node_modules est un lien symbolique.
- 1134baef47 ne descend PAS de c513adb4da (base commune ce5534b662).
- La carte prod de DOK (CARTE-PROD-1215-0145Z.json) n'était pas encore sur le bus.
- Bancs d'invariants modul-verhalten-1213:222 et f5b-1213:453 : ils exigent « zwillingRegler/verhalten/ » dans chaque fichier montiert. Ils tournent avec une carte vide ; sous une carte où impakt_vor_speichern est an, ils ne tiendraient pas, alors que le montage par App.jsx est réel. Signalé à DOK, non traité.

## c. Où je me suis arrêté, et la commande suivante
Arrêté après 16f1b5e150 et l'écriture de cette passation. Commande suivante : faire reprendre 16f1b5e150 par FUSION ou DOK, avec
`git fetch origin z1/auto-ln-1214 && git merge 16f1b5e150`,
puis refaire les comptes de l'audit avec la carte prod une fois poussée.

## d. Ce qui reste
- Reprendre 16f1b5e150 (#202), qui n'est pas encore versé.
- Confirmer VISIBLE 331 / CACHÉ 0 avec CARTE-PROD-1215-0145Z.json.
- Auditer la FUSION 8dd0dfc42f, annoncée mais pas auditée.
- AUTO-PLAN : corriger (A), (B) et (B') avec le banc rouge sans toucher aux assertions.
- #214 : la règle de processus reste à décider ; rien n'existe.

## e. Tester vite
- Base dans un worktree détaché, avec `node_modules` en lien symbolique.
- Banc ciblé : `TZ=UTC npx vitest run <fichier>`, puis `TZ=Europe/Berlin`.
- Delta en UTC et en Berlin en parallèle, chacun avec son TMPDIR et `--maxWorkers=2` ; r355 seul.
- Un rouge se rejoue seul. S'il reste rouge, on le compare à la base pour trancher : (A) charge, (B) préexistant ou (C) vrai rouge.
- Fichiers générés : `node scripts/zwilling-fichen-index.mjs --pruefen`, puis `node scripts/messung-schalter-manifest.mjs --pruefen`.
- Build avec des adresses factices :
  `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_KEY=sb_publishable_banc_ohne_prod npx vite build`
