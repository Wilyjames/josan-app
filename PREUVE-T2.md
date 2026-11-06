# PREUVE-T2 — contre-relecture adverse LAUF 4, lot okt : ist-maid T2, R7, n5 (06.11.2026)

Têtes relues après `git fetch origin` ; elles sont conformes au brief.

| Lot | Base → tête | patch-id --stable annoncé | mesuré |
|---|---|---|---|
| A coord/ist-maid | 674b44a8f → 9a569fb18 | 420344985e09d532607e92d41008d261a4fe28a7 | identique ✔ |
| B coord/ist-maid-r7 | 2014e9bf2 → cf78989ec | 461cd34be0d66334a893df5c7410c523569fb165 | identique ✔ |
| B' note de jeu | cf78989ec → c5063af5a | — | 3d0d61ebbc0c… |
| B'' retour arrière (coord/ist-maid-r7-rueck) | cf78989ec → def294170 | — | 6c855006a0f5… |
| C coord/okt-umschluesseln | 0aab5393e → 02ac8ab35 | — | 933a65126b62… |

App.jsx sous jeton (A) : seules les lignes :490 (import) et :2050 (`setIst` → `istSetzerWert`) changent.

## VERDICTS

- **A : ACCEPTÉ.** M1, M2, m3 et m4 sont levés. Il reste trois mineurs (A-1 à A-3).
- **B : ACCEPTÉ.** mB2 et mB11 sont fermés, les copies sont identiques et le verrou est posé. Le retour arrière et la note de jeu portent deux mineurs (B-1, B-2).
- **C : ACCEPTÉ.** n5-1 et n5-2 sont corrigés, sans régression.

Aucun bloquant, aucun majeur.

## A — ist-maid (9a569fb18)

### Bancs
- Tête : 4 fichiers, **38/38 verts**.
- Base 674b44a8f + bancs de la tête : **12 rouges** sur 38 (M1 ⑦ ⑧ ⑧bis, M2 ×3, ③, App.jsx, ②bis, ⑤, S029-1).

### Sondes du relecteur (sondes-t2/, rejouées sur la tête et sur la base)
- `sonde-karte` (8) et `sonde-schreiber` (6) : **14/14 verts sur la tête**, **7 rouges sur la base**.
- M1 :
  - la cellule passe de A à B → B, y compris sous forme empaquetée, en updater fonctionnel, et A→B→A au serveur ;
  - une substitution posée après la saisie (P1) → abMaId ;
  - abgerechnet sans abMaId → aucun maId, sans repli sur celui de gemeldet ;
  - une cellule présente sans maId (`""`, `null`, ou seulement des espaces U+3000/NBSP) → aucun maId, et le maId traîné est retiré ;
  - une semaine absente → le maId nommé, sinon l'ancien, sinon rien ;
  - homonymie (deux « Anna » avec des ids différents, y compris des cases croisées) → chaque case reçoit l'id de SA cellule ;
  - une clé hors bornes ou une valeur `null` → la carte revient `===`.
- M2 :
  - `istSetzerWert(…, {durchTor:false})` rend `v` tel quel (`===`), et `zbWochen` est appelée **0 fois**, aussi bien pour une valeur que pour une fonction ;
  - une carte inchangée sans opt → 0 lecture ;
  - App.jsx:2993 est le seul appel `durchTor:false` de `setIst` (useDemo).
- m3 :
  - fuzz `fuzz-m3.mjs` sur PGlite (encodage UTF8) : **3 110 chaînes, 0 écart** entre `clean` et l'expression SQL, et **0 écart** entre `r7NameNorm` et `lower(...)` ;
  - le fuzz couvre tab, \n, \v, \f, \r, espace, NBSP, U+1680, U+2000–200A, U+2028/2029, U+202F, U+205F, U+3000, U+FEFF, ainsi que les sosies non-espaces U+0085, U+180E, U+200B/C/D, U+2060 et U+00AD ;
  - les 11 occurrences de la classe SQL sont octet pour octet identiques (`od`) ;
  - témoin : l'ancienne `btrim(E'\tAnna ')` rendait `"\tAnna "`.
- m4 : la justification tient pour la branche « cellule » : l'écrivain recopie le maId de la cellule, la même source que `kvs_ist_person`, donc il ne crée aucun lien nouveau. Elle ne couvre pas la branche « maId nommé » (voir A-2).

