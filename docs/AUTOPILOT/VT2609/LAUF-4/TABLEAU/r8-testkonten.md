# r8-testkonten, ligne d'état

Branche `coord/r8-testkonten`, partie de `a0420205c` (lignée des outils de réparation, cadre `scripts/reparatur/_rahmen.mjs`). Outil PRÉPARÉ, JAMAIS JOUÉ : aucune base touchée.

## 06.11.2026, push 1 : RENDU

- **Outil :** `scripts/reparatur/r8-testkonten.mjs`. Décision pure : `src/lib/reparatur/r8Testkonten.js`. Banc : `src/__tests__/reparatur-r8-testkonten-pglite.test.js`, 7 tests sur PGlite avec toutes les migrations, données fictives.
- **Archiver = le geste « désactiver » de l'app** (admin-accounts, `setActive`) : `profiles.aktiv = false`, et une trace `zugang_deaktiviert` au Verlauf (domaene zugaenge), passée par `verlauf_anhaengen` et relue. JAMAIS DE DELETE. Retour arrière par `--zurueck=<ts>` : seulement les comptes de la photo, seulement s'ils sont encore inactifs, avec la trace `zugang_aktiviert`.
- **Cadre :** verrou `REPARATUR_FREIGEGEBEN = false` ; `--erwartet` obligatoire ; `--akteur` obligatoire, profil réel et actif (`--testkonto-erlaubt` refusé) ; preuve de visibilité ; photo `backup:daten-reparatur:r8:<ts>` écrite et relue ; essai à blanc de chaque trace ; `--lesen-aus` ; `--pruefen` ; un énoncé par compte, avec les gardes répétées dans le WHERE.
- **Hors du lot, nommés :** les comptes communs master et chefin (drole ou droles : geste de le propriétaire) ; un compte test lié à une fiche vivante (sa cloche `ma:<fiche>` changerait de routage : décision de le propriétaire) ; les comptes déjà inactifs. Un profil hors `@josan-test.invalid` dans la lecture : refus de tout l'outil.
- **Ce qu'un compte archivé ne peut plus faire (code de l'app, joué au banc ⑦) :**
  - `rollen_von` rend `'{}'` (c14, 20261031123730 l.106) : toute policy à rôle se ferme ;
  - `glocke_empfaenger` ne le compte plus (`where p.aktiv`, 20261029180800 l.74) ;
  - l'écran rend `kein_zugang` (`src/lib/profil-laden.js:363`) ;
  - admin-accounts répond 403 (index.ts:274) ;
  - `glocke_senden` ne lui trouve plus de rôle d'expéditeur (20261031123600 l.138).
- **Limite déclarée** (corrigée au push 2, relecture m-6) : l'archivage ne bannit pas dans `auth`. Un jeton déjà émis reste valable jusqu'à son expiration. `eigene_mitarbeiter_id()` (20260717000005_rls.sql) ne lit ni `aktiv` ni `deleted_at` : elle rend `profiles.mitarbeiter_uuid` tel quel. Les comptes du lot n'ont aucune fiche VIVANTE liée (exclus sinon). Mais un `mitarbeiter_uuid` qui pointe vers une fiche SUPPRIMÉE est rendu tel quel. L'effet reste négligeable : la fiche est morte, et le jeton expire.
- **Défaut trouvé par le banc, corrigé :** la garde SQL des comptes communs valait NULL pour un `drole` NULL (compte MA), ce qui excluait le compte EN SILENCE (`coalesce`).
- **Mutants : 10/10 tués.** Garde test du WHERE ôtée, communs inclus, liés inclus, DELETE, relecture aveugle, retour sur tous les inactifs, `--erwartet` facultatif, akteur test admis, `coalesce` ôté, trace omise.
- **Codes :** banc 0 (7/7) ; voisins reparatur-r1 à r6, eventlog-direkt-garde et bancs des verrous 0 (18 fichiers, 286 tests) ; ESLint 0 ; `liens --plan --controle` 0 ; `refus-motif-leer` 0.
- **Comptage (lecture seule, nombres seulement) :** `node scripts/reparatur/r8-testkonten.mjs --zaehlen`.

## 06.11.2026, push 2 : mineurs de la relecture (R8 ACCEPTÉ, preuve coord/preuves-r8 5d1efb4d3)

- **m-1 / m-5 :** le WHERE répète aussi « non lié à une fiche vivante ». Le banc ⑥ joue trois changements du monde entre le plan et l'écriture : adresse devenue réelle, compte devenu commun, compte lié à une fiche. Chacun donne ARRÊT (rc 1), et le compte reste intact.
- **m-2 :** un profil réel dans la lecture des comptes test (`--lesen-aus`) fait refuser tout l'outil (banc ④).
- **m-3 :** le retour arrière ne réactive que les comptes encore inactifs. Un compte rouvert à la main est sauté : « 2 compte(s) à réactiver sur 3 », 2 traces (banc ⑦).
- **m-4 :** `--pruefen` voit un compte commun fermé. Il voit aussi un ÉCHANGE de comptes réels (même nombre, autre liste), grâce à une nouvelle lecture `echte` qui ne rend qu'un md5 de la liste des ids réels actifs. L'empreinte est posée dans la photo. Une photo d'avant l'empreinte (staging du 06.11) se relit par le nombre seulement, et l'outil le dit.
- **m-6 :** la limite ci-dessus est corrigée. Le commentaire de `r8Testkonten.js` dit maintenant NOT NULL, et non « nullable ».
- **Mutants : 7/7 tués.** M2, M4, M5, M11 et M12 du relecteur ; M13, empreinte ôtée ; M14, garde fiche ôtée. Banc 9/9.
