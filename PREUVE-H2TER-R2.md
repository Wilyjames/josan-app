# PREUVE-H2TER-R2 — relecture adverse de coord/h2-ter-r2 (dee25a753) et de coord/h2-bis-t8m (c72bc5ab0)

Deux verdicts séparés, comme demandé.

| branche | tête | verdict |
|---|---|---|
| coord/h2-ter-r2 | dee25a753 | **ACCEPTÉ** (2 mineurs) |
| coord/h2-bis-t8m | c72bc5ab0 | **ACCEPTÉ** (1 mineur) |

- Les deux branches se fusionnent sans aucun conflit : `merge-tree origin/coord/h2-ter-r2 c72bc5ab0` → 0.
- L'arbre fusionné (commit local 3903e362b, jamais poussé) passe :
  - les 22 fichiers h2bis, h2ter et r34 ;
  - ESLint sur tous les fichiers .js/.jsx/.mjs changés depuis 6d095f76b : une seule erreur, storage.js:437, préexistante (déjà notée au T7) ;
  - les invariants : App.jsx 22520 · roles.js 1901 · styles.js 21440.

Modèle : claude-opus-5-5. La clause 548 est levée, Wortlaut 559 (coord/wortlaut-559, 691332790), « ordre de Wilfrid du 06.11.2026 ».

---

## A. coord/h2-ter-r2 — 6d095f76b..dee25a753 — ACCEPTÉ

### Identité
- La branche est en avance rapide depuis 6d095f76b et compte 9 commits :
  - 7 cherry-picks `-x` de coord/h2-ter ;
  - 840c57de1 (kraftstoff ③) ;
  - dee25a753 (recette).
- La source **coord/h2-ter = 9bc673c2f est intacte** (non déplacée).
- Invariants : App.jsx 22520 · roles.js 1901 · styles.js 21440.

### Cherry-pick complet, au patch-id près
| r2 | source | patch-id src | patch-id r2 |
|---|---|---|---|
| a2ef92409 | 350bfaf31 | d2896cb17f30 | **=** |
| 58ec82176 | 8d44c6275 | 6899814ca626 | 14d5fdec5e68 (conflit 3945, voir plus bas) |
| c94abdd7b | 051babc72 | 7779400857cf | **=** |
| 809e6854b | 21123ca48 | bb4ce37b26a9 | **=** |
| 79f421007 | 3af781433 | d26dac9f5eff | **=** |
| d78e7df15 | 82c83a20b | ba33454d4961 | **=** |
| b3cc59561 | 9bc673c2f | 0339ef4609ca | **=** |

- La liste des sources est la totalité de `4aeeb0f2c..origin/coord/h2-ter` (7 commits) : aucun ne manque.
- **58ec82176**, vérifié par `git merge-file` à 3 voies (ours = 58ec82176^, base = 8d44c6275^, theirs = 8d44c6275) :
  - **h2bis-tour6.test.js** : résultat identique au cherry-pick.
  - **ausstandDatei.js** : identique, sauf le commentaire d'en-tête (« `pruefenUndSenden`, module statique »).
  - **App.jsx:3945** : le seul conflit. Il est résolu par la ligne du T8 plus `<>`, exactement l'insertion de la source, sans rien d'autre (diff caractère par caractère).
  - **App.jsx:3947** : l'insertion de la source (`<button … fuss-pruefen>` « Prüfen & senden » et `</>}`) est reprise. La seule différence est `import("../lib/ausstandDatei.js").then(m=>m.pruefenUndSenden(x.key))` → `const m=ausstandDatei;m.pruefenUndSenden(x.key)`.
    - `pruefenUndSenden` est `async` (ausstandDatei.js:57), donc un rejet reste attrapé par le `.catch`. La sémantique est conservée.

### Plus aucun import() pour ausstandDatei
- `grep` sur `src` hors bancs : 0.
- `vite build` : 0 ; 32 INEFFECTIVE_DYNAMIC_IMPORT, aucun pour ausstandDatei ; aucun chunk `ausstandDatei-*`.
- `h2bis-tour8-sw` (build de prod, vrai SW, réseau coupé) : **3/3 verts** sur dee25a753.
- Mutant R2 (3947 remis en `import()`) : tué par h2bis-tour7.

