# SQL-CORRECTIFS — patchs prouvés du compte 2 pour le compte 1 (C2-PATCHS-SQL, lot I30, 19.12.2026)

Écrit par la fenêtre C2-PATCHS-SQL (COORDINATION 2). La branche `reprise/c2-patchs-sql-1219` ne contient **que des docs** : aucun
fichier existant du dépôt n'y est modifié. Chaque correctif est un patch `git format-patch` : migration + inverse + ligne NACH
(+ ajouts de liste dans les bancs-registres) + banc. On l'applique avec `git am`, **dans l'ordre du tableau**, sur la base indiquée.
Les migrations sont dans la plage du compte 2 (20261219506200 → 506299) ; le compte 1 peut les renuméroter.

Règles tenues :
- la paie n'est jamais ouverte, et aucun patch ne touche un fichier de paie ;
- aucune porte de droits n'est redéfinie : les contrôles d'accès des fonctions reprises sont recopiés à l'octet, avec les mêmes `revoke` et `grant` ;
- chaque migration a son inverse, qui rend le corps précédent à l'octet (`pg_get_functiondef`) et n'efface rien ;
- aucune table n'est créée, aucun DELETE n'est fait.

## Tableau (ordre d'application)

| # | Patch | Bug | Relecture (banc it.fails) | Migration (+ inverse) | Pose visée | `git am` sur | Tables touchées · classe wache1 | Bancs du patch |
|---|---|---|---|---|---|---|---|---|
| 1 | `01-F40-S1-dossier-grund.patch` | F40 S1 : un motif d'absence rangé sous `grund` entre dans un dossier stocké (`v2_dossier_verbotene_schluessel` + `speicher.js` VERBOTEN) | RELECTURE-C1-POSE-M S1 + B6 | `20261219506200_v2_dossier_grund` | **m** (avant la prod) | `pose-1218-m` + `dossier-540300-1218` (db527c919e) | `zwilling_entscheidungen` (garde : rien n'y est écrit) · betrieb | `c2-patchs-sql/f40-s1-dossier-grund-pglite` 4, `v2/dossier/__tests__/f40-s1-grund` 3 |
| 2 | `02-F40-S2-r10-schicht-offen.patch` | F40 S2 : `schicht_offen` n'est jamais refermé si le Feierabend arrive plus de 12 Std. après la fin | RELECTURE-C1-POSE-M S2 | `20261219506201_v2_r10_schicht_offen_schliessen` | **m** | après 1 | `zwilling_fakten` (UPDATE offen) · classe inchangée ; `ma_checkin_status` (lue) · inchangée | `f40-s2-r10-pglite` 3 |
| 3 | `03-F40-S3-l2-konflikt.patch` | F40 S3 : un `konflikt` (deux titulaires) ouvre « Funktion ungedeckt » | RELECTURE-C1-POSE-M S3 | `20261219506202_v2_l2_konflikt_gedeckt` | **m** | après 2 | `zwilling_fakten` · classe inchangée | `f40-s3-l2-pglite` 3 |
| 4 | `04-F39-B1-ueberwachung-puls.patch` | F39 B1 : la surveillance ne liste pas un groupe mesuré (pouls écrit) qui n'a encore aucun fait | RELECTURE-C1-POSE-L B1 | `20261219506203_v2_ueberwachung_puls_gruppen` | **l** (en prod) | après 3 · variante prod : `pose-l/04l-…` sur `pose-1217-l` | `zwilling_fakten`, `zwilling_melde_puls` (lues) · betrieb (531000) | `f39-b1-ueberwachung-pglite` 3 |
| 5 | `05-F39-B2-marken-serverzeit.patch` | F39 B2 : les quatre marques V2 gardent l'heure de l'appareil (2000, 2099…) | RELECTURE-C1-POSE-L B2 | `20261219506204_v2_signal_marken_serverzeit` | **l** | après 4 · variante prod : `pose-l/05l-…` après `04l` | `v2_signal_marken` (déclencheur) · betrieb (531000) | `f39-b2-marken-pglite` 3 |
| 6 | `06-F49-BK1-zweiter-nicht-entscheider.patch` | F49 B K1 : la personne qui a décidé peut être nommée « second responsable » | RELECTURE-POSE-N §2 (`b-k1-zweiter-entscheider-pglite`) | `20261219506205_v2_dossier_zweiter_nicht_entscheider` | **n** | `pose-1218-n-essai` (58cd803f58), qui contient 550000 | `zwilling_entscheidung_zweite` (rien de neuf écrit) · betrieb (550000) | `f49-bk1-zweiter-pglite` 3 |
| 7 | `07-F44-ereignis-frist-vorwaerts.patch` | F44 (compte 2) : deux appareils — la frist d'un événement recule, et un fait fermé se rouvre | C2-ZWEI-TABS-C2 (`zwei-tabs-c2-server-1219-pglite`, 2 it.fails) | `20261219506206_zwilling_ereignis_frist_vorwaerts` | **n** (porte en prod depuis 730700) | après 6 | `zwilling_fakten` · classe inchangée | `f44-ereignis-frist-pglite` 4 |
| 7l | `pose-l/07l-F44-ereignis-frist-vorwaerts-sur-pose-l.patch` | F44 sur la **prod** : même bug, même correctif | idem 7 (banc rejoué sur `planaenderung`, copie `pose-l/bancs/zwei-tabs-c2-server-1219-pglite-sur-pose-l.test.js.txt`) | `20261219506206_zwilling_ereignis_frist_vorwaerts` — **à l'octet** celle de 07 (migration et inverse, même sha256) | **l** (prod) — **décision du compte 1** : changement SANS CLÉ en prod (`pose-l/07l-DECISION-COMPTE-1.md`) | `f2434b4a77` après `04l` et `05l` (aussi prouvé sur `975579de5c`) | `zwilling_fakten` · classe inchangée | `f44-ereignis-frist-pglite` 5 (dont la chaîne aller → inverse → aller à l'octet) |