### Mutants du relecteur (sondes-t2/mutants-a.mjs) : 12 posés, 11 tués par les bancs du lot
Les mutants tués, chacun aussi par un banc fonctionnel et pas seulement par l'empreinte ⑤ :
- repli sur le maId traîné (carte, puis serveur) ;
- `durchTor:false` ignoré ;
- semaines lues d'avance ;
- U+3000 et U+FEFF retirés du SQL ;
- une semaine absente traitée comme une cellule vide ;
- l'ancien maId oublié quand la semaine est absente ;
- une case inchangée réécrite ;
- `r7NameNorm` en trim() seul ;
- l'appelant qui gagne sur la cellule.

**Survivant a12** : `return vorher || genannt` au lieu de `genannt || vorher` (semaine absente). Ma sonde T6 le tue. C'est un trou de banc → A-1.

### Mineurs A
- **A-1 (banc)** `src/modules/zeitbefund/repository.js:1397`. Aucun banc du lot ne pose à la fois un maId nommé ET un ancien maId sur une semaine absente : ⑤ n'a pas d'ancien, ⑨ n'a pas de nommé. Scénario : la semaine sort du magasin, puis le Lohn réécrit avec `person.maId = X` sur une case qui portait Y. Le mutant garde Y et aucun banc ne rougit. À ajouter : la sonde T6.
- **A-2 (m4, latent)** `repository.js:1396-1397` et `istMaId.js:102`. Dans la branche « maId nommé », un maId de l'appelant est écrit sans relire la fiche (cellule sans maId avec un maId neuf, ou semaine absente). Le serveur préfère le maId de la case à la cellule : un maId faux attribuerait donc l'heure à quelqu'un d'autre. Aujourd'hui, aucun appelant n'en passe : `ortAus` (einbindung.js:107) et adapter.js:154 posent `maId: null`. La seule exception est App.jsx:20612, `me.id`, la personne connectée sur sa propre case. Le risque est latent, il n'existe aucun chemin actif.
- **A-3 (observation m3)** La parité de `lower()` n'est mesurée que sous PGlite. Avec une collation `C`, `lower()` en prod ne replie que l'ASCII : « Ölmann » ≠ « ölmann » côté SQL, alors que le JS replie. C'est préexistant et hors du périmètre des espaces. À vérifier par `show lc_ctype` avant P1 (lecture seule, côté coordination).

## B — R7 (cf78989ec), note (c5063af5a), retour (def294170)

### Bancs et copies
- Tête : **11/11 verts**.
- Base 2014e9bf2 + banc de la tête : **1 rouge** (⑥, copies désynchronisées). mB2 et mB11 passent sur la base, ce qui est attendu : c'étaient des trous de banc, pas des défauts de code. Le code de l'outil est inchangé entre 2014e9bf2 et cf78989ec.
- Copies A ↔ B, blobs git identiques :

  | Fichier | Blob |
  |---|---|
  | istMaId.js | 72d68bb61dcb |
  | r7IstMaId.js | b23332762620 |
  | r7-comptage SQL | 8299f016a9bb |
  | format.js | eca0eedfeee3 |

- **mB2 TUÉ** : la lecture brute de `--akteur` à la place de `akteurArg` fait tomber ②, qui vérifie le motif et l'absence de toute requête.
- **mB11 TUÉ** : le contrôle de version de la relecture neutralisé fait tomber ⑪.
- kurzId (`r7-ist-maid.mjs:40`) imprime les 8 premiers caractères du maId. Les maId naissent de `uid()`, soit 7 caractères base36 (format.js:323, mitarbeiterAnlegen.js:50), ou d'un id fixe. L'outil n'imprime que des clés de case (`<weekTag>_bi_d_pi`) et des comptes : jamais de nom ni d'e-mail.
- Verrou : `REPARATUR_FREIGEGEBEN = false` (_rahmen.mjs:23) sur cf78989ec, c5063af5a et def294170. `freigabe` n'est pas accessible depuis la CLI.