### G.anmelden (840c57de1) — additif, aucun banc affaibli
- `_pglite-rest.js` :
  - `G` gagne `authHoerer: []` et `anmelden(id)`, qui pose `G.sub` et annonce `SIGNED_IN` aux écouteurs ;
  - `onAuthStateChange` enregistre en plus son écouteur ; `INITIAL_SESSION` est inchangé.
  - Sans appel à `anmelden`, rien ne change.
- r34 ③ : `G.sub = KS` → `G.anmelden(KS)`. **Aucune assertion retirée** : les 2 lignes `-` du commit sont celles remplacées.
- r34 :

| point | r34 |
|---|---|
| 6d095f76b | 4/4 |
| b3cc59561 (h2-ter sans ③) | **1 rouge / 4** |
| dee25a753 | 4/4 |

- Mutant R3 (`anmelden` sans l'annonce `SIGNED_IN`) : tué par r34.
- **Monde pglite** (58 bancs importent `_pglite-rest.js`), joués un à un sur dee25a753 :
  - **arrêté sur la RÈGLE VITESSE** du coordinateur (message de 19:52 UTC), avec 16 bancs joués : **15 verts**, 1 au-delà de 400 s ;
  - celui-là est `umzug-d7/d7-schreib-zeile-pglite`, sous la charge des mutants et des builds parallèles : délai dépassé, pas un rouge constaté ;
  - les 42 autres n'ont pas été joués : c'est la suite du train.
  - La déclaration du lot (« 56/58, 2 rouges préexistants ») n'est donc vérifiée que pour les 2 rouges (voir plus bas) et pour ces 15.
- Les autres bancs changés par h2-ter sont repris à l'identique (patch-id =) :
  - agenten-reparatur-r24 ⑦ : « repart pour qui que ce soit » → « ne part pas seule ; Prüfen & senden la relâche » ;
  - h2bis-3 et tour6 : l'entrée est signée et l'épingle suit 8a.
  - Ce sont des changements de CONTRAT voulus par le plan accepté (gate-sweep §13.8, points 1, 3 et 8a), pas des affaiblissements : chaque attente retirée est remplacée par une attente plus stricte.

### Les 2 rouges déclarés préexistants — confirmé
| banc | 6d095f76b | dee25a753 | test rouge |
|---|---|---|---|
| umzug/d9-plan-week-pglite | 1 rouge / 14 | 1 rouge / 14 | « Quelltext : planung.js ruft die Kopie nur ohne Server-Kopie… » |
| lot-a-planung/zwei-planer-pglite | 1 rouge / 10 | 1 rouge / 10 | « Quelltext : planung.js ne copie la semaine que sans copie serveur… » (`'_d9PlanRpc(supabase, {'` absent) |

Ce sont des épingles de source sur planung.js, que ni h2-ter ni r2 ne touchent.

### Recette RAPPORTS/H2-TER/RECETTE-TRAIN-SIM5.md — juste
- Elle garde la version de a1f95e4a4 de `sim5-t6u-cascade-16-le-refus-se-propage.test.js`.
- Version de a1f95e4a4 posée sur dee25a753 : **9/9 verts**.
- coord/design porte le MÊME blob (b19cd7291) que a1f95e4a4 : la recette vaut aussi contre design.
- Elle ne cite que 6d095f76b et 840c57de1. Je l'ai vérifiée sur la tête r2.

### merge-tree (dee25a753)
| contre | sortie | conflits | hors artefacts engendrés |
|---|---|---|---|
| a1f95e4a4 (prod) | 1 | 19 | sim5-t6u (recette) |
| 78c7a3e0d | 1 | 14 | aucun |
| origin/coord/lenteur (4940c13b4) | 1 | 17 | aucun |
| origin/coord/design (ae0eed837) | 1 | 19 | sim5-t6u (même recette, même blob) |
| origin/v2-socle | 1 | — | aucun hors LAUF-4 |

`ANKER-APP-A-POSER.md` apparaît dans les conflits. C'est une EXTRACTION engendrée par `scripts/v10/lauf4/leser-anker-poser.mjs` (en-tête du fichier), donc un artefact.

### Rouges sur la base, verts sur la tête
- Les 3 fichiers h2ter :

| | 6d095f76b | dee25a753 |
|---|---|---|
| h2ter-8-pruefen-online | 5 rouges / 6 | 6/6 |
| h2ter-file-comptes | 9 rouges / 11 | 11/11 |
| h2ter-teil-353 | 4 rouges / 5 | 5/5 |

- Bancs (un à un, TZ=Europe/Berlin) : 18 h2bis (hors -sw), 3 h2ter, vt10f-g8, agenten-reparatur-r24 et axe-r24-a2 → **24/24 verts**. h2bis-tour8-sw : 3/3.
- Portes :
  - `liens.mjs --plan --controle` → 0 (7820 gestes, 4834 liens ouverts) ;
  - `refus-motif-leer.mjs` → 0 (0 violation).
- ESLint, fichiers .js changés depuis 6d095f76b : 1 erreur, storage.js:437, **préexistante** (T7).

### Mutants (r2)
| mutant | changement | résultat |
|---|---|---|
| R1 | 3947 : `.catch(()=>sagen(tt("nicht gesendet"),"err"))` → `.catch(()=>{})` | **survit** |
| R2 | 3947 remis en `import()` | tué (h2bis-tour7) |
| R3 | `G.anmelden` sans `SIGNED_IN` | tué (r34) |
| R4 | 3947 : succès et échec sans `"err"` | **survit** |

Joués contre les 3 h2ter, les 18 h2bis et r34.

### Mineurs (r2)
**r2-mi-1 · « Prüfen & senden » du tiroir : son catch n'est gardé par aucun banc.** Ligne : `App.jsx:3947`.
- Les mutants R1 (catch muet) et R4 (échec sans « err ») passent les 22 fichiers.
- Ce défaut vient de la source h2-ter 8d44c6275 (même catch sous `import()`), il n'est pas introduit par r2.
- Scénario : `pruefenUndSenden` rejette (exception dans `ausstandSenden`). Avec R1, le bureau ne dirait rien, et rien ne le détecterait.

**r2-mi-2 · la recette ne nomme pas la tête qu'elle couvre.** Fichier : `RECETTE-TRAIN-SIM5.md`.
- Elle cite `a1f95e4a4 6d095f76b` et `a1f95e4a4 840c57de1`, pas dee25a753, coord/design ni coord/lenteur.
- Le fond est juste (vérifié ci-dessus). Il suffirait d'ajouter « vaut pour dee25a753 et coord/design (même blob b19cd7291) ».

---

## B. coord/h2-bis-t8m — 6d095f76b..c72bc5ab0 — ACCEPTÉ

### Identité
- La branche est en avance rapide depuis 6d095f76b : un commit, c72bc5ab0.
- `git diff 6d095f76b c72bc5ab0 | git patch-id --stable` → **a4f923fb67ade820d6fbc4b79bd4d188f3b6af05**, conforme.
- Fichiers touchés : ausstandDatei.js, h2bis-tour7.test.js, h2bis-tour8.test.js et RAPPORTS/H2-BIS-T8M/PHRASES.md.
- App.jsx et OfflineLeiste.jsx ne sont pas touchés. Invariants inchangés.

### mi-T8-1 · ESLint — CORRIGÉ
- h2bis-tour7.test.js:13 : `readdirSync, statSync` sont retirés.
- `npx eslint` sur h2bis-tour7, h2bis-tour8, ausstandDatei.js, OfflineLeiste.jsx et App.jsx → **0 erreur**.

### mi-T8-3 · la phrase juste, dans le bandeau ET dans le tiroir — CORRIGÉ
- La correction est dans la lib, donc commune aux deux écrans.
  - `dateiSichernUndBehalten` attrape l'exception de `kollegenVersionBehalten` et remplace le `fehler` d'un refus rendu.
  - Les deux donnent `GESICHERT_NICHTS_VERWORFEN` = « Deine Version ist als Datei gesichert — nichts wurde verworfen ».
  - Les deux écrans la reçoivent par `gestenMeldung` → `tt(r.fehler)`.
- `abgebrochen` (boîte refermée) reste muet.
- La phrase est déclarée dans RAPPORTS/H2-BIS-T8M/PHRASES.md, à reporter dans H2-TER/PHRASES.md à la jonction.
- **Bandeau**, build de prod du harnais (vrai OfflineLeiste et FrageHost, vrai sw.js), réseau coupé :
  - le fichier part (dl=1), puis une panne UNIQUE est forcée dans `ausstandVerwerfen` (`sonde-t8/echec-datei-1x.mjs`) ;
  - c72bc5ab0 : « **Deine Version ist als Datei gesichert — nichts wurde verworfen** », la saisie reste en file ;
  - 6d095f76b : « Datei konnte nicht gesichert werden — nichts wurde verworfen » (rouge).
  - « Kollege », panne unique : « Nichts wurde verworfen » sur les deux.
- **Tiroir**, poignée réelle d'App.jsx:3945, ma sonde `sonde-t8/sonde-t8m.test.js` :
  - T1h (a) : refus rendu, le Papierkorb refuse l'écriture (quota) ;
  - T1h (b) : exception dans `ausstandVerwerfen` ;
  - dans les deux cas : fichier parti, saisie en file, `sagen(« Deine Version ist als Datei gesichert — nichts wurde verworfen », "err")`.
  - c72bc5ab0 : **12/12** ; 6d095f76b : 1 rouge / 12 (T1h).
- Banc du lot, nouveaux tests de h2bis-tour8 (mi-T8-3 ×3 et mi-T8-4), joués sur 6d095f76b : 2 rouges / 8.
  - Ce sont les 2 tests de mi-T8-3.
  - Le témoin `abgebrochen` et l'épingle de mi-T8-4 gardent du code déjà présent : verts aussi sur la base, ce qui est attendu.

### mi-T8-4 · M8f meurt — CORRIGÉ
- M8f (`zuGrossGeste(x.key, "datei").catch(() => setMeldung(tt(DATEI_FEHLER)))` → `.catch(() => {})`) est **tué** par h2bis-tour8 sur c72bc5ab0.
- h2bis (18 fichiers, hors -sw) sur c72bc5ab0 : 18/18 verts.

### Aucun conflit avec h2-ter-r2
- `git merge-tree --write-tree origin/coord/h2-ter-r2 c72bc5ab0` → **0**.
- L'arbre fusionné passe 22/22 (h2bis, h2ter et r34). ESLint n'y relève que storage.js:437, préexistant.

### Mineur (t8m)
**t8m-mi-1 · la cause précise d'un refus est remplacée par la phrase générique.** Ligne : `ausstandDatei.js` (`return r && !r.ok ? { ...r, fehler: GESICHERT_NICHTS_VERWORFEN } : r`).
- Après le fichier, « Kein Platz im Papierkorb — der Eintrag bleibt in der Warteschlange », « Dieser Eintrag gehört einem anderen Konto » et « Verlauf nicht erreichbar… » deviennent tous « Deine Version ist als Datei gesichert — nichts wurde verworfen ».
- La phrase est juste mais perd le pourquoi. `ursache` est gardé dans `r` (spread), mais il n'est pas montré.
- Piste : `GESICHERT_NICHTS_VERWORFEN + " · " + tt(r.fehler)`, ou garder la phrase précise quand elle existe.

### Remarque, non comptée
Si la panne PERSISTE (la sonde laisse `Set.has` cassé), c'est le recomptage d'après-geste du bandeau qui jette (`zuGrossGeste`, après le retour de la lib), et son catch dit DATEI_FEHLER. C'est un artefact de la sonde : le cas réel est une panne unique, et il est juste.

---

## Hygiène
- Aucune connexion à la prod ni au staging. Les sondes de navigateur coupent tout hôte hors 127.0.0.1.
- Worktrees jetables dans le scratchpad, node_modules en lien symbolique, builds sous /dev/shm.
- La fusion r2 × t8m (3903e362b) est un commit LOCAL, jamais poussé.
- Aucune branche de lot ni coord/h2-ter modifiée. Pas de stash, pas de force-push.