F45 B1/B2 (une date impossible fait tomber le tick R10/L2) ne sont **pas traités ici**, sur ordre de la COORDINATION 2 : le compte 1
les a confiés à DOSSIER (`20261218540300_v2_ticks_datum_sicher`, branche `reprise/dossier-540300-1218`).

**Lignes NACH** (`vertretung-pglite.test.js`) : chaque nom est inséré à sa place triée, sur la même ligne, après la dernière entrée
2026121x existante. C'est déjà fait dans chaque patch.

**Classes wache1** : aucune table n'est créée, donc la garde ne demande rien. Chaque table touchée a déjà sa classe (colonne du tableau).

## 07l — F44 sur la pose l (C2-F44-VARIANTE-L, lot I62, 19.12.2026) — **décision du compte 1**

- **Même migration à l'octet** que 07 : `20261219506206` et son inverse ont le même sha256 dans les deux patchs. Seules changent les lignes de liste, réécrites pour l'arbre l (prod + `04l` + `05l`) :
  - `NACH` de `vertretung-pglite` (après 506204) ;
  - `SANS_AUCH` de `g6-inverse-gardes-1204-pglite` (après 506203) ;
  - `spaeter` de `material-objekt-1213-pglite` ;
  - `NACH_661000` de `n3-q2-1213/7-ereignis-start-pglite` : + `20261218200000_v2_ueberwachung` et `20261219506203_v2_ueberwachung_puls_gruppen` avant 506206.
    - Ce banc est **rouge en prod nue** (`f2434b4a77`, `975579de5c`) : ⑥ « refusé sous la clé AN… », 55000.
    - La cause : 200000 redéfinit `zwilling_fakten_melden`, née en 730000, et la liste ne le savait pas. 506203 (04l) redéfinit `zwilling_ueberwachung_stand`, née en 200000.
    - Avec 07l : 16 sur 16.
- **Preuve** (détail dans `pose-l/07l-DECISION-COMPTE-1.md`) :
  - sur `f2434b4a77` + 04l + 05l + 07l : 14 fichiers × UTC et Berlin = 28 verts sur 28, `grep` vide ;
  - sur `975579de5c` : 26 sur 28. Les 2 rouges sont `hf-ios/garde-statique` (pas de hotfix iOS), déjà rouge sur l'arbre nu ;
  - build factice : 142 assets, 0 hôte réel.
  - `chat-ereignis-503600-pglite` n'existe pas en l : pas de ligne.
- **Banc** : la sorte `chat_problem` (503600) n'existe pas en l. `f44-ereignis-frist-pglite` y joue `planaenderung`, la seule sorte datée de la pose l (titre « KW nn »).
  - Plus un 5e test : la chaîne aller → inverse → aller à l'octet (functiondef, ACL, `security definer` et `search_path`, déclencheurs de `zwilling_fakten`) ;
  - et l'inverse égal au texte de 730700, `revoke` et `grant` compris.
- **Changement sans clé en prod** : les appelants (clés `zwilling:ein_zustand_1213`, `n3:q2_reste_1213`, `zwilling:concept_reste_1213`) sont « an » en prod.
  - Le seul effet visible au quotidien : la carte « Nachweis läuft ab » garde l'échéance la plus tardive, même si `gültig bis` est corrigé vers le passé ou effacé.
  - Les 7 appelants, l'effet pour l'utilisateur et l'option d'un garde-fou par clé (texte et coût, **non appliqué**) sont dans `pose-l/07l-DECISION-COMPTE-1.md`.
  - **BESOIN COMPTE 1** : décider.

