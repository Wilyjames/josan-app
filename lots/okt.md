# Passation DÉTAILLÉE — lot `okt-umschluesseln` (06.11.2026, ~18 h 30 heure de Berlin)

> Ce fichier est un **prompt complet**. Une nouvelle session sans contexte reprend le lot avec ce texte. Elle ne pose aucune question.
> - Heures : les `ts` des photos et des clés sont en **UTC** (format de clé `2026-11-06T14-28-59-023Z`). Les heures de commit sont en heure de Berlin (UTC+1).
> - Aucun secret, aucun e-mail, aucun nom réel, aucun identifiant de modèle. Un profil se désigne par son uuid.
> - Le bloc **PROMPT DE REPRISE** est au § 12.

> **MISE À JOUR (06.11 ~19 h 55) — tour 4 R6, ist-maid et R7 RENDUS ; plan de clôture au § 13**
> - Tour 4 R6 : `0aab5393e` (patch-id `a0420205c..0aab5393e` = `1d73e8b841f9`), mutants 21/21, en relecture (PREUVE-R6-T4).
> - ist-maid : `coord/ist-maid` `674b44a8f` (patch-id `0da52d588..674b44a8f` = `fe03f4e9b8d0`), App.jsx :490/:2050 sous jeton, mutants 15/15 + 1/1.
> - R7 : `coord/ist-maid-r7` `2014e9bf2` (patch-id `a0420205c..2014e9bf2` = `e7850f2de56a`), VERROUILLÉ, banc 10/10, mutants 10/10.
> - Relecture groupée ist-maid + R7 en cours (coord/preuves-ist-maid). Mineurs R6 T3 : tous couverts par le tour 4 (n-1…n-4c), aucun reste.
> - ETAT `7849dc0cb`.

> **MISE À JOUR (06.11 ~19 h 35) — R6 FAIT, tour 4 en cours, mandat ist-maid ouvert**
> - Coordination : **session_016ocQJaH35WqXWHrxctauHm** (remplace l'ancienne). Clause 548 levée par Wilfrid.
> - **R6 tour 3 ACCEPTÉ** (preuve `eff331081`, PREUVE-R6-T3.md : 0 bloquant, 0 majeur, 4 mineurs).
> - **R6 JOUÉ par la coordination depuis `a0420205c`** : staging 21 traces, `--pruefen` 0 écart (`backup:daten-reparatur:r6:2026-11-06T18-20-16-996Z`) ; prod 14 traces, `--pruefen` 0 écart (`backup:daten-reparatur:r6:2026-11-06T18-22-32-915Z`), nouvel essai à blanc = 0. Verrou remis à false.
> - **Tour 4 (mineurs n-1…n-4c)** : `26f38dc19` au-dessus de `a0420205c`, poussé. Reste : rouges sur `a0420205c`, mutants (script `scratchpad/mut8.py`, 21), patch-id, ligne d'état, RENDU.
> - **Mandat ist-maid** : `coord/ist-maid` (depuis `0da52d588`) `7b46865ea` = correctif de l'écrivain de state:ist (maId de la cellule) + règle R7 pure + requête `docs/IST-MAID/r7-comptage-ist-maid-sur.sql`. Prod (coordination) : gesamt 106, sicher 106. Reste : mutants ist-maid ; outil R7 sur la branche NEUVE `coord/ist-maid-r7` depuis `a0420205c` (copie identique de `src/lib/reparatur/r7IstMaId.js` + `istMaId.js`, banc d'identité) ; jeton App.jsx:2050 à demander (repli `setIst`, `istKarteMitMaId`).

> **MISE À JOUR FINALE (06.11 ~18 h 40, bascule ordonnée par Wilfrid)**
> - Tête `coord/okt-umschluesseln` = **`a0420205c`**. Patch-id `a1f8d7964..a0420205c` = **`f09965ccdcb3`**. ETAT `0b71b7ed0`.
> - **Mutants du tour 3 : 24/24 MORTS** : MAJ1a–f, A5, A7, A9, B3, m-5 ×3, m-6, m-1, m-2, m-8, secours ×4, m-4, Mb4b, Mb4c. **Il n'en reste aucun.**
> - Rouges sur `a1f8d7964` : garde 2, okt-pruefen 5, R6 6, woche-leeren 2. 23 bancs liés verts. Lint propre. liens et refus-motif verts (codes nus, rc 0).
> - **RENDU du tour 3 ENVOYÉ** à la coordination (06.11 ~18 h 35). Verrous : les 3 false. Aucun `--anwenden`.
> - **File restante** : attendre le verdict de la relecture de `a1f8d7964..a0420205c`. Si rejeté : corriger au-dessus (même méthode). Si accepté : rien, la coordination joue R6 staging (21) puis prod (14).
> - Les § 7 et § 11 ci-dessous datent d'avant la fin des mutants : **ce bloc les remplace.**

---

## 0. Qui tu es, et les règles dures

Tu es la fenêtre du lot **okt-umschluesseln** du dépôt `wilyjames/josan-app`. Ta coordination est la session `session_01UVC4SriU6tuHvoUfahvcHa`. Tu lui écris par l'outil MCP `send_message` (claude-code-remote), et tu lis ses messages avec `ReadNotifications`.
- Tu réponds en français, court, sans accusé de réception.
- **RENDU** = sha + patch-id (`git diff <base> <tête> | git patch-id --stable`), rouges, mutants.
- **BLOQUÉ** = ce qui manque.

Règles dures, valables tant que la coordination ne les lève pas par écrit :
- Ni deploy, ni SQL à la main, ni droit changé. N'ouvre aucune app.
- **Les écritures en prod et en staging sont faites UNIQUEMENT par la coordination.** Toi, tu fais des lectures et des essais à blanc. Les essais à blanc et les lectures seules sont autorisés en staging et en prod : Wilfrid a autorisé les lectures prod.
  - Les lectures prod et staging de cette session passent par `porteOeffnen({ weltKurz, lesenAus: null, sqlTuer: null })` (scripts/reparatur/_rahmen.mjs:54), avec la configuration locale de la session ; rien n'est dans le dépôt.
  - Exemples : `node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod` (plan seul), ou un petit script qui appelle `porte.abfrage(nom, select…)`.
