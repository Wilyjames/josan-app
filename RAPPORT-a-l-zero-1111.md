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

## Bancs
- src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js : rouge 1/23 → vert 23/23
- src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js : rouge 1/4 → vert 4/4
- src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx : rouge 2/11. Il reste rouge chez moi, car la cause est hors poste (FAUTEs ci-dessus).

## Migrations
Aucune.

## POINT D'ARRÊT
Tranches 1-2 vertes et poussées (8588dedc71). La tranche 3 est rendue en FAUTE à M1 (material, kraftstoff). Poste fini, sauf nouvel ordre de A.chef-lib.
