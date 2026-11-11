# RAPPORT a/l-zero-1111 (A.l-zero) — rouges de la PROD, cause dans src/lib ou dans datencenter

Base : prod @ce9a01c266 (express 31q). EXPRESS : pas de fusion des trains 32b/33.
Inventaire : docs/inventaire-zero/32b-banc-entier.md (origin/a/inventaire-zero-32b-1111).

## Fait

### 1 · n339 ⑮bis « chaque jet de window.storage doit porter son statut : expected 27 to be 26 »
- Cause : la 27e porte de window.storage est `schluesselPraefix` (src/supabase.js, l-supakv 10, 2c6713707a, S-INDEX-16).
  Elle jette DÉJÀ avec son statut (`else throw mitStatus(error, status)`). Le repli « porte absente » (PGRST202 / 42883 / 404) bascule sur getPraefix.
  Aucun `throw error;` nu dans supabase.js : la règle de la clause (nu = 0) tient.
- Le banc dit lui-même : « CETTE CLAUSE NE GARDE PAS LE NOMBRE DE PORTES, elle garde que CHACUNE porte son statut ». Le compte suit les portes, porte par porte. Ce n'est pas une borne de seuil.
  Toutes les portes précédentes ont fait monter ce compte avec leur clause (23 → 26).
- Correction : la clause porte sa 27e porte, nommée et datée (26 → 27). Aucune assertion retirée. supabase.js n'est pas touché.

### 2 · s-index-16-migration-pglite « le plan prend l'index des motifs (pas de Seq Scan) »
- Vrai Postgres 16 local (initdb jetable, pas la prod), app_state à 20 000 clés + 30 de la famille, ANALYZE.
  Avec auto_explain sur le corps de `app_state_praefix_schluessel` (plan générique, paramètres $1/$2), on lit :
  `Bitmap Index Scan on app_state_key_prefix_idx · Index Cond: ((key ~>=~ $1) AND (key ~<~ ($1 || chr(1114111))))`.
  **La fonction est correcte. Aucune migration.**
- Cause du rouge : le banc faisait son EXPLAIN sur une table de 5 lignes sans statistiques. Sur une page, le Seq Scan est le bon plan : le banc mesurait l'optimiseur sur du vide.
- Correction du banc, dans une transaction annulée : 20 000 clés hors famille, ANALYZE, `plan_cache_mode = force_generic_plan`.
  Il lit deux plans : la requête littérale et le corps de la fonction préparé avec paramètres. Chacun doit nommer app_state_key_prefix_idx, et aucun ne doit contenir « Seq Scan on app_state ».
  L'assertion est gardée, et une assertion est ajoutée.

### 3 · agenten-responsive-planung (a) et (b) — aucune cause dans datencenter
- (a) : `src/modules/material/components/MaterialWocheRecap.jsx:149/216/241`, trois `<table className="tbl">` dans `.tbl-wrap` sans `.table-scroll`.
- (b) : `src/modules/kraftstoff/components/KraftstoffAusgabeRueckgabe.jsx:23/38/72/76` (minWidth 0/150/200, minHeight 0) et `KraftstoffMaEingang.jsx:60` (minHeight 0).
- Aucun composant de datencenter n'est en faute. Les fichiers fautifs ne sont pas à moi, d'où :
  - FAUTE → M1.c-material (bus 20261111T181549Z-A_l-zero-M1_c-material-uw6b)
  - FAUTE → M1.c-kraft (bus 20261111T181551Z-A_l-zero-M1_c-kraft-fxo8)

### Fusion : train 32b EN PROD @59df7dbdb8 (merge e9aa262568)
n339 et s-index-16 restent verts après la fusion.

### 4 · verwaltung-persistenz ③ (citation de storage.js)
- Comportement d'abord. pr-dispo-c-08 ② restait VERT sans la garde : à l'écriture, la version revient de zuletztBekannt, donc ce banc ne protégeait rien.
- Banc neuf src/lib/__tests__/l-zero-geste-version-bleibt-bei-gefallener-relesung.test.js : ① pendant un geste sSeriell, une relecture d'écran tombée laisse la version du geste lisible (gelesenVersion → { da: true, v: 1 }) ; ② hors geste, la même chute gare la version (null).
  Mutation (garde `if(!fremdImGeste)` retirée de storage.js:492) : ① ROUGE (null). Garde remise : vert. Le contrat est voulu, et il est désormais tenu par un banc.
- Transposition : la signature est lue par regex `sGet\(rohKey,fb(,[a-z]+)*\)\{`, le littéral devient celui du code `if(!fremdImGeste)versionen.parken=key;if(!fremdImGeste)versionen.delete(key);`. M2 citait un texte un peu différent (sans la première garde) : c'est le code réel qui fait foi. 10/10.

### 5 · lohn r02 « SAIN » (citation de storage.js:545)
- gesteZurueck est synchrone. `echt = teil.map(echteKey)` et `fremde = echt.map(gesteFremd)` ont la même longueur, `gesten` est une Map du module : il ne rejette pas.
- Banc ③ (même fichier, réseau + 401, hors geste et dans un geste) : sGetViele résout, la porte groupée est bien prise. Mutation `gesteZurueck(echt,undefined)` : 2 ROUGES. Remis : vert.
- Transposition : le littéral nouveau, plus la citation du corps de gesteZurueck (ce qui le rend sûr). 11/11.

### 6 · P100-06 chunkFehlerArt (BLOQUANT)
- hartNeuLaden 7d72ceb85a : déjà en prod (fondu par 32b), `cherry-pick -n` vide. Il n'y avait rien à poser.
- chunkFehler.js : seulement la part 402e01dfec (A.l-perf), `git checkout 402e01dfec -- src/lib/chunkFehler.js`. Relue : règle pure, "offline" | "veraltet" | "fehler".
- Banc src/__tests__/parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.test.js (ex-.rouge de a/parcours-100-1111, seul l'en-tête « ROUGE VOULU » est changé) : 3/3.

### 7 · P100-10 globalSuche
- `SCHIRM_STICHWORTE` (dokumente : Papierkorb / gelöscht / wiederherstellen ; konto : Profil / Einstellungen / Passwort / Benachrichtigungen) entre dans le `hay` des écrans. Le verrou `allow` est inchangé.
- Banc src/__tests__/parcours-100-1111/p100-suche-findet-papierkorb-und-konto.test.js (ex-.rouge) : 4/4. Les bancs de recherche voisins restent verts.

## Bancs
- src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js : rouge 1/23 → vert 23/23
- src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js : rouge 1/4 → vert 4/4
- src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx : rouge 2/11. Il reste rouge chez moi, car la cause est hors poste (FAUTEs ci-dessus).

## Migrations
Aucune.

## POINT D'ARRÊT
Tranches 1-7 faites (tête fae284ab97 + RAPPORT). La tranche 3 est en FAUTE et corrigée par M1. Il reste la série large et le RENDU express.
