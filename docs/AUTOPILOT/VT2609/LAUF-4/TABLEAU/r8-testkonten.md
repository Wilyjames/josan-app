# r8-testkonten, ligne d'état

Branche `coord/r8-testkonten`, partie de `a0420205c` (lignée des outils de réparation, cadre `scripts/reparatur/_rahmen.mjs`). Outil PRÉPARÉ, JAMAIS JOUÉ : aucune base touchée.

## 06.11.2026, push 1 : RENDU

- **Outil :** `scripts/reparatur/r8-testkonten.mjs`. Décision pure : `src/lib/reparatur/r8Testkonten.js`. Banc : `src/__tests__/reparatur-r8-testkonten-pglite.test.js`, 7 tests sur PGlite avec toutes les migrations, données fictives.
- **Archiver = le geste « désactiver » de l'app** (admin-accounts, `setActive`) : `profiles.aktiv = false`, et une trace `zugang_deaktiviert` au Verlauf (domaene zugaenge), passée par `verlauf_anhaengen` et relue. JAMAIS DE DELETE. Retour arrière par `--zurueck=<ts>` : seulement les comptes de la photo, seulement s'ils sont encore inactifs, avec la trace `zugang_aktiviert`.
- **Cadre :** verrou `REPARATUR_FREIGEGEBEN = false` ; `--erwartet` obligatoire ; `--akteur` obligatoire, profil réel et actif (`--testkonto-erlaubt` refusé) ; preuve de visibilité ; photo `backup:daten-reparatur:r8:<ts>` écrite et relue ; essai à blanc de chaque trace ; `--lesen-aus` ; `--pruefen` ; un énoncé par compte, avec les gardes répétées dans le WHERE.
- **Hors du lot, nommés :** les comptes communs master et chefin (drole ou droles : geste de Wilfrid) ; un compte test lié à une fiche vivante (sa cloche `ma:<fiche>` changerait de routage : décision de Wilfrid) ; les comptes déjà inactifs. Un profil hors `@josan-test.invalid` dans la lecture : refus de tout l'outil.
- **Ce qu'un compte archivé ne peut plus faire (code de l'app, joué au banc ⑦) :**
  - `rollen_von` rend `'{}'` (c14, 20261031123730 l.106) : toute policy à rôle se ferme ;
  - `glocke_empfaenger` ne le compte plus (`where p.aktiv`, 20261029180800 l.74) ;
  - l'écran rend `kein_zugang` (`src/lib/profil-laden.js:363`) ;
  - admin-accounts répond 403 (index.ts:274) ;
  - `glocke_senden` ne lui trouve plus de rôle d'expéditeur (20261031123600 l.138).
- **Limite déclarée :** l'archivage ne bannit pas dans `auth`. Un jeton déjà émis reste valable jusqu'à son expiration, et `eigene_mitarbeiter_id()` ne lit pas `aktiv`. Sans conséquence ici : les comptes du lot n'ont aucune fiche liée (exclus sinon), donc cette fonction leur rend NULL.
- **Défaut trouvé par le banc, corrigé :** la garde SQL des comptes communs valait NULL pour un `drole` NULL (compte MA), ce qui excluait le compte EN SILENCE (`coalesce`).
- **Mutants : 10/10 tués.** Garde test du WHERE ôtée, communs inclus, liés inclus, DELETE, relecture aveugle, retour sur tous les inactifs, `--erwartet` facultatif, akteur test admis, `coalesce` ôté, trace omise.
- **Codes :** banc 0 (7/7) ; voisins reparatur-r1 à r6, eventlog-direkt-garde et bancs des verrous 0 (18 fichiers, 286 tests) ; ESLint 0 ; `liens --plan --controle` 0 ; `refus-motif-leer` 0.
- **Comptage (lecture seule, nombres seulement) :** `node scripts/reparatur/r8-testkonten.mjs --zaehlen`.