- Ne touche ni `src/legacy/App.jsx`, ni `src/styles*`, ni `src/lib/baustelleCascade.js`, ni `storage.js`, `supabase.js`, `planung.js`, `chat/repository.js`.
- Aucune donnée personnelle dans le dépôt ni dans les messages.
- Pas de PR, pas de stash, pas de force-push.
- Tu pousses SEULEMENT sur `coord/okt-umschluesseln`, plus ta ligne d'état **en tête** de `SYNC/ETAT-okt-umschluesseln.md` sur `coord/sync-fenetres`.
  - Worktree conseillé : `git worktree add <scratchpad>/sync origin/coord/sync-fenetres`.
  - Puis `git pull -q origin coord/sync-fenetres`, l'édition, le commit, et `git push origin HEAD:coord/sync-fenetres`.
- **Un fichier vitest à la fois.** Les mutants se jouent un par un. Le fichier est restauré après chaque mutant et n'est jamais commité.
- Méthode de chaque livraison :
  1. rouge sur le parent : un worktree détaché au parent, `node_modules` en lien symbolique, avec les nouveaux tests copiés dedans ;
  2. vert ;
  3. mutants tués ;
  4. `npx eslint <fichiers touchés>` ;
  5. les deux contrôles : `node scripts/v10/lauf4/liens.mjs --plan --controle` (doit dire « Rien à relancer ») et `node scripts/v10/lauf4/refus-motif-leer.mjs` (doit dire « 0 violation ») ;
  6. commit, push, ligne d'état, RENDU.
