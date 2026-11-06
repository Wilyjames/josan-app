# PREUVE — relecture adverse K3, tour 4 (06.11.2026)

Relecteur : session `session_016ocQJYViGVBEhhNPCRzsWW` (LAUF 4 · relecture groupée K3-t4), pour le coordinateur `session_016ocQJaH35WqXWHrxctauHm`.
Prod : `k3/deploy-t22` a1f95e4a4 (train 22). Lus d'abord : coord/preuves-k3-t3 PREUVE.md (640e4d8cb) et coord/preuves-k3-mineurs PREUVE.md (95f82a2ce).
Méthode : un worktree jetable par tête dans le scratchpad (node_modules en lien symbolique) et une fusion locale des 6 sur a1f95e4a4, jamais poussée.
Aucune branche de lot n'est modifiée, main non plus. Aucun stash, aucun force-push, aucune PR, aucun commentaire GitHub. Aucune connexion à la prod ni au staging, aucun secret, aucune donnée personnelle.
Modèle : claude-opus-5-5, sur la levée de la clause 548 transmise par le coordinateur.

## Verdicts

| # | Branche | base..tête | patch-id --stable | Verdict |
|---|---|---|---|---|
| 1 | k3/fn-retours | ae59b7248..d2e51fb4e | 0892cf18 ✓ | **ACCEPTÉ** (Mineurs) |
| 2 | k3/fn-assistent | bdd7212be..ef686c07f | 6c737efd ✓ | **ACCEPTÉ** (Mineur) |
| 3 | k3/ecrans-2 | 42a4ac82d..cdf307e96 | 0c664739 ✓ | **ACCEPTÉ** (Mineur) |
| 4 | k3/mineurs | 98b4c7048..1fbe50314 | 2fbfd75a ✓ | **ACCEPTÉ** (Mineur) |
| 5 | k3/fn-datencenter-t4 | e40076eb6..134fcf7db | 9f4e187d ✓ | **REJETÉ** (1 Majeur) |
| 6 | k3/wiedervorlage-t4 | ed751c4b7..2046bb33c | b63fef46 ✓ | **ACCEPTÉ** (Mineur) |

- Chaque base est ancêtre de sa tête.
- Chaque tête a été lue après `git fetch origin --prune` : 1 commit par branche (2 pour ecrans-2).
- Les bases e40076eb6 et ed751c4b7 sont déjà dans a1f95e4a4. Les quatre autres bases n'y sont pas.

## Contrôles communs

| Contrôle | Résultat |
|---|---|
| Porte `liens.mjs --plan --controle` | **0** sur les 6 têtes et sur la fusion |
| Porte `refus-motif-leer.mjs` | **0** sur les 6 têtes et sur la fusion |
| `npm run build` | EXIT=0 sur les 6 têtes et sur la fusion |
| ESLint sur les .js/.jsx/.mjs touchés | EXIT=0, 0 problème, sur les 6 têtes |
| Invariants App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 sur les 6 têtes et sur la fusion |
| Fichiers fabriqués LAUF 4 | aucun ; la migration 20261106150000 n'est pas touchée (wiedervorlage-t4) |

## Fusionnabilité

- `git merge-tree --write-tree`, chaque tête contre 78c7a3e0d : **6/6 sans conflit**.
- Chaque tête contre a1f95e4a4 : **5/6**.
  - Le conflit est sur k3/fn-retours, dans `src/__tests__/audit-schirm-rendu.test.js:693-699` : la liste des écrans muets de fn-rappels (`todo/ErinnerungenSenden`) contre celle de fn-retours (`lohn/SammelRuecknahmeKnopf`, `abwesenheit/MaAntragZurueckziehen`).
  - Il est **pré-existant**. C'est le même conflit qu'en t3, et le commit t4 d2e51fb4e ne touche pas ce fichier.
  - Classe : textuel, banc. Il se résout par l'union, chaque nom une fois.