### Retour arrière (def294170)
- **13/13 verts**. Le geste passe derrière le verrou et derrière `akteurArg` : le refus tombe avant le branchement `zurueck`.
- Il ne retire que les cases de `faelle` qui portent ENCORE le maId posé. Les autres sont laissées et dites (`anders`, `weg`). La valeur de la photo n'est jamais réécrite.
- Mutants : **8 posés, 6 tués**. Les 2 survivants sont **équivalents** :
  - z2 : la seconde garde de `r7RueckAnwenden` est redondante, car elle porte sur le même instantané que le plan ;
  - z8 : il ne change que l'étiquette weg/anders.

### Mineurs B
- **B-1** `scripts/reparatur/r7-ist-maid.mjs` (def294170), `r7RueckPlan`. Une case que l'app a RÉÉCRITE après R7 avec le MÊME maId est retirée. Depuis A, l'écrivain repose le maId de la cellule à chaque saisie, ce qui rend ce cas probable.
  - Scénario : R7 pose id-a sur K, puis le Lohn corrige l'heure de K (nouveaux von/bis/ts, maId id-a reposé par l'app), puis le retour. `{"zurueck":[K]}` : le lien posé par l'app est perdu (sonde-rueck.mjs).
  - Correctif : ne retirer que si la case, maId ôté, est égale à `photo.value[K]` ; sinon `anders`.
  - Portée faible : si la cellule est fausse, l'app reposerait le même id. Le défaut est de dire « posé par R7 » pour un lien posé par l'app.
- **B-2 (note)** `docs/IST-MAID/R7-NOTE-DE-JEU.md` (c5063af5a) :
  - §5 affirme « R7 n'a pas encore ce geste » alors que coord/ist-maid-r7-rueck le livre. À mettre à jour au moment de la pose commune.
  - §0.4 promet `--testkonto-erlaubt` « staging seulement ; jamais en prod », mais `akteurPruefen` (_rahmen.mjs:148-156) ne regarde pas le monde : la règle est de procédure, pas de code. Cela vaut pour R1 à R7.

## C — okt-umschluesseln (02ac8ab35)
- Tête : **198/198 verts** sur les 16 fichiers de banc qui touchent woche-ersetzen.
- Base 0aab5393e + banc de la tête : n5-2 **rouge** ; n5-1 vert, ce qui est attendu (trou de banc, code juste).
- Mutants : **9/9 tués**.
  - n5-1 : Y13 (retour interrompu non tracé), Y14 (retour partiel tracé complet) et Y14b (trace de toutes les clés prévues) sont tués.
  - n5-2, seuil : `>=`, qui donnerait une fausse alerte sur v+1, est tué par un banc existant ; `+2` est tué.
  - n5-2, refus : l'alerte sans refus, `--probe` non bloqué, le drapeau ignoré et l'ATTENTION muette sont tués.
- Toutes les photos qui alimentent `--wiederherstellen` portent `version` : woche-ersetzen:581-586, woche-leeren:291, kw41/kw42. Le cas `NaN`, qui rendrait l'alerte muette, n'existe donc pas.
- `tabellenNachziehen`, hors du `try` de la boucle, a sa propre garde (try/catch interne) : aucune écriture sans trace.
- Verrous : `ANWENDEN_FREIGEGEBEN = false` et `LEEREN_FREIGEGEBEN = false`.

## Portes, build, invariants
Mesurés sur 9a569fb18, cf78989ec, def294170 et 02ac8ab35 :
- `liens.mjs --plan --controle` → rc 0 ;
- `refus-motif-leer.mjs` → rc 0 ;
- ESLint sur les fichiers des lots → 0 ;
- `vite build` → rc 0 ;
- App.jsx **22520**, roles.js **1901**, styles.js **21440**.

`git merge-tree --write-tree` : **0 conflit**.
- 9a569fb18, cf78989ec et 02ac8ab35, chacun contre a1f95e4a4, 78c7a3e0d, coord/droits-fuites (d5019bcb0) et coord/hotfix-schicht (44bf4ae53) ;
- c5063af5a et def294170 contre les mêmes, plus A et C ;
- A×B, A×C, B×C, ainsi que note×retour.

Aucune connexion prod ni staging. Aucune donnée personnelle : noms et ids sont inventés. Aucune branche de lot n'a été modifiée : pas de stash, pas de force-push, pas de PR ni de commentaire. Les worktrees jetables ont été supprimés.
