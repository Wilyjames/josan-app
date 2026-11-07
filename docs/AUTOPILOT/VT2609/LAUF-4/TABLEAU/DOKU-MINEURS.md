# DOKU-MINEURS — lot B.doku (LAUF 4), mineurs Documents de l'audit AUDIT-dokumente (C.aud-doku)

Ordre : B 07.11 07:00Z (A x577, « traite tout »). Base : k3/deploy-t24d @ 8b38f205d. Relecteur : C.aud-doku, copie à A.

## État
- 07.11.2026 — D-3, réserve D-1 et réserve L-2 : bancs rouges, puis verts. Migrations NON posées : 20261107115200 (D-3), 20261108209900 (L-2 ; d'abord 20261107192610, refusé par A). Aucun JETON App.jsx.
- 07.11.2026 (2) — Bancs rejoués sur l'état commité : 115 fichiers (voisins de state:dokumentationen / EIGEN_SCHLUESSEL / eigen_spec / kv_tabellen_lesen / saveFile / sakrakanal / lnanfragen / app_state_ma_ich, plus droits-fuites/, anrufen/glocke-zwei-masken, audit-ln/, doku-d123/, doku-mineurs/). Résultat : 1899 verts, 24 skipped, et 3 rouges, conséquences directes du lot ; décors complétés (aucune assertion affaiblie) :
  - `lot-c/eigen-lesen-schnell` : la Welt porte une valeur pour chaque clé à spec, donc `state:dokumentationen` y est ajoutée ;
  - `umzug-u8/u8-ma-eigen` : `state:dokumentationen` rejoint `NUR_LESEN`, car le MA n'a pas de part ;
  - `perf-0311/datei-ablegen-einmal` ⑨ : le motif admet `nurIn: "state:ln"`, toujours 2 appels exigés.
  Les trois passent ensuite : 44/44.

## D-3 — les métadonnées de state:dokumentationen
- Constat : la ligne KV entière et `kv_tabellen_lesen` rendaient à 12 profils sans `lohn.betraege_lesen` le titre, le n°, le nom (fokus) et le dateiId des entrées avec montants. La table `public.dokumentationen` ne rendait rien.
- Correctif (20261107115200) : `app_state_lesematrix` réserve la ligne entière à `lohn.betraege_lesen` (administrator, geschaeftsfuehrung, lohn). Les autres profils Dispo lisent par `app_state_eigen_lesen` une part qui retire les entrées avec montants (`entfernen` + `wenn_eines` : `betraege:true`, ou Lohnbuch de variante vide). Ils écrivent par `app_state_eigen_schreiben` (« ganz ») : les entrées cachées sont remises depuis le serveur, et une entrée avec montants envoyée par eux est retirée. Le Mitarbeiter a une part vide (`ma: {}`). Aucune ligne de code SQL nouvelle : le moteur `entfernen` (20261027040820 / 20261103172000) suffit.
- Client : `src/lib/kvEigen.js`, `EIGEN_SCHLUESSEL` reçoit `state:dokumentationen`. La porte du magasin demande la part quand la ligne revient absente, et écarte la clé du chemin « tables ».
- Décision : pas de `lesen_mit`. Les 15 profils Dispo lisaient la ligne : 3 la lisent toujours entière, les 12 autres en lisent la part. Rien n'est ouvert ni fermé à un autre profil.
- Reste nommé : une entrée mitarbeiter/unternehmen d'avant R33, SANS champ `betraege`, n'est pas reconnue (un motif « contient » ne sait pas dire « absent ») ; son PDF reste jugé par `app_state_datei_urteil`. Une entrée cachée réécrite revient en fin de liste (l'archive se trie à l'écran).
- Banc : `src/__tests__/doku-mineurs/d3-dokuarchiv-metadaten-pglite.test.js` — 14 rouges avant, 30/30 verts après. Mutants 6/6 tués. Les 10 `it.fails` D-3 de `doku-d123/a3` repassent en `it` (verts).

## Réserve D-1 — binaire LN partagé avec une pièce non-LN
- Constat : le dédoublonnage de perf-0311 (`saveFile(…, { einmal: true })`, seuls appelants : `ln/hooks.js:85` et `:782`) reprenait l'id de N'IMPORTE QUELLE pièce lisible de même empreinte. La garde `lnFreigabeDateien` ne regarde que `state:ln`. Libérer le LN détruisait donc la pièce de l'Antrag, et libérer l'AU détruisait celle du LN.
- Correctif à la source, sans App.jsx : option `nurIn` de `saveFile` / `dateiAblegen` (`src/lib/files.js`). On ne reprend qu'une id que la clé nommée désigne déjà ; le lot de session (≤ 15 min) est séparé par `nurIn`. Les deux dépôts LN passent `nurIn: "state:ln"`. Un LN ne partage plus son binaire qu'avec un LN, et la garde D-1 devient complète.
- Banc : `src/__tests__/doku-mineurs/d1-ln-teilt-nur-mit-ln.test.js` — 3 rouges avant, 5/5 verts après. Mutants 5/5 tués. `doku-d123/a2` reste vert.

## Réserve L-2 — vue du canal SAKRA par nom (homonymes)
- Constat : `app_state_ma_sakrakanal_sicht` et `app_state_ma_lnanfragen_sicht` (20261107192600) reconnaissent la MA par l'id OU par le nom. Un message ou une réclamation adressé par id à une homonyme était aussi servi à l'autre, et un message envoyé par l'homonyme comptait comme « le sien ».
- Correctif (20261108209900) : `app_state_ma_ich_streng` — une cible qui porte une id se juge par l'id seule ; le nom ne sert qu'à une cible sans id. Les deux vues sont redéfinies depuis le texte de 192600 ; seul l'appel change. `app_state_ma_ich` reste tel quel pour ses autres appelants.
- Numéro : 20261108209900, sous-plage doku 20261108209900-209999 donnée par A (bus sfqn). Le premier numéro, 20261107192610, est refusé : 192600 et 192700 sont posées en prod, une pose entre les deux serait hors ordre. Le nouveau passe bien après 192600.
- Reste nommé : une cible sans id et de même nom reste servie aux deux homonymes.
- Banc : `src/__tests__/doku-mineurs/l2-homonym-kanal-pglite.test.js` — 2 rouges avant, 3/3 verts après. Mutants 4/4 tués. `audit-ln/` (31) reste vert.
- 07.11.2026 (3) — Renumérotation L-2 en 20261108209900. Rejoué : 28 fichiers (voisins sakrakanal / lnanfragen / app_state_ma_ich / app_state_ma_projektion, audit-ln/, doku-mineurs/, registres) : 637 verts, 1 rouge. Le rouge, `w4/w4-reihenfolge-31-32` (« même catalogue »), était vert sur la base 8b38f205d : ce banc pose `NACH_32` (dont 20261107192*) en dernier, donc 192600 écrasait 209900. Comme en prod, la sous-plage `202611082099` rejoint `NACH_32` ; il est ensuite vert (6/6 avec l2).

- 07.11.2026 (4) — VERDICT C.aud-doku 20261107T081719Z sur 8d964243f : D-3, réserve D-1 et réserve L-2 ACCEPTÉS. Réserve de C sur perf-0311 ⑨, levée : le motif EXIGE maintenant `nurIn: "state:ln"` (2 appels) ; un mutant (un appel sans nurIn) le fait rougir.