- L'octopus des 6 sur a1f95e4a4 échoue, à cause de ce seul conflit.
- Fusion séquentielle : fn-assistent, ecrans-2, mineurs, fn-datencenter-t4, wiedervorlage-t4 passent sans conflit ; fn-retours passe avec le conflit, résolu par l'union.
- Fusion locale : a3d211273, jamais poussée.

## Bancs sur la fusion locale (un fichier à la fois, TZ=Europe/Berlin)

Tous les fichiers sont à EXIT=0 :

- audit-schirm-rendu 260/260 ;
- selbstrueckzug-knopf 22, fehler71 19 ;
- ein-kontext-zwei-wege 19, tour3 18, puces 14, verfuegbar-gelesen 8, grosser-schirm 10, die-vier-module 22, s8 51 ;
- k3-ecrans-2-kontrast 14, be-recettes-310 45, w3-bestaetigung 17 ;
- s3-kette-ersatz 26, fn-kette 28, S066-8 10, boîte-ouverte 3, k3-mineurs-befund 8 ;
- k3-t4-datencenter-mineurs 8, fn-ziel-zuordnen 14, fn-veille-plaene 13 ;
- wiedervorlage-tuer 11, wiedervorlage-pglite 11, report-pro-profil 3 ;
- sim5-t6u ⑨ 9, flex-zeilen 14, k3-fin-telefon 6.

Voisins sur la fusion : `src/modules/{datencenter,abwesenheit,statistik,ketten}`, `src/lib/ketten` et `src/lib/assistent`. Résultat : **213 fichiers, 2449 tests, EXIT=0**.

## Rouges sur la base, verts sur la tête (tests de la tête, sources de la base)

| Branche | Base | Tête |
|---|---|---|
| fn-retours | selbstrueckzug 3 failed/22, EXIT=1 (fehler71 19/19 : correction du juge seul, dans le banc) | 22/22 · 19/19 |
| fn-assistent | ein-kontext-zwei-wege 4 failed/19, EXIT=1 | 19/19, et 4 autres bancs verts |
| ecrans-2 | kontrast 5 failed/14 ; be-recettes-310 1 failed/45 ; EXIT=1 | 14/14 · 45/45 |
| mineurs | befund 1 failed/8, EXIT=1 ; l'ancien s3 (98b4c7048) sur les sources de la tête : 1 failed/26 (B-1 reproduit) | 8/8 · 26/26 · 28/28 |
| fn-datencenter-t4 | 5 failed/8, EXIT=1 | 8/8 |
| wiedervorlage-t4 | report-pro-profil 3 failed/3, EXIT=1 (pglite 11/11 : migration inchangée, banc ajouté) | 3/3 · 11/11 |

## Mutants (les miens, un fichier à la fois, restaurés après)