## À savoir avant d'appliquer

1. **S2 et S3 exigent 20261218540300 (DOSSIER).**
   - 540300 redéfinit déjà `v2_ereignisse_r10_ticken` et `v2_befund_l2_ticken` (casts sûrs, F45).
   - 506201 et 506202 reprennent le corps de 540300 **à l'identique**, plus leur seule ligne. Leurs inverses rendent le corps de 540300.
   - Les appliquer sans 540300 effacerait le correctif F45. Si le compte 1 renonce à 540300, il faut les régénérer sur 500000 / 525000.
2. **S1 : la règle dépend du contexte. Ce n'est pas un mot interdit partout.**
   - Le rapport proposait d'ajouter `grund` et `abwesenheit` à la liste des clés interdites. Tel quel, cela casserait tous les dossiers réels :
     - les diagnostics portent la source `Abwesenheiten: "gelesen"` (`anschluss/neuberechnen.js` `ausgangAus`) ;
     - `grund` est le champ d'explication ordinaire de la V2 (`{ ok: false, grund: "R-B: …" }`).
   - La règle posée est la même en SQL et en JS (un banc de parité le prouve sur 8 cas) :
     - une clé `abwesenheit` ou `abwesenheiten` dont la **valeur est un objet ou une liste** est refusée ; la valeur texte `"gelesen"` reste permise ;
     - une clé qui **finit par `grund`** est refusée quand elle est **sous** une clé contenant `abwes` (à toute profondeur) ou **à côté** d'une telle clé ;
     - le reste ne change pas : paie, anciens mots d'absence, G6 Wohnort.
3. **F39 (pose l) : deux variantes.**
   - `04`/`05` s'appliquent à la suite de `01-03` (pose m + 540300), et ont été prouvés sur cette chaîne.
   - `pose-l/04l`/`05l` s'appliquent directement sur `pose-1217-l`, pour corriger la prod sans attendre la pose m.
   - Les migrations sont identiques dans les deux variantes. Seules les lignes NACH et SANS_AUCH diffèrent.