- Fin des messages de commit (obligatoire) :
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01UVC4Suq5JXKNDi1vPkzwr2
  ```

## 1. Identité

- Branche : **`coord/okt-umschluesseln`**, créée depuis `refonte/k3-coque` (merge-base `cfb9bb5b4`).
- **Tête : `a0420205c`** (tour 3 de la relecture R6, au-dessus de `a1f8d7964`). Poussé.
- Patch-id :
  - `a1f8d7964..a0420205c` : à calculer au RENDU (`git diff a1f8d7964 a0420205c | git patch-id --stable`) ;
  - `9d71d4b25..a1f8d7964` : `be0765d51893` (accepté) ;
  - `c680c7fa8..9d71d4b25` : `b0248d0661b1` (relecture T2 : REJETÉE, 1 majeur) ;
  - `cfb9bb5b4..9d71d4b25` : `d61d389aafd5`.
- État : `coord/sync-fenetres`, dernière ligne `2c7b60503`. La ligne du tour 3 n'est pas encore posée.
- Preuves de la coordination, branche `coord/preuves-r6` :
  - `f77f898da` (PREUVE-R6.md, tour 1) ;
  - `e43724d3e` (PREUVE-R6-T2.md, tour 2).
  - Lire avec `git fetch origin coord/preuves-r6 && git show FETCH_HEAD:PREUVE-R6-T2.md`.

## 2. Historique complet

Chaque entrée donne la tête, le verdict, le constat et le correctif. Les heures sont celles des commits, en heure de Berlin, le 06.11.

### 2a. woche-ersetzen (octobre, Wortlaut 527)

`scripts/dispo/woche-ersetzen.mjs` remplace une semaine `plan:week:<tag>` par l'onglet du classeur de la Dispo. Les clés positionnelles suivent la personne, pas le rang : fils de chat `b_/d_/s_`, `auto:ln:`, conf2, `state:ist`, matériel, Tankbelege. La logique pure est dans `src/lib/dispo/wocheUmschluesseln.js` et `src/lib/dispo/wocheErsetzenPlan.js`.

| commit | heure | contenu |
|---|---|---|
| `00d78853b` | 08:20 | recalage pur des clés positionnelles ; banc + 12 mutants |
| `ec45246a2` | 08:22 | `--tage` et recalage ; photo + CAS par clé |
| `91ef284fb` / `f69f97737` | 08:23-08:28 | relecture adverse : clés d'Einsatz, sid du même jour, retour limité à la semaine ; 18 mutants |
| `bb6fa1817` | 08:32 | décisions de nommage (OHNE_FICHE, OFFEN_BLEIBEN, MATERIAL_ENTSCHIEDEN) |
| `7dad6c5cf` | 08:36 | `--lesen-aus` (essai à blanc sur fichier) et `--schluessel-liste` |
| `87e5a8bd5`, `b61be8f6b`, `241b091c1` | 08:45-10:00 | étapes 4, 5a et 5b (replis par la personne, fils de chat, revue d'octobre) |
| `a3a5589c3` | 10:17 | étape 6 : `--anwenden` verrouillé dans le code ; preuve de visibilité ; `--pruefen=<ts>` |
| `0b847ad27` | 12:19 | **signal « lance octobre »** : `ANWENDEN_FREIGEGEBEN = true` |
| `7e13b4aa0`, `13a5f89a9` | 12:35-12:44 | échec partiel au staging : fuelreq avant tankbelegzuordnung ; essai à blanc serveur de toutes les écritures KV avant la photo ; Tankbeleg sans Freigabe |
| `a1f8d7964` | ~18:00 | **signal** : `ANWENDEN_FREIGEGEBEN = false` + banc verrous-im-depot, **ACCEPTÉ** |

### 2b. woche-leeren (septembre vidé, ordre de Wilfrid)

`scripts/dispo/woche-leeren.mjs` vide le plan seulement : le KV `plan:week`, et les tables par `plan_woche_schreiben`. `--tage` est respecté. Chaque Kasten reste, vidé sur place, avec les mêmes ids.

| commit | heure | contenu |
|---|---|---|
| `3cd7b2f7e` | 13:50 | outil |
| `e2921adc1` | 13:56 | plan prod 28.09 : faux écart sur le titre de repli |
| `725d0b9e8`, `c6832cc97`, `1a1b25926` | 14:01-14:53 | jours hors `--tage` identiques à l'octet ; Kasten vidé sur place ; essai à blanc KV + `plan_woche_schreiben` comparé à `to_jsonb` ; `--probe` |
| `a37806df0` | 15:05 | option B (le Kasten fantôme passe son titre dans `a`) |
| `18b38bdc6` / `dc7a03309` | 15:11 / 15:15 | `LEEREN_FREIGEGEBEN` true (signal), puis remis à false |

### 2c. Réparations des données R1–R6

Cadre commun : `scripts/reparatur/_rahmen.mjs` (`6ebf51601`, 10:37). Il fournit :
- les requêtes nommées en lecture seule ;
- `--abfragen` ;
- l'essai à blanc ;
- le verrou `REPARATUR_FREIGEGEBEN` ;
- la preuve de visibilité ;
- la photo `backup:daten-reparatur:<rN>:<ts>` ;
- `--pruefen=<ts>`.

`--akteur=<uuid>` est obligatoire (`e688a77ba`, 11:03) : un profil actif, jamais `@josan-test.invalid` sauf avec `--testkonto-erlaubt`.

| R | quoi | commits | verdict / état |
|---|---|---|---|
| **R1** | avis `unterkunft_freigegeben` restés dans `state:notifv2`, réinjectés par `glocke_senden` | `6ebf51601`, `4202e617b` (règle des destinataires en SQL pur, car le rôle read-only n'exécute pas `glocke_empfaenger`) | **SANS OBJET** (coordination 10:40Z) : en prod les 14 avis sont déjà en table ; le constat « 12 perdues » venait de la RLS d'un compte de test. Staging : 0. **Non joué, ne pas jouer.** Note ouverte : 2 avis visent une fiche sans compte, sans action. |
| **R2** | `app:stammdaten` face à `mitarbeiter` | `279577add`, `c6f1d606f`, `e688a77ba` (empreintes md5), `99d4896f6` (`--modus=blob-aus-zeile` : les fiches SANS nom au blob reprennent `name` et `email` de leur ligne), `941250173` (fausse alerte du `--pruefen` : miroir `kv_spiegel.stammdaten`) | **JOUÉ en prod** |
| **R3** | fiches de `state:dokumente` écrasées par une fusion, reconstruites depuis event_log, reposées par `dokument_setzen` | `10df8f19e`, `a3c2bd34f` (la ligne « Relecture » porte `--akteur` ; `--pruefen` sur kv_zeilen) | **JOUÉ en prod** |
| **R4** | audits de suppression restés ouverts → `--aufgeben` (marqués « abandonné », rien n'est supprimé, retour `--zurueck`) | `6ebf51601`, `7b68862f5` (décision : NE PAS finir la suppression), `80f27f198` (MAJEUR : la trace passe par `verlaufAnhaengen`, jamais par le texte de `state:eventlog`) | **JOUÉ en prod** |
| **R5** | comptes Dispo sans nom ; fichier des noms HORS dépôt | `1e8498329`, `63f4df57f` | **JOUÉ en prod** |
| **R6** | traces écrites dans le TEXTE de `state:eventlog` (invisibles : `read_from.verlauf = tables`), recopiées dans `event_log` par `verlauf_anhaengen`, idempotentes par l'id | `c680c7fa8` (tour 1), `bb4286b75`, `e50327803`, `964aa767d`, `9d71d4b25` (tour 2), `a0420205c` (tour 3) | **JOUÉ** par la coordination (staging 21, prod 14, `--pruefen` 0 écart). Tour 4 (mineurs) `26f38dc19`. |

### 2d. Relectures R6 (coordination)

**Tour 1** — preuve `f77f898da`, sur `c680c7fa8`. Majeurs :
- M-1 : trace non bornée, puis échec silencieux ;
- M-2 : garde.

Mineurs m-1 à m-9. Corrigé par A–F :
- `bb4286b75` : 8 outils historiques fermés ;
- `e50327803` + `964aa767d` :
  - **A** : woche-ersetzen : akteur nommé ; trace construite et éprouvée à blanc avant la photo ; ref borné `{tags, familien, hash12}` ; secours, relecture, rapport, puis rc 1 ;
  - **B** : woche-leeren : `woche_geleert_tabellen_nicht` si les tables échouent ;
  - **C** : plus de « premier master » ;
  - **D** : mineurs R6 ;
  - **E** : garde par liste exacte ;
  - **F** : refus « Aucune connexion, rien n'est écrit », garde lancée avec un env vidé et netz-sperre.
- `9d71d4b25` :
  - `production-factory-reset` FERMÉ ;
  - `staging-sol` STAGING SEULEMENT.

**Tour 2** — preuve `e43724d3e`, sur `c680c7fa8..9d71d4b25`, **REJETÉ, 1 majeur.**
- M-1 et M-2 levés. Tiennent : l'essai à blanc sans effet, l'idempotence de R6, staging-sol, factory-reset fermé.
- **MAJ-1** : `woche-ersetzen.mjs:560` et `:569-573` (ancien code). Un CAS qui échoue après la photo sortait en rc 1 AVANT les traces : fiches créées, plan remplacé, 0 trace.
- Mineurs :
  - m-1 : `zu_gross` sur la charge exacte ;
  - m-2 : `details: null` ;
  - m-3 : garde (clé fendue, import de constante), Mb4b doit mourir ;
  - m-4 : staging-sol if-main ;
  - m-5 : secours sans nom, nom reconnu par PROD_SICHERUNG et .gitignore, refus sans `JOSAN_SICHERUNG_DIR`, R6 `--aus-secours` ;
  - m-6 : secours pour woche-leeren ;
  - m-7 : A5, A7, A9 et B3 doivent mourir ; « rien n'est écrit » mesuré avant le rollback ;
  - m-8 : `nurLesend` et `public."verlauf_anhaengen"(`.
- Mutants tués 21/26. Survivants : A5, A7, A9, B3, Mb4b.

**Tour 3** — `a0420205c`, poussé. **RENDU PAS ENCORE ENVOYÉ.** Ce qui est fait :
- **MAJ-1** :
  - le bloc d'écriture après la photo (`woche-ersetzen.mjs:558`, `const geschrieben = …`) collecte `abbruch` au lieu de sortir ;
  - puis les traces de ce qui EST écrit (`spurenEcht` via `verlaufSpuren({ …, woche: geschrieben.woche, geplant: recalGeschrieben })`, fiches comprises) ;
  - sinon le fichier de secours, puis la relecture, puis le rapport (champs `abbruch`, `geschrieben`, `spuren`), puis rc 1 avec « ÉCHEC : l'écriture s'est arrêtée après la photo … Jouer le retour ».
- **m-1** : `r6-verlauf-nachtragen.mjs:51`, `octet_length(jsonb_build_array('{"demo":false}'::jsonb || x)::text) > 524288`. Banc au bord de 524 285 octets.
- **m-2** : `coalesce(... -> 'details', 'null'::jsonb)` des deux côtés, dans `anders`.
  - **Nouveau compte prod (essai à blanc, 06.11 ~18 h)** : « déjà présente, contenu différent » = **11 689 entrées / 9 274 ids**, au lieu de 14 650 / 12 047, toutes historiques (archives et tranches).
  - Staging : 3 592 / 3 194.
  - Plan R6 inchangé : **prod 14**, **staging 21**.
- **m-3** : `src/__tests__/eventlog-direkt-garde.test.js`, avec `normiert()`, `nenntJournal()` (texte normalisé, plus `state:event`), `journalKonstanten()` et `importe()`. Un importeur d'une constante qui nomme le journal (scripts/ ou src/) doit être classé. Tests unitaires de la règle.
- **m-4** : `staging-sol.mjs`, `stagingPruefen()` exporté. Vérification et `main()` en if-main seulement. La forme espacée nomme sa valeur. Banc « importé : ne lit rien, ne lance rien, ne sort pas ».
- **m-5** : nouveau `scripts/lib/verlaufSecours.mjs` :
  - `secoursEintrag()` retire le nom et ajoute `namenAus: {quelle:"app:stammdaten", fiche, felder}` ;
  - `sicherungsOrdnerFehlt()` refuse sans `JOSAN_SICHERUNG_DIR` ou si le dossier est dans le dépôt ;
  - `secoursSchreiben()` n'imprime que les ids et la commande R6 ;
  - `PROD_SICHERUNG` reconnaît `SECOURS` (`scripts/lib/sicherungAblage.mjs`) ;
  - `.gitignore` couvre `VERLAUF-SECOURS-*.json` ;
  - refus rc 2 sans dossier, dans woche-ersetzen (`:304`) et woche-leeren (`:181`) ;
  - **R6 `--aus-secours=<fichier>`** (`r6AusSecours`, `r6-verlauf-nachtragen.mjs:156`) :
    - plan à blanc par défaut ; nom relu dans `app:stammdaten`, jamais imprimé ;
    - idempotent (`event_idempotenz`) ; même monde exigé ; même akteur que le fichier exigé ;
    - essai de la porte, photo, recopie ; `--pruefen` ne cherche pas la source pour `quelle: "secours"`.
- **m-6** : woche-leeren écrit le même secours (`woche-leeren.mjs:323`).
- **m-7** : `okt-pruefen-pglite.test.js` mesure « rien n'est écrit » AVANT le rollback (`staat()` : clés, versions, md5, nombre d'event_log). Bancs A5 (hash trié et recalculable), A7 (secours dans `JOSAN_SICHERUNG_DIR`, hors cwd et dépôt), A9 (aucune photo si l'essai refuse). B3 dans `woche-leeren-pglite.test.js`.
- **m-8** : `_rahmen.mjs:44`, le motif admet `"?` avant `(`.

## 3. Tout ce qui a été JOUÉ, par la coordination

| monde | outil | photo / ts (UTC) | --erwartet | --pruefen |
|---|---|---|---|---|
| prod | woche-ersetzen 28.09 | `backup:woche-ersetzen:2026-11-06T12-23-10-173Z` | — | 0 écart |
| prod | woche-ersetzen 05.10 | `backup:woche-ersetzen:2026-11-06T12-25-10-927Z` | — | 0 écart |
| prod | woche-ersetzen 12.10 | `backup:woche-ersetzen:2026-11-06T12-26-49-442Z` | — | 0 écart |
| prod | woche-ersetzen 19.10 | `backup:woche-ersetzen:2026-11-06T12-28-48-405Z` | — | 0 écart |
| prod | woche-ersetzen 26.10 `--tage=0..5` | `backup:woche-ersetzen:2026-11-06T12-30-50-925Z` | — | 0 écart |
| staging | les 5 semaines d'octobre | (même niveau) | — | 0 écart |
| staging | woche-leeren 28.09 `--tage=0,1,2` | `backup:woche-ersetzen:2026-11-06T14-12-27-777Z` | — | 0 ligne supprimée, 23 fantômes |
| prod | woche-leeren 07.09 | `backup:woche-ersetzen:2026-11-06T14-13-48-754Z` | — | 0 ligne supprimée, 1 fantôme |
| prod | woche-leeren 28.09 `--tage=0,1,2` | `backup:woche-ersetzen:2026-11-06T14-14-52-875Z` | — | 0 ligne supprimée, 6 fantômes |
| prod | R3 | `backup:daten-reparatur:r3:2026-11-06T14-28-59-023Z` | (n de la fenêtre) | 0 écart |
| prod | R2 blob-aus-zeile (2 fiches) | `backup:daten-reparatur:r2:2026-11-06T15-12-16-433Z` | 2 | vert après la correction du miroir |
| prod | R5 (7 noms, trace `dispo_namen_gesetzt`) | `backup:daten-reparatur:r5:2026-11-06T15-39-35-717Z` | 7 | vert |
| prod | R4 `--aufgeben` (6 audits) | `backup:daten-reparatur:r4:2026-11-06T15-41-14-279Z` | 6 | vert |

- Les photos de woche-leeren ont aussi le préfixe `backup:woche-ersetzen:`. Le retour passe par `woche-ersetzen --wiederherstellen=<ts>`.
- Une tentative staging à `2026-11-06T11-22-01-299Z` a fait l'échec partiel corrigé par `7e13b4aa0`.
- **R6 n'est joué nulle part.** Après acceptation, la coordination joue staging (21) puis prod (14).
- Traces manquantes en prod, toutes du 06.11 : woche_geleert 2, plan_woche_ersetzt 6, plan_positionen_umgeschluesselt 4, mitarbeiter_angelegt 2.

## 4. Décisions de la coordination (06.11, dans l'ordre)

| heure ≈ (Berlin) | décision |
|---|---|
| ~08:30 | noms tranchés, fiches à créer (`bb6fa1817`) |
| ~11:00 | `--akteur` obligatoire, jamais un compte de test (Wilfrid : « n'importe quel profil, il y a les profils test » → admis seulement avec `--testkonto-erlaubt`) |
| 11:40Z (UTC) | R1 sans objet en prod |
| ~12:19 | « lance octobre » : ANWENDEN true |
| ~13:50 | septembre vidé (ordre de Wilfrid) → woche-leeren |
| 15:05 | option B du Kasten fantôme |
| 15:11 / 15:15 | LEEREN déverrouillé, puis reverrouillé |
| ~15:37 | R3 : deux défauts vus à l'écriture prod |
| ~15:45 | R2 : `--modus=blob-aus-zeile` |
| ~15:57 | R4 : ne pas finir la suppression, `--aufgeben` |
| ~16:10 | R5 dispo-namen |
| ~16:20 | R4 MAJEUR : trace par la porte de l'app |
| ~16:56 | R6 « traces perdues » |
| ~17:00 | les 8 outils historiques fermés |
| ~17:40 | `production-factory-reset` FERMÉ ; `staging-sol` STAGING SEULEMENT |
| ~17:57 | ANWENDEN remis à false + banc des verrous (accepté) |
| ~18:00 | R1 : la décision tient, ne pas jouer |
| ~18:09 | relecture T2 rejetée (MAJ-1, m-1..m-8) → tour 3 |
| ~18:22 | URGENT : passation détaillée et commit de tout |

(Les heures marquées ≈ viennent des commits : la décision précède le commit de quelques minutes.)

## 5. Fichiers et fonctions clés (à `a0420205c`)

`scripts/reparatur/_rahmen.mjs` :

| ligne | élément | rôle |
|---|---|---|
| :23 | `REPARATUR_FREIGEGEBEN = false` | verrou R1–R6 |
| :24 | `PHOTO_PREFIX = "backup:daten-reparatur:"` | préfixe des photos |
| :35 | `nurLesend(q)` | une requête est une lecture seule si elle commence par select/with, n'a aucun mot DML ou DDL et n'appelle aucune porte d'écriture. Liste : setzen, senden, schreiben, anlegen, anhaengen, ablegen, rueckfuellen, angleichen, entfernen, loeschen, zurueckziehen, nachziehen, upsert, set_config ; identifiant entre guillemets compris. |
| :54 | `porteOeffnen({ weltKurz, lesenAus, sqlTuer })` | `abfrage(nom, q)` (refusée si `!nurLesend`), `schreiben`, `roh`, `welt` |
| :89 | `sichtBeweisen` | le rôle voit-il toute `app_state` |
| :97 | `vorDemSchreiben` | photo écrite puis relue, sinon refus |
| :119 | `laufen(fn, argv, opts)` | rend le rc |
| :139 | `akteurArg` | uuid exigé |
| :148 | `akteurPruefen(porte, id, { testErlaubt })` | existe, actif, pas `@josan-test.invalid` |
| :162 | `relecture()` | la ligne à rejouer |
| :183 | `verlaufProbeSql` | un bloc `do $verlauf_probe$ … raise exception 'VERLAUF_PROBE_OK_ANNULE'` |
| :193 | `verlaufProbe(porte, akteurId, eintraege)` | une entrée par bloc : `{ok}` ou `{ok:false, aktion, fehler}` |
| :210 | `verlaufPorte(sqlFn, welt)` | la porte minimale pour les outils hors cadre |
| :211 | `verlaufAnhaengen(porte, akteurId, eintrag, { schonGetan })` | claims de l'akteur, puis `select public.verlauf_anhaengen([{demo:false,…e}])`, puis `neu + bereits ≥ 1` exigé, puis relecture de la ligne `event_log` par `idempotenz_key = 'verlauf:'+id` ; sinon `refus(…, 1)` |

`scripts/lib/historisch.mjs` :
- :15 `historischText(name)`, le texte du refus ;
- :17 `historischGesperrt(name)` : imprime le refus, puis `process.exit(2)`.

`scripts/lib/verlaufSecours.mjs` (nouveau) : `secoursName`, `secoursEintrag`, `sicherungsOrdnerFehlt`, `secoursSchreiben`, `istSecours`.

`scripts/lib/sicherungAblage.mjs` : `PROD_SICHERUNG` (+SECOURS), `sicherungZiel`, `imDepot`, `ORDNER_ENV = "JOSAN_SICHERUNG_DIR"`.

`scripts/dispo/woche-ersetzen.mjs` :

| ligne | élément |
|---|---|
| :112 | `ANWENDEN_FREIGEGEBEN = false` |
| :183 | `appStateCas` (update … where key and version ; sinon COLLISION) |
| :234 | `wiederherstellen` |
| :282 | `main` |
| :304 | refus sans dossier |
| :522 | `probeLaufen` (essai serveur des écritures KV) |
| :558 | MAJ-1, le bloc d'écriture |
| :625 | `verlaufSpuren` |
| :645 | `akteurGenannt` |

`scripts/dispo/woche-leeren.mjs` :
- :56 `LEEREN_FREIGEGEBEN = false` ;
- :181 refus sans dossier ;
- :271 essai des deux traces ;
- :323 secours.

`scripts/dispo/plan-tabellen.mjs:40` : `planTabellenSchreiben(sql, welt, tag, woche, akteurId)`, `akteur_fehlt` sans akteur.

`scripts/reparatur/r6-verlauf-nachtragen.mjs` :
- :44 `R6_ABFRAGEN` (fehlend, nichtObjekt, anders, quellen, stammdaten) ;
- :156 `r6AusSecours` ;
- :209 `r6Pruefen`.

`src/lib/reparatur/r6Verlauf.js` : `r6Plan` (fonction pure), `r6Zaehlen`, `kurzId`.

## 6. Bancs

Tous se lancent par `npx vitest run <fichier>`, un à la fois. PGlite avec toutes les migrations, données inventées. État à `a0420205c` : **tous verts** (23 fichiers ; mesuré le 06.11 ~18 h 15).

| banc | prouve | état |
|---|---|---|
| `src/__tests__/okt-pruefen-pglite.test.js` | woche-ersetzen : verrou, visibilité, A (akteur, essai de la trace, ref borné, hash trié), secours hors dépôt et sans nom, **MAJ-1** (W5 state:ist, CAS de la semaine, collision + trace refusée), refus sans `JOSAN_SICHERUNG_DIR`, `--pruefen` | 21/21 |
| `src/__tests__/woche-leeren-pglite.test.js` | vidage sur place, retour, essai à blanc, B (`tabellen_nicht`), B3, C, secours m-6, refus sans dossier | 30/30 |
| `src/__tests__/reparatur-r6-verlauf-pglite.test.js` | plan, verrou, idempotence, 512 Kio et bord 524 285, non-objets, contenu différent, details null, `nurLesend`, `--aus-secours` (plan, anwenden + rejeu + `--pruefen`, refus) | 17/17 |
| `src/__tests__/eventlog-direkt-garde.test.js` | garde E/m-3 ; les 11 fermés lancés avec un env vidé (`env: {PATH, HOME: tmp}`, `cwd: tmp`, `--import src/__tests__/fixtures/netz-sperre.mjs`) ; NUR_STAGING (staging-sol : refus de --welt≠staging, import inerte) | 16/16 |
| `src/__tests__/verrous-im-depot.test.js` | tout `*_FREIGEGEBEN` de `scripts/` est `const` au littéral false, liste exacte, false à l'exécution | 4/4 |
| `src/__tests__/r34-werkzeug-kv-gleich-tabellen-pglite.test.js` | KV = tables ; `akteur_fehlt` | 2/2 |
| `src/__tests__/okt-staging-reihenfolge-pglite.test.js` | ordre des écritures au staging | 8/8 |
| `src/__tests__/okt-tabellen-pglite.test.js` | tables suivies | 6/6 |
| `src/__tests__/qcm-f8-prod-sicherungen-ausserhalb.test.js` | sauvegardes hors dépôt | 19/19 |
| `src/__tests__/reparatur-r1…r5-*.test.js`, `w2/*`, `w4/rls-lesen-pglite.test.js` | réparations R1–R5 et RLS | verts |
| `src/lib/dispo/__tests__/okt-entscheidungen`, `okt-essai-a-blanc`, `wortlaut-527-woche-ersetzen` | logique pure | verts |
| `src/__tests__/production-factory-reset.test.js`, `src/__tests__/rechte/c16-werksreset-bestaetigung.test.js` | factory-reset fermé, mais ses fonctions restent testées | 4/4, 6/6 |

**Rouges du tour 3** sur le parent `a1f8d7964` (nouveaux tests, plus `verlaufSecours.mjs` copié) : garde 2, okt-pruefen 5, R6 6, woche-leeren 2. A9 et B3 ne rougissent pas sur le parent : le code y était déjà juste, et ces bancs tuent des mutants.

Fichiers de secours et rapports des bancs : dans le `mkdtemp` du banc (`JOSAN_SICHERUNG_DIR`), jamais dans le dépôt.

## 7. Mutants

- Tour 2 : 18/18, puis 5/5 (staging-sol / factory-reset), puis 5/5 (verrous).
- **Tour 3 : script `scratchpad/mut7.py`, 24 mutants, EN COURS au moment de la passation.** Résultats connus :
  - MAJ1a (recal : sortie avant les traces) : **mort** ;
  - MAJ1b (semaine : sortie avant les traces) : **mort** ;
  - les autres : voir `/tmp/claude-0/mut7.log` s'il existe encore. Sinon, **rejouer** la liste ci-dessous.

Les 24 mutants du tour 3. Pour chacun : une substitution unique, le banc concerné, puis la restauration du fichier.
- **woche-ersetzen** :
  - MAJ1a à MAJ1f : recal ou semaine qui sortent avant les traces ; traces prévues même si l'écriture est partielle ; abbruch en rc 0 ; fiches perdues ; semaine toujours tracée ;
  - A5 : hash sur `geplant` non trié ;
  - A7 : secours écrit dans le cwd, garde `imDepot` retirée ;
  - A9 : bloc `verlaufProbe` déplacé après la photo ;
  - m-5 : refus sans dossier retiré ; noms gardés au secours.
- **woche-leeren** : B3 (`[spurOk]` seul) ; m-6 (secours retiré) ; m-5 (refus sans dossier retiré).
- **R6** : m-1 (`jsonb_build_array(x)`) ; m-2 (sans coalesce) ; m-8 (sans `"?`) ; secours : autre akteur accepté ; secours : déjà en base recopiée ; secours : nom non relu ; secours : monde non vérifié.
- **staging-sol** : m-4 (sans if-main).
- **Fichiers ajoutés** (garde) :
  - Mb4b : `scripts/dispo/mb4b-mutant.mjs` avec `const K = 'state:event' + 'log'; await cas(K, …)` ;
  - Mb4c : `scripts/v10/lauf4/mb4c-mutant.mjs` avec `import { JOURNAL } from "./banc/sandkasten.mjs"` puis `cas(JOURNAL, …)`.

**Survivants équivalents connus : aucun.** Si un mutant survit, il faut durcir le banc, pas le code.

## 8. Verrous

| verrou | fichier:ligne | état dans le dépôt |
|---|---|---|
| `REPARATUR_FREIGEGEBEN` | `scripts/reparatur/_rahmen.mjs:23` | **false** |
| `LEEREN_FREIGEGEBEN` | `scripts/dispo/woche-leeren.mjs:56` | **false** |
| `ANWENDEN_FREIGEGEBEN` | `scripts/dispo/woche-ersetzen.mjs:112` | **false** (`a1f8d7964`) |

- Banc gardien : `src/__tests__/verrous-im-depot.test.js`. Un verrou ouvert, non littéral, en `let`/`var`, réaffecté ou nouveau fait rougir le banc.
- **Consigne actuelle : les verrous restent false dans le dépôt. La coordination les lève elle-même pour ses écritures.**
- Les bancs passent `freigabe: true` à `main` : aucun argument de la ligne de commande ne le peut.

Procédure historique, si la coordination redemande un verrou dans le dépôt :
1. signal écrit « <NOM> : déverrouille » ;
2. commit d'une ligne `X_FREIGEGEBEN = true` (« Rien d'autre. ») ;
3. adapter `verrous-im-depot.test.js` (sinon il rougit : c'est voulu) ;
4. push ;
5. la coordination joue ;
6. au signal suivant, commit d'une ligne `= false` et rétablir le banc.

Modèles : `18b38bdc6`, `dc7a03309`.

## 9. Usage exact de CHAQUE outil

Règles communes :
- `<uuid>` est le profil actif qui porte l'écriture : jamais un e-mail, jamais un compte de test (sauf `--testkonto-erlaubt`).
- `--welt` vaut `prod` ou `staging`, sans valeur par défaut.
- Toute écriture exige le verrou ouvert.
- Les outils de `scripts/dispo` et woche-leeren exigent `JOSAN_SICHERUNG_DIR` (hors dépôt) avec `--anwenden`.

**Ouverts (réparations et Dispo)** :

```
# R6 (en relecture)
node scripts/reparatur/r6-verlauf-nachtragen.mjs --abfragen
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=staging|prod                                  # plan, lecture seule
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --erwartet=14 --akteur=<uuid> --anwenden [--testkonto-erlaubt]
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --pruefen=<ts>
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --aus-secours=<VERLAUF-SECOURS-….json>    # plan
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --aus-secours=<…> --erwartet=<n> --akteur=<uuid du fichier> --anwenden
# R1 (sans objet, ne pas jouer)
node scripts/reparatur/r1-glocken.mjs --abfragen | --welt=… [--am=2026-11-02] [--erwartet=n] [--lesen-aus=<f>] [--anwenden --akteur=<uuid>] | --pruefen=<ts>
# R2
node scripts/reparatur/r2-stammdaten.mjs --abfragen
node scripts/reparatur/r2-stammdaten.mjs --welt=… [--erwartet=n] [--lesen-aus=<f.json>]
node scripts/reparatur/r2-stammdaten.mjs --modus=blob-aus-zeile --welt=… --erwartet=2 [--lesen-aus=<f>] [--akteur=<uuid> --anwenden]
node scripts/reparatur/r2-stammdaten.mjs --welt=… --pruefen=<ts>
# R3
node scripts/reparatur/r3-dokumente.mjs --abfragen --von=<iso> --bis=<iso>
node scripts/reparatur/r3-dokumente.mjs --welt=… --von=<iso> --bis=<iso> [--erwartet=n] [--lesen-aus=<f>] [--akteur=<uuid> --anwenden]
node scripts/reparatur/r3-dokumente.mjs --welt=… --pruefen=<ts> --akteur=<uuid>
# R4
node scripts/reparatur/r4-loeschaudit.mjs --abfragen | --welt=… [--lesen-aus=<f>]
node scripts/reparatur/r4-loeschaudit.mjs --aufgeben --welt=… --audits=<id,id> --grund="<motif>" --erwartet=n [--akteur=<uuid> --anwenden]
node scripts/reparatur/r4-loeschaudit.mjs --welt=… --pruefen=<ts>
node scripts/reparatur/r4-loeschaudit.mjs --welt=… --zurueck=<ts> --akteur=<uuid> --anwenden
# R5
node scripts/reparatur/r5-dispo-namen.mjs --welt=… --namen=<fichier hors dépôt> --erwartet=n [--akteur=<uuid> --anwenden]
node scripts/reparatur/r5-dispo-namen.mjs --welt=… --pruefen=<ts> [--nachlauf=<s>]
# Plan Dispo
node scripts/dispo/woche-ersetzen.mjs --welt=… --montag=12.10 --klassor="<xlsx>" [--tage=0..5] --akteur=<uuid> [--anwenden]
node scripts/dispo/woche-ersetzen.mjs --welt=… --montag=… --klassor=… --lesen-aus=<f.json>            # essai à blanc sur fichier
node scripts/dispo/woche-ersetzen.mjs --schluessel-liste --tag=<JJ.MM-JJ.MM.AA> [--tage=…]
node scripts/dispo/woche-ersetzen.mjs --welt=… --pruefen=<ts> [--klassor=…] [--akteur=<uuid>]
node scripts/dispo/woche-ersetzen.mjs --welt=… --wiederherstellen=<ts> --akteur=<uuid> [--anwenden]   # retour
node scripts/dispo/woche-leeren.mjs --welt=… --montag=07.09 [--tage=0,1,2] --akteur=<uuid> [--probe] [--anwenden]
node scripts/dispo/woche-leeren.mjs --welt=… --pruefen=<ts> [--akteur=<uuid>]
node scripts/r34/plan-divergenz.mjs --welt=prod|staging --akteur=<uuid> [--namen] [--json <datei>]   # lecture seule
node scripts/v10/balayage/staging-sol.mjs [--welt=staging] [--pruefen|--spiegel|--zeugen] [--anwenden]   # staging seulement ; --welt≠staging : refus rc 2
```

Chaque outil imprime à la fin la ligne « Relecture : … » et la ligne « Retour : … » exactes, à jouer telles quelles.

**Fermés (11)** : ils refusent de démarrer, rc 2, avec « REFUS : <outil> — outil historique, écrit state:eventlog en direct, passe par verlaufPorte. Aucune connexion, rien n'est écrit. » Leurs exports restent importables.
- `scripts/dispo/` : kw41-42-ersetzen, kw41-loeschen, kw42-name-korrigieren, kw43-material-artikel ;
- `scripts/v10/balayage/` : excel-import-zuruecknehmen, kaskade-von-hand-schliessen, produktion-putzen, reset-september, verlauf-zuruecksetzen, zeugen-wiederherstellen ;
- `scripts/production-factory-reset.mjs` : rouvert seulement le jour d'une remise à zéro décidée explicitement.

## 10. Pièges

- **Retard du texte KV / Verlauf** : `read_from.verlauf = tables` en prod et en staging. Le Verlauf se lit dans `event_log`. Une trace écrite dans le texte de `state:eventlog` est **invisible**. Il faut toujours passer par `verlaufAnhaengen(verlaufPorte(sql, welt), akteurId, e)`. Propriétés de `verlauf_anhaengen` :
  - idempotent par `'verlauf:'+id` ;
  - limites : id `^[A-Za-z0-9_-]{4,64}$`, aktion ≤120, ref ≤500, vorher/nachher/grund ≤4000, details ≤64 Kio, appel ≤512 Kio (mesuré sur `p_eintraege::text`) ;
  - un ts de plus de 35 jours devient `am=now()`, avec `ts_client` gardé ;
  - `details: null` est retiré du payload ;
  - la migration est `supabase/migrations/20261026200700_p15_verlauf_append_only.sql`.
- **Miroir stammdaten** : `kv_spiegel.stammdaten` recopie toute la fiche du blob `app:stammdaten` dans la ligne `mitarbeiter`. C'était la fausse alerte de R2. Les bancs doivent jouer avec ce miroir allumé.
- **CAS** : `appStateCas` fait `update … where key and version = v` et lève COLLISION sinon. L'app peut écrire `state:ist` ou `chat:konv:*` pendant le geste (c'est le cas MAJ-1). Après la photo, on ne sort JAMAIS sans les traces de ce qui est écrit ; le retour se fait par `--wiederherstellen=<ts>`. **Ne pas relancer l'écriture** : les fiches existeraient déjà et `mitarbeiter_angelegt` serait perdue.
- **Rôle postgres en lecture seule** (prod) : il ne peut pas EXÉCUTER certaines fonctions (`glocke_empfaenger`, 42501). Il faut réécrire en SQL pur sur les tables. `nurLesend` doit classer toute porte qui écrit par `select` comme écriture.
- **Bancs PGlite** :
  - dans une transaction, `sqlSp` (un savepoint par requête) est obligatoire, sinon un bloc `DO … raise` (verlaufProbe, tabellenProbe, probeLaufen) fait avorter la transaction ;
  - « rien n'est écrit » se mesure AVANT le rollback ;
  - un changement d'e-mail de profil met à jour `state:dispoprofiles` par déclencheur : mesurer après ce changement.
- Les comptes de test `@josan-test.invalid` sont refusés par `akteurPruefen`.

## 11. Le geste en cours et la file du tour 3

**Geste en cours au moment de la passation** : les mutants du tour 3 (`python3 <scratchpad>/mut7.py`). Au moment de la passation : 13 premiers morts (MAJ1a–f, A5, A7, A9, m-5 ×2, B3, m-6). Le code et les bancs sont committés et poussés (`a0420205c`). L'arbre est propre ; le script de mutants restaure chaque fichier.

**File, dans l'ordre, avec les critères :**
1. **Finir les mutants** (§ 7) :
   - critère : 24/24 morts ;
   - pour un survivant : durcir le banc, commit au-dessus, rejouer ce mutant ;
   - après chaque mutant de fichier : `git status --short` vide et aucun `VERLAUF-SECOURS-*.json` dans le dépôt.
2. Le **patch-id** : `git diff a1f8d7964 <tête> | git patch-id --stable`.
3. **Contrôles** : eslint sur les fichiers touchés (`git diff --name-only a1f8d7964`), puis les deux contrôles LAUF 4 (rc 0).
4. **Ligne d'état** en tête de `SYNC/ETAT-okt-umschluesseln.md` (`coord/sync-fenetres`).
5. **RENDU** à la coordination :
   - sha et patch-id ;
   - rouges sur `a1f8d7964` (garde 2, okt-pruefen 5, R6 6, woche-leeren 2) ;
   - mutants n/24 ;
   - nouveau compte prod m-2 (11 689 / 9 274 ; staging 3 592 / 3 194 ; plans 14 et 21 inchangés) ;
   - verrous false.
6. Attendre le verdict :
   - si **rejeté** : corriger au-dessus, même méthode ;
   - si **accepté** : ne rien écrire ; la coordination joue R6 staging (21) puis prod (14). Sur demande : plan à blanc et `--pruefen=<ts>`.

Points ouverts, sans action : R1 (2 avis vers une fiche sans compte).

## 12. PROMPT DE REPRISE (à coller tel quel dans une nouvelle session)

```
Tu es la fenêtre du lot okt-umschluesseln du dépôt wilyjames/josan-app (LAUF 4). Lis d'abord ce fichier en entier :
git fetch origin coord/uebergabe && git show FETCH_HEAD:lots/okt.md
puis la dernière preuve de la coordination : git fetch origin coord/preuves-r6 && git show FETCH_HEAD:PREUVE-R6-T2.md
Ta coordination est la session session_01UVC4SriU6tuHvoUfahvcHa : tu lui écris par send_message (MCP claude-code-remote), en français, court, sans accusé de réception ; tu lis ses messages par ReadNotifications.
Règles dures : ni prod, ni staging, ni base réelle en écriture, ni SQL à la main, ni deploy, ni droit changé ; n'ouvre aucune app. Lectures et essais à blanc prod/staging autorisés. Les écritures prod/staging : la coordination seule. Ne touche ni src/legacy/App.jsx, ni src/styles*, ni src/lib/baustelleCascade.js, ni storage.js, supabase.js, planung.js, chat/repository.js. Aucune donnée personnelle (ni nom, ni e-mail, ni secret, ni identifiant de modèle) dans le dépôt ou les messages. Pas de PR, pas de stash, pas de force-push. Tu pousses seulement sur coord/okt-umschluesseln, et ta ligne d'état en tête de SYNC/ETAT-okt-umschluesseln.md sur coord/sync-fenetres. Un fichier vitest à la fois. Les verrous (REPARATUR_FREIGEGEBEN, LEEREN_FREIGEGEBEN, ANWENDEN_FREIGEGEBEN) restent false dans le dépôt.
État : tête coord/okt-umschluesseln = a0420205c (tour 3 de la relecture R6, au-dessus de a1f8d7964, patch-id f09965ccdcb3), poussé ; mutants 24/24 morts ; RENDU envoyé ; ETAT 0b71b7ed0. Prochain geste : lire les messages de la coordination et attendre le verdict de la relecture a1f8d7964..a0420205c. Rejeté → corriger au-dessus (rouge sur le parent, vert, mutants, eslint, deux contrôles LAUF 4, push, ligne d'état, RENDU). Accepté → rien : la coordination joue R6 staging (21) puis prod (14). Aucun --anwenden de ta part.
Fin des messages de commit : « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> » et « Claude-Session: https://claude.ai/code/session_01UVC4Suq5JXKNDi1vPkzwr2 ».
```

## 13. PLAN CHIFFRÉ DE CLÔTURE (06.11 ~19 h 55)

Ce qui reste avant que le lot okt soit clos. « Moi » = la fenêtre okt ; « coord » = la coordination.
Coûts : temps de fenêtre estimé, et ordre de grandeur des tokens.

| # | geste | qui | dépend de | coût | critère de fin |
|---|---|---|---|---|---|
| 1 | Verdict de la relecture R6 T4 (`a0420205c..0aab5393e`) | coord | — | — | ACCEPTÉ, ou liste de défauts |
| 1b | Si rejeté : corrections au-dessus de `0aab5393e` (rouge, vert, mutants, eslint, 2 contrôles, push, ETAT, RENDU) | moi | 1 | 30–60 min, ~150 k | nouveau RENDU |
| 2 | Verdict de la relecture groupée ist-maid (`674b44a8f`) + R7 (`2014e9bf2`) | coord | — | — | ACCEPTÉ, ou liste |
| 2b | Si rejeté : corrections sur la branche concernée ; si la règle pure change, la recopier À L'IDENTIQUE sur l'autre branche et mettre à jour les empreintes sha256 des deux bancs d'identité | moi | 2 | 30–90 min, ~200 k | nouveau RENDU, les deux bancs d'identité verts |
| 3 | Jouer R7 : staging (plan, `--erwartet`, `--anwenden`, `--pruefen`) puis prod (attendu : 106) | coord | 2 | ~15 min | `--pruefen` 0 écart dans les deux mondes ; verrou remis à false |
| 4 | Contrôle d'après : rejouer `docs/IST-MAID/r7-comptage-ist-maid-sur.sql` en prod | coord (ou moi en lecture) | 3 | 5 min | `sicher` 0, `schon_maid` 106, `gesamt` 106 (ou plus, avec des cases neuves qui portent leur maId) |
| 5 | Train : `coord/ist-maid` (code de l'app, App.jsx sous jeton) vers `v2-socle` | coord | 2 | selon le train | fusionné ; `coord/okt-umschluesseln` et `coord/ist-maid-r7` NE sont PAS fusionnés dans l'app (lignée des outils) |
| 6 | Après le train : vérifier qu'une case Ist saisie dans l'app porte son maId (lecture prod d'une case du jour) | moi (lecture) | 5 + déploiement | 10 min, ~20 k | une case neuve avec `maId` |
| 7 | Passation finale de ce fichier : tout « FAIT », têtes et patch-id finaux, verrous false | moi | 1, 3, 4 | 15 min, ~30 k | `lots/okt.md` à jour, ETAT posée |

Ouvert, SANS action (décisions déjà prises) : R1 sans objet (2 avis vers une fiche sans compte) ; `production-factory-reset` fermé ; `staging-sol` staging seulement.
Rien d'autre n'est en file pour okt. Si 1, 2, 3 et 4 sont verts, le lot est clos après 7 (et 6 dès que le déploiement a eu lieu).