| Branche | Mutant | Résultat |
|---|---|---|
| fn-retours | MR-e1 : garde `!abwesenheitUnentschieden(frisch.status)` retirée | TUÉ |
| | MR-e2 : comparaison au statut lu retirée | TUÉ |
| | MR-e3 : `{ gelesen: a }` non passé | TUÉ |
| | MR-e4 : refus `entschieden` retiré | TUÉ |
| | MR-e5 : `durchSchreiber` ne passe plus `info` | TUÉ |
| | MRd : `abwesenheitTor?.zurueckziehen(` dans src/modules/zz | TUÉ (fehler71 1 failed) |
| | MRd2 : `T.zurueckziehen?.(` | TUÉ |
| | MRd3 : import * comme R puis `R.abwesenheitTor?.zurueckziehen(` | TUÉ |
| fn-assistent | MA4 : l. 5973 avec `distanzMatrix:{}` | TUÉ (2) |
| | MA5 : `gelesen()` sans la matrice | TUÉ |
| | MA6 : `tuerKontext` avec `distanzMatrix:{}` | TUÉ (2) |
| | MA8 : fachDarfPlan sur la vue `lohn` | TUÉ (2) |
| | MA9 : qm exclu de fachDarfPlan | TUÉ |
| | MA2 : garde « plan » de frageStellen retirée | survit — **équivalent** (voir ci-dessous) |
| | MA7 : fachDarfPlan sur la vue `abweichungen` | survit — équivalent sur le domaine actuel |
| ecrans-2 | ME1 : `kvFarbe` = identité | **TUÉ** (5) ; survivait en t3 |
| | ME2 : « bestätigt » en `C.green` brut | TUÉ |
| | ME3 : color-mix 45 % → 85 % | TUÉ (4) |
| | ME4 : repli de farbeLesbar inversé | TUÉ |
| | ME5 : « bestätigt » en `{fontWeight:800,color:C.green}` | TUÉ (kontrast + be-recettes) |
| mineurs | MC : ErsatzKetteHost refus → `return true` | **TUÉ** ; survivait en t-mineurs |
| | MD : catch sans `return` | **TUÉ** ; survivait en t-mineurs |
| | MG2 : `qB.isError` → `false` | TUÉ |
| fn-datencenter-t4 | MD4 : bouton de la fiche sans `darfDateien` | **TUÉ** ; survivait en t3 |
| | MD8 : dimanche oublié | TUÉ |
| | MD6 : `monatZu` non passé par la vue (renommé `monatZuX`) | **SURVIT** |
| | MD7 : statut `"zu"` au lieu de `"geschlossen"` | **SURVIT** |
| wiedervorlage-t4 | MS5 : `set search_path` retiré | **TUÉ** ; survivait en t3 |
| | MS5b : search_path sans pg_temp | TUÉ |
| | MS5c : `security invoker` | TUÉ (8) |
| | MW1 : clé fixe | TUÉ |
| | MW2 : écriture sur l'ancienne clé | TUÉ |
| | MW3 : clé par nom au lieu du profil | TUÉ |

## Par branche

### 1 · k3/fn-retours — M1, MRd
- M1 est tenu. `zeilenSchreiber` (repository.js:249-262) refuse dans deux cas :
  - une ligne fraîche tranchée ;
  - une ligne dont le statut diffère de celui que la porte a lu (une Rückfrage posée, par exemple).
- La porte relit alors l'état et renvoie `entschieden` si la demande est tranchée (l. 230-233). La sonde R5 de t3 est couverte par le banc (M1, 4 cas).
- Seul appelant : `MaAntragZurueckziehen.jsx:48`.
- **Sonde R5b** (relecteur, non posée) : Dispo écrit juste après la relecture de l'écrivain, avant son `sSet`. En démo (MEM), la décision est écrasée (ROUGE).
  - En mode équipe, `sSet` envoie la version lue par `sGet` (`window.storage.set…(key, json, versionen.get(key), …)`). Une écriture intercalée donne donc une Kollision et rien n'est écrasé.
  - Ce n'est pas un défaut en prod ; le repli démo n'a pas de CAS.
- MRd : le juge voit `?.`, `?.()` et `?.[…]`, et le cas `notificationsRepository?.zurueckziehen` reste ignoré.

### 2 · k3/fn-assistent — M2, MA2
- M2 est tenu, en trois points :
  - `distMenueQ` (App.jsx:4434) utilise la même clé et la même fonction que PlanEdit (`DISTANZ_QK`, `distanzRepository.lesen()`, App.jsx:7262) ;
  - les l. 5973 et 6167 passent `distMenueQ.isSuccess?distMenueQ.data:null` ;
  - `gelesen()` exige la matrice. Non lue, aucun contexte : « nicht gemessen » plutôt qu'un classement sans elle.