4. **F44 change le comportement de la porte en prod `zwilling_ereignis_melden`, voulu et pour toutes les sortes.**
   - La frist ne recule plus (`greatest`, et NULL n'efface pas une date).
   - Le titre, qui contient la date (« … · 18.12.2026 »), suit la frist retenue.
   - Un fait fermé ne se rouvre que si la frist **avance**, ou passe de NULL à une date.
   - Conséquence : cette porte ne permet plus de corriger une frist vers une date plus ancienne. Un humain ferme alors le fait.
5. **Listes des bancs-registres (déjà dans les patchs).**
   - `SANS_AUCH` de `g6-inverse-gardes-1204-pglite` : 506200, 506201, 506202, 506203 et 506206. Chacune redéfinit une fonction déjà redéfinie dans la chaîne ; sans elles, ce banc passe au rouge.
   - Pour 506206 :
     - `NACH_661000` de `n3-q2-1213/7-ereignis-start-pglite` (ordre inverse strict) ;
     - `spaeter` de `material-objekt-1213-pglite` ;
     - la porte en vigueur de `chat-ereignis-503600-pglite`.
6. **Bancs des relectures, une fois le correctif posé.**
   - Chaque `it.fails` « attendu », passé en `it`, est **vert** :
     - S1, S2, S3, B6 (F40) ;
     - PREUVE B1, PREUVE B2 (F39) ;
     - les deux de B K1 (F49, `ROUGE=1`) ;
     - les deux « BESOIN COMPTE 1 » de F44.
   - Chaque « constat », qui décrit le bug, passe au **rouge**, comme prévu : S1, S2, S3, B6 et le « constat » de F44.
   - Quand ces branches seront fusionnées : passer les attendus en `it`, et retirer les constats.

## Preuves (arbres jetables, chaque fichier lancé seul, `--maxWorkers=1`, UTC ET Europe/Berlin)

**(a) — `pose-1218-m` (1a32682f16) + 540300 + 01-03.** 23 fichiers verts. `git am` repassé sur `pose-1218-m` d25b2dccd9 + 540300 : OK.
- Bancs du lot : `f40-s1-dossier-grund-pglite`, `f40-s2-r10-pglite`, `f40-s3-l2-pglite` et `f40-s1-grund`.
- Bancs voisins :
  - garde et listes : `vertretung-pglite`, `wache1-jede-tabelle-sagt-ihre-klasse`, `v2/keine-paie`, `g6-inverse-gardes-1204-pglite`, `w4/migrationen-versionen-eindeutig` ;
  - dossier : `speicher-r6`, `speicher-r6-pglite`, `audit-g6-wohnort`, `audit-g6-wohnort-pglite`, `audit-g3-messung-pglite` ;
  - affichage V2 : `ausfuehrung-e`, `audit-g3-messung`, `audit-19`, `r33-recette-pglite`, `sicht-1218` ;
  - ticks : `befund-l2-pglite`, `ereignisse-r10-pglite`, `relecture-migrations-m-pglite` (F45) ;
  - paie : `netz-p6-paie-an`, `netz-p4-paie-luecken`.
- Relecture F40 en version rouge : 4 attendus verts sur 4, 4 constats rouges (prévu).
- `grep -E 'failed|skipped|:: *$'` : vide.

**(b) — deux arbres, mêmes bancs, `grep` vide dans les deux.**
- `pose-1217-l` (975579de5c) + 04l-05l : 12 fichiers verts :
  - `f39-b1-ueberwachung-pglite`, `f39-b2-marken-pglite` ;
  - `vertretung-pglite`, `wache1-jede-tabelle-sagt-ihre-klasse`, `v2/keine-paie`, `g6-inverse-gardes-1204-pglite`, `w4/migrationen-versionen-eindeutig` ;
  - `ueberwachung-r8-pglite`, `ueberwachung-r8-ansicht`, `ueberwachung-r8-chromium` ;
  - `signal-marken-1218-pglite`, `signal-zustaende-1218`.
- La même liste, plus la relecture F39 en version rouge (4 sur 4 verts, témoins compris), sur la chaîne `pose m` + 540300 + 01-05 : 13 fichiers verts.

**(c)(d) — `pose-1218-n-essai` (58cd803f58) + 06-07.** 27 fichiers.
- Bancs du lot : `f49-bk1-zweiter-pglite` et `f44-ereignis-frist-pglite`.
- Bancs voisins :
  - garde et listes : `vertretung-pglite`, `wache1-jede-tabelle-sagt-ihre-klasse`, `v2/keine-paie`, `g6-inverse-gardes-1204-pglite`, `w4/migrationen-versionen-eindeutig` ;
  - dossier : `k1-zweiter`, `k1-zweiter-pglite` ;
  - chat V2 : `chat-ereignis-1219`, `chat-ereignis-503600-pglite` ;
  - n3 et q7 : `n3-q2-1213/12-krank-ausfall-pglite`, `7-ereignis-start-file`, `7-ereignis-start-pglite`, `q7-korrekturen-pglite`, `q7c-branches-1213-pglite` ;
  - zwillingRegler : `concept-reste-1213-pglite`, `q1-kapitel-1-1213`, `q6-ereignis-1213-pglite` ;
  - zwillingZustand : `ausfall-1213-pglite`, `ausfall-1213`, `echo-still-1216-pglite`, `ein-zustand-1213-2b`, `ein-zustand-1213-pglite`, `material-objekt-1213-pglite`, `material-objekt-730700-pglite` ;
  - surveillance : `ueberwachung-r8-pglite`.
- Relecture en version rouge :
  - F49 B K1 : 3 sur 3 verts ;
  - F44 : les 2 « BESOIN » et « ce qui marche déjà » sont verts ; le « constat » est rouge (prévu).
- **Deux rouges PRÉEXISTANTS** sur `pose-1218-n-essai`. Ils sont rouges aussi sans aucun patch (vérifié sur l'arbre nu), et le même test échoue avec et sans patch :
  - `n3-q2-1213/7-ereignis-start-pglite` ⑥ « refusé sous la clé AN… » : l'inverse de 730000 refuse (55000). Un corps qu'il a posé est redéfini plus tard, piste : 503600 redéfinit `zwilling_ereignis_profile` et `zwilling_ereignis_titel` ;
  - `zwillingRegler/concept-reste-1213-pglite` ① « additif, une seule fonction remplacée en sur-ensemble… ».
  - Le `grep` de l'arbre n ne montre que ces deux-là. Ils ne viennent pas de ces patchs. **BESOIN COMPTE 1** : les classer en pose n.

## BESOIN COMPTE 1

Appliquer les patchs dans l'ordre du tableau :
- 01 → 05 sur `pose-1218-m` + 540300 ;
- ou bien `pose-l/04l-05l` seuls, sur la prod (`f2434b4a77`, c'est-à-dire `pose-1217-l` + le hotfix iOS) ; puis `pose-l/07l` **sur décision du compte 1** (changement sans clé) ;
- 06 → 07 sur la pose n.

Ensuite, passer en `it` les attendus des bancs de relecture, et retirer les constats.