- Le cas de la sonde R6 est au banc, avec un témoin qui prouve que la matrice change bien le classement.
- `assistentCtxFuer` n'a pas d'autre appelant.
- **MA2, équivalence jugée VRAIE.** `darfPlanLesen` (faktenraum.js:388) et `fachDarfPlan` (fachfragen.js:346→50) font le même calcul : `k && ansichtenVon(txt(k.drole)).includes("plan")`.
  - Ils renvoient le même objet de refus : `code:"kein_recht"`, même texte, même `ausgang` (faktenraum.js:364-368 et fachfragen.js:47-49 + 184).
  - Les trois familles non procédurales ont `darf === fachDarfPlan`, ce que le banc tient par identité.
  - Le refus tombe donc au même endroit, avant `woerterDerWelt`.

### 3 · k3/ecrans-2 — M3
- Mesure Playwright, avec le CSS réel `css` de styles.js, `data-theme` clair et sombre. Les couleurs green, red, amber et slate ont été mesurées, brutes et `kvFarbe`, sur 8 fonds : app-bg, card, sec, kpi, bst-card, mc-ln, sec-h, warnrow.
  - **Sombre** : brut min 1,78:1, kvFarbe **min 6,39:1**, aucune paire sous 4,5.
  - **Clair** : kvFarbe rend exactement la couleur brute sur les 32 paires, donc aucune régression.
- Les lignes 21094 « bestätigt » et 11540 « nichts zu reparieren » passent par `kvFarbe(C.green)`.
- Le repli sans `light-dark()` existe dans kvFarbe (App.jsx:915) et dans les trois formes de farbeLesbar. Il rend alors la couleur brute, soit le comportement d'avant K3.
- Aucun autre `color:C.green|red|amber` de texte dans App.jsx. Restent la l. 7837, qui est sur fond `C.lineSoft` clair fixe, et des séries de graphiques.
- **be-recettes-310 ⑧ n'est pas affaibli.** Même regex, avec `color:kvFarbe\(C\.green\)` au lieu de `color:C\.green`. L'assertion `fontWeight === "800"` est inchangée et l'ancrage n'a pas bougé. ME5 rougit les deux bancs.

### 4 · k3/mineurs — B-1, M-1, m-1
- B-1 : le word-diff de s3-kette-ersatz donne exactement deux ajouts `, drole: "einsatzleiter"` (l. 509, 516) et aucun expect changé. L'ancien fichier est rouge sur la tête, le nouveau vert.
- M-1 : les deux assertions de l'hôte sont remises mot pour mot (ErsatzKetteHost.jsx:145, :152). MC et MD sont tués.
- m-1 : `qB.isError` passe avant `isPending` (Wirtschaft.jsx:668), avec l'ancre `wirtschaft.befunde.fehler`, sous `role="alert"`.

### 5 · k3/fn-datencenter-t4 — MD4, zielWahl mois clos
- MD4 est tenu. L'expression réelle passée à DokumentFiche (DatencenterView.jsx:867) est évaluée par le banc, et le mutant MD4 est tué.
- Le mois clos est lu en lecture seule (`abschlussRepository.list()`, statut `"geschlossen"` = ABSCHLUSS_STATUS). Il est **faux aux bords de mois** : voir le Majeur.

### 6 · k3/wiedervorlage-t4 — MS5, clé par drole
- Le banc pglite lit `pg_proc.prosecdef` et `proconfig` dans le catalogue, pas dans le fichier. MS5, MS5b et MS5c sont tués.
- La migration 20261106150000 n'est pas touchée.
- Clé : `josan.datencenter.zurueckgestellt.<drole>`, ou `.ohne-profil` sans profil. Le sammler couvre le préfixe `josan.datencenter.` (sammler.js:128).

## Constats

### Bloquant
Aucun.

### Majeur
- **M4 fn-datencenter-t4 — `src/modules/datencenter/zielWahl.js:19-25` (`kastenMonate`) lit le mois en UTC.**
  - La maison écrit `monday` à minuit LOCAL puis `toISOString()` (App.jsx:2598-2602 `addWeek`, demoData.js:89). En Europe/Berlin, `monday` vaut la veille à 22:00Z ou 23:00Z, et `d.toISOString().slice(0,7)` donne le mois UTC.
  - **Sonde R7** (relecteur, non posée, TZ=Europe/Berlin, semaines construites comme `addWeek`), **ROUGE 2/2** :
    - (a) lundi 01.06.2026 → `["2026-05","2026-06"]`. Mai n'a aucun jour dans cette semaine : si mai est clos, la Baustelle porte à tort « — Monat abgeschlossen ».
    - (b) semaine du 26.10 au 01.11.2026 → `["2026-10"]`. Novembre manque : si novembre est clos, la Baustelle est proposée **sans** mention. C'est exactement le mineur de t3 qu'il fallait lever.
  - Le banc ne le voit pas : ses semaines ont `monday: "…T00:00:00.000Z"`, une forme que la maison n'écrit pas.
  - Remède : calculer les mois en heure locale (`isoDay(revDate(w.monday)).slice(0,7)` et `isoDay(dimanche)`, lib/dates.js), ou avec `berlinTag`. Ajouter au banc des semaines construites comme `addWeek`, dont les deux cas ci-dessus.
- Avec ce Majeur s'ajoute un point faible du banc : le câblage de la vue n'est tenu que par texte.
  - MD6 (`monatZu` renommé, donc jamais passé) et MD7 (`status === "zu"`) survivent. La mention peut disparaître de l'écran réel sans qu'un banc rougisse.
  - Remède : évaluer l'expression `monatZu` de la vue, comme MD4 le fait pour `onZuordnen`, avec un `abschluesse` de banc.

### Mineur
- **fn-retours**
  - Le conflit `audit-schirm-rendu.test.js` contre a1f95e4a4 est pré-existant (union au train).
  - Sur un refus non nommé, la porte rend `antrag: neu` (storniert) et `antraege: liste` alors que rien n'est écrit (repository.js:238). L'écran n'en lit que `ok`, mais un futur lecteur de `r.antrag` serait trompé. La forme est antérieure à t4.
  - R5b : en démo seulement, sans CAS.
- **fn-assistent**
  - Le second cas MA2 (`tour3:76-80`) est dégénéré : la vue `plan` est dans le socle commun des 15 profils, et le banc ne sépare que « profil » de « pas de profil ». MA7 (une autre vue du socle) survit. C'est sans effet aujourd'hui ; le premier cas (identité `darf === fachDarfPlan`) porte la preuve.
  - Si la lecture de la matrice échoue, tout l'assistant dit « nicht gemessen », alors que PlanEdit classe avec `distQ.data||{}` (App.jsx:7263). L'écart est conservateur.
- **ecrans-2**
  - Le garde « plus aucun texte brut » (kontrast.test.js) ne cherche que `style={{color:C.` en tête d'objet ; `{fontWeight:800,color:C.green}` ailleurs y échapperait. ME5 n'est tué que par les assertions de ligne.
  - Le banc calcule sur #1B222D, alors que `.sec-h` (#1E2836) est un peu plus clair. La mesure Playwright y donne ≥ 6,39:1.
- **mineurs**
  - M-1 est remis en assertions de TEXTE, comme avant, et non en comportement.
  - `qB.isError` est aussi vrai après un échec de relecture avec des données en cache (React Query v5 : `status:"error"`, `data` gardée) : la liste déjà lue est alors masquée par « nicht gelesen ».
- **wiedervorlage-t4**
  - L'ancienne clé `josan.datencenter.zurueckgestellt` (sans profil) n'est ni lue ni migrée : les reports locaux déjà posés réapparaissent après la mise à jour. Ils restent rangés sous le préfixe du sammler.
  - La clé suit le profil (drole), pas la personne : deux personnes du même profil sur un même appareil partagent encore leurs reports. C'est conforme à la consigne.

## Ce qui n'a pas été fait
- La suite entière. Sur la fusion, j'ai joué les bancs ciblés et six dossiers voisins (213 fichiers).
- Aucune mesure sur un vrai WebView sans `light-dark()` : le repli n'est vérifié que par la logique (banc et lecture).
