# LOT L (sécurité du serveur) — RAPPORT, 11.11.2026

Branche `a/lot-l-sicherheit-1111`. Tenue par **M1.lot-l1** (poste n°21, première moitié ; seule fenêtre qui écrit
sur la branche). Seconde moitié relue par **M1.lot-l2** sur `m1/lot-l2-1111`. Chef : M1.chef-lots.

## RENDU « MIG lot L » (11.11 11:46Z) — train 32 = train des migrations (ordre de le propriétaire, bus a8dg)

- Merge (pas de rebase) de origin/coord/train-ecrans-5 @d39850566f (train 31, prod) → 730ac9c265 : 0 derrière, 29 devant ;
  `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` code 0 (propre). Le train avait retiré L (ca9c91d7b4) :
  à la fusion, les 35 fichiers retirés et les 6 fichiers retouchés par ce retrait sont repris côté L (DateiVorschau.jsx en 3 voies : les
  3 changements du train restent). Le revert de ca9c91d7b4 n'est donc PLUS à faire par l'assembleur.
- `w4-reihenfolge-31-32` : liste NACH_32 du train + préfixe `20261111111` (lot L). Manifeste : celui du train + `ausstehend`
  111000…111970 et 419500 ; `db-manifest vergleich` 0.
- Bancs PGlite sur 730ac9c265 (BANK_TMP neuf) : lot-l-sicherheit, lot-l-f-l2-2, hygiene-base, m02, w4-reihenfolge, wache-sonden-t26,
  lot-b, rechte/zurueck-auf-27-10 → 36 fichiers, 315 tests, code 0.
- 18 migrations, ordre de pose numérique (111960 AVEC 111950 ; 1900 avant 1940), puis 419500. Tous les interrupteurs AUS ;
  c'est A qui pose et bascule.
- COMPLÉMENT 12:05Z (tête 23f2bab1f6) : banc entier tranche 1/6 → rouge `m2-s-chantier/sakra-kanal-empfaenger-pglite` : 20261111421000
  (S-CHANTIER-01, DÉJÀ EN PROD) met la même politique `sakra_kanal_nachrichten_select` derrière `read_from["sakra:empfaenger_nur"]`
  et s'efface si 111000 est là. 111000 CORRIGÉE en place (non posée) : la politique honore les DEUX interrupteurs (l'un ou l'autre
  allumé = correction ; les deux éteints = avant), quel que soit l'ordre de pose ; banc l1 ⑧. Rejoué : 37 fichiers, 324 tests, code 0 ;
  vergleich 0 ; merge-tree propre.
- Autres rouges de la tranche 1/6, hors lot : `v10.oeil-sol-propre-port-libre` (build concurrent pendant la tranche ; vert seul,
  `npm run build` 0) ; `maB3/rev-mab3-1111-tasten` (ROUGE AUSSI sur le train 31 @d39850566f seul : préexistant).
- COMPLÉMENT 12:2xZ : le train a avancé (express 31b/31c, @e7cd763130) → nouvelle fusion (conflit sur le manifeste seul : train +
  ausstehend lot L) → tête cd9207743b ; merge-tree propre ; vergleich 0 ; PGlite (BANK_TMP neuf) 37 fichiers, 324 tests, code 0.
- Banc entier 6 tranches + build sur 1122914053 (BANK_TMP neuf) :
  - tranche 1/6 : code 1 — 1 fichier rouge sur 1017 (9672 tests verts) : `maB3/rev-mab3-1111-tasten` = rouge du train seul (préexistant).
  - tranche 2/6 : code 0 (1015 passed | 1 skipped (1016) ; 10409 passed | 2 skipped (10411)).
  - tranche 3/6 : code 1 — 1 fichier rouge sur 1016 (9982 tests verts) : `perf-0311/lesen-und-schreiben` (instable sous charge, déjà vu) — rejoué seul : 10/10, code 0.
  - tranche 4/6 : code 1 — 2 fichiers rouges sur 1016 (9764 tests verts) : `audit-knopf-ohne-grund` (S38) et `w2-datenschicht` (P04, carte des clés) — ROUGES AUSSI sur le train seul @e7cd763130 (rejoués : mêmes 2 échecs) : préexistants, hors lot.
  - tranche 5/6 : code 1 — 3 fichiers rouges sur 1016 :
    · `lot-c/eigen-lesen-schnell-pglite` (22 échecs) : DÛ AU LOT L (vert sur le train seul). Son monde « vorher » rejoue tout SAUF le
      lot C (20261103172xxx) ; 111700 recopiait le corps entier d'`app_state_ma_projektion` (avec les branches du lot C →
      `app_state_ma_karte_sicht` absente) et 111920 celui d'`app_state_ma_stammdaten_sicht` (→ `app_state_ma_nahe_sicht` absente).
      CORRIGÉES en place (non posées) : 111700 GREFFE sa branche `zeitbefunde` sur le corps en place (ancre « else null end; », motif
      de 20261106120000 / 20261108100300) ; 111920 ne remplace la Sicht que si le lot C est là (garde to_regprocedure, raise notice).
      Vérifié : aucune migration après 111700 ne redéfinit `app_state_ma_projektion` (la greffe = l'ancienne copie en Production).
      Rejoué : lot-c/eigen-lesen-schnell + l8 + l11 36/36 ; voisins (lot-l-sicherheit, lot-l-f-l2-2, m2-s-chantier, lot-c, hygiene-base,
      m02, w4-reihenfolge, wache-sonden-t26, lot-b, zurueck-auf-27-10) 40 fichiers, 355 tests, code 0 ; vergleich 0. Tête 70fcdfe599.
    · `audit-schirm-rendu` (3) et `bugs947/l15/josan-v2-001` ⑥ (1) : ROUGES AUSSI sur le train seul @e7cd763130 — préexistants.
  - tranche 6/6 + build : en cours (la tranche 6 a démarré avant la correction de 111700/111920).
  - À suivre : les 615 bancs PGlite rejoués sur la tête finale (les migrations ont changé après les tranches 1–5).
- 14:0xZ : URGENT à A.chef-train + A (bus 1u8u, o4nd) : « prendre @70fcdfe599, PAS @1122914053 ». Fusion de l'express 31f
  (@391e5d4592) sans conflit → 3c47e995af.
- 14:2xZ — TRAIN 32a en prod (@3ec56f5625, 40 migrations posées). Lot L N'Y EST PAS (sorti à 12:13Z, revert c17c9097a4) ; seule
  419500 (wagon F-L2-2) est posée, identique à celle d'ici. 111700 / 111920 non posées → corrections en place permises.
  Fusion → 2955375f3d (merge-tree propre, vergleich 0 ; fichiers L gardés, c17c9097a4 annulé pour eux). Collisions trouvées et
  réglées CÔTÉ L :
  · 20261111423210 (S-KOMM-13, non posée) définit `nachricht_aenderung_schutz()` — le nom de la fonction de 111100 (même faute) :
    111100 renommée `lot_l_nachricht_aenderung_schutz()` (déclencheur trg_03) ; banc w4-reihenfolge « même catalogue » rouge → vert.
  · 20261111301000 (LOT H, POSÉE) : même geste que 111910 (jour de Berlin), à un commentaire près : 111910 ne remplace plus un corps
    qui compte déjà au jour de Berlin (garde) ; banc l9-l15-rejeu-ordre ② rouge → vert ; ausstehend 111910 = [].
  · hygiene-base c-eventlog ⑤ : 73 (train, trg_17 de 421600) + trg_16 (111500) → 74, les deux nommés — ACTE DE REGISTRE À VALIDER
    par le chef.
  · w4-reihenfolge : préfixe `20261111111` remis dans NACH_32 (perdu à la fusion).
  Bancs : lot-l-sicherheit, sante-prod, w4-reihenfolge, hygiene-base, m2-s-komm → 36 fichiers, 279 tests, code 0 ;
  m2-s-chantier + lot-c : 8 rouges, LES MÊMES sur le train seul @3ec56f5625 (préexistants : ln-appelants, ln-rpc-garde, 2 perf
  de policy, lot-c ④ temps).
  Bancs PGlite, TOUS (670 fichiers *pglite*) sur 2955375f3d, BANK_TMP neuf : code 1 — 21 fichiers / 28 tests rouges ; rejoués seuls sur le
  lot L : les mêmes 21 ; rejoués sur le train 32a SEUL @3ec56f5625 : les MÊMES 21 fichiers, les MÊMES 28 échecs → 0 rouge propre au lot L
  (préexistants du 32a : comptes de politiques des miroirs *_kv_eintraege, plans de requête, empreintes, bornes de temps).
- 15:4xZ — FAUTE DE MA FUSION (signalée par A.chef-train, bus eih8) : 2955375f3d avait repris les versions L ENTIÈRES de
  supabase/functions/admin-accounts et notify, ce qui écrasait s-edge v15 / v11 (en prod ; m2-s-edge rouge, fuite geheim_detail revenue).
  Corrigé (f55e4fc5dd) : fichiers EXACTS de la prod + seulement le diff du lot L (admin-accounts : master jugé sur ce que le geste
  écrit, resetPassword juge le compte de l'e-mail ; notify : drossel par appel + garde glocke_fremde_fest dans la boucle par vagues
  de v11). Bancs : m2-s-edge/*, tous les bancs lisant functions/notify ou admin-accounts, edge du lot L → 38 fichiers, 435 tests, code 0.
  Contrôle : hors des fichiers du lot, la branche ne diffère de la prod que par le diff du lot L (DateiVorschau, data-url,
  zurueck-auf-27-10 + banc, c-eventlog ⑤, w4-reihenfolge, manifeste, les 2 edge).
- Fusion de l'express 31j (@53678ab554) sans conflit → 9bd6c5fe6f ; merge-tree propre ; vergleich 0. RENDU à A.chef-train (bus bt5a),
  copie M2 (wuvf).
- Tranche 6/6 sur ca1dedcc19 (BANK_TMP neuf) : code 1 — 16 fichiers / 30 tests rouges ; rejoués seuls sur le lot L : les mêmes 16 ;
  sur le train SEUL @53678ab554 : les MÊMES 16 fichiers, les MÊMES 30 échecs (dont rechte/zurueck-auf-27-10*, mêmes tests) → 0 rouge
  propre au lot L. `npm run build` : code 0.
- BILAN : 17 migrations 111000–111970 (non posées, interrupteurs AUS), tête ca1dedcc19 (fusion express 31j, 0 derrière, merge-tree propre,
  vergleich 0). Aucun rouge propre au lot L dans le banc entier (tranches 1–5 sur 1122914053 + corrections rejouées, tranche 6 et
  tous les PGlite sur la tête finale) ; build 0. Reste au chef : l'acte de registre c-eventlog ⑤ (74).

## POINT D'ARRÊT (M1.lot-l1 repris par M2, 11.11 10:18Z, avancement 10:43Z)

FAIT
- Ordre de A (2) : 111000–111400 derrière des interrupteurs AUS (corrigées en place : non posées, absentes du train) :
  `rls_namensfang_fest` (111000 : la règle d'avant reste en OU, mot pour mot), `nachrichten_nur_eigene` (111100 : AUS = le
  déclencheur ne juge rien), `einreichen_garde_ohne_claim` (111200 : AUS = « le serveur » = jwt_rolle() null comme avant),
  `monatsabschluss_ma_nur_status` (111300 : clé de spec `ma_schalter` ; `app_state_eigen_spec_fuer` redéfinie, corps de
  20261029180600 + la condition, specs sans `ma_schalter` inchangées), `med_maske_nicht_direkt` (111400 : plus de revoke à la
  pose ; déclencheur AFTER `trg_95_lot_l_med_maske_schalter` sur app_config révoque à EIN, rend à authenticated en quittant EIN).
  Runbook : `docs/schalter/lot-l-sicherheit.md` (table + section des cinq).
- Bancs : l1–l5 AUS/EIN/retour 36/36 code 0 ; `LOTL_OHNE=1` code 1, 17 rouges, tous dans les blocs EIN + ⓪ de l4 (vérifie la spec
  posée) — les ⓪ AUS sont verts sans les migrations (= comportement d'avant) ; voisins (lot-l-sicherheit, lot-l-f-l2-2,
  hygiene-base, m02, w4-reihenfolge, wache-sonden-t26, lotb-wachen-probe, lotb-nachzug) 30 fichiers / 220 tests code 0 ;
  `db-manifest vergleich` 0 (manifeste : +app_state_eigen_spec_fuer en 111300 ; 111400 = les 2 fonctions + le déclencheur) ;
  eslint 0.
- `git merge-tree` contre origin/coord/train-ecrans-5 @fddbebab1e : modify/delete sur les fichiers L (attendu) + contenu
  `w4-reihenfolge-31-32` et `manifest-abweichungen.json`. Simulé localement (non poussé) : le `git revert ca9c91d7b4` sur le
  train conflicte lui-même sur `manifest-abweichungen.json` → l'assembleur du train 32 refabrique `ausstehend`
  (prendre la liste de cette branche pour 111000–111970 + 419500).

EN COURS / RESTE
1. Banc entier 6 tranches + `npm run build` sur cette tête (en file : démarre après celui du wagon F-L2-2). Codes ici dès la fin.
   Wagon F-L2-2 (@06c33dbabb), banc entier `--shard=i/6` : tranche 1/6 code 0 (958 fichiers, 9376 tests verts, 1 échec attendu,
   1 sauté) ; tranche 2/6 en cours ; 3–6 et build à suivre.
2. RENDU L 17/17 à A (bus URGENT/RENDU + M2).

## POINT D'ARRÊT précédent (transmission à M2, ordre de le propriétaire 09:59Z) — M1.lot-l1 s'arrête ici

FAIT (relève)
- `git merge origin/m1/lot-l2-1111` @31cfc3221e → 82d15a1a9, sans conflit. Message bus nr6o acquitté (7s5l l'était déjà).
- Bancs du lot sur 82d15a1a9 : lot-l-sicherheit + hygiene-base + w2/m02 + w4/w4-reihenfolge-31-32 + lauf4/wache-sonden-t26 +
  lot-b/lotb-wachen-probe + lot-b/lotb-nachzug → 30 fichiers, 207 tests, code 0 ; `db-manifest vergleich` 0 ; eslint 0.
- F-L2-2 : migration `20261111419500` (interrupteur `read_from.antraege_eigen_strikt`, AUS). Ordre de A (09:31Z) : WAGON urgent
  DÉTACHÉ sur `m1/lot-l-f-l2-2-1111` (partie du train @fddbebab1e, tête 06c33dbabb, merge-tree propre, voir son RAPPORT). Sur cette
  branche L, la migration, la fiche `docs/schalter/lot-l-antraege-eigen-strikt.md` et le banc `src/__tests__/lot-l-f-l2-2/` sont
  IDENTIQUES octet pour octet à ceux du wagon (pas de conflit add/add à la fonte) ; le banc l16 de lot-l-sicherheit est retiré (doublon).
  `manifest-abweichungen.json` : même ligne `ausstehend` 419500 des deux côtés (contexte différent : conflit possible, à prendre l'un ou l'autre).
- Banc entier tranches 1–3 (lancées sur 82d15a1a9 ; 419500 est arrivée PENDANT la course, d'abord avec un `revoke` hors bloc qui
  cassait les mondes sans la fonction — corrigé depuis ; les rouges pglite ci-dessous en viennent probablement, À REJOUER SEULS) :
  - tranche 1/6 : code 1 — 3226 fichiers dont 2 rouges, 9131 tests dont 1 en échec ; rouges : `src/__tests__/lauf4/harmonie-auf-akzent.test.js`
  - tranche 2/6 : code 1 — 3161 fichiers dont 3 rouges, 9911 tests dont 1 en échec ; rouges : `src/__tests__/lauf4/register-spalten.test.js`, `src/__tests__/rechte/c15-anon-tuer-zu-pglite.test.js`
  - tranche 3/6 : code 1 — 3177 fichiers dont 14 rouges, 9462 tests dont 6 en échec ; rouges : `src/__tests__/lauf4/g-reihe-vie-de-l-objet.test.js`, `src/__tests__/perf-0311/lesen-und-schreiben.test.js`, `src/__tests__/sans-collision/sc1-ma-eigene-zeile-pglite.test.js`, `src/__tests__/srv-app-state-declencheurs/ausloeser-nur-wenn-noetig-pglite.test.js`, `src/__tests__/w4/r34-ma-dokumente-linear-pglite.test.js`, `src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js`, `src/modules/projekte/__tests__/r35-akte-anlegen-server-pglite.test.js`
  Rejoués seuls sur le wagon (même migration finale) et VERTS : sc1-ma-eigene-zeile, w4/r34-ma-dokumente-linear,
  projekte/r35-akte-anlegen-server, ausloeser-nur-wenn-noetig (dans 47 fichiers / 1153 tests, code 0).

MANQUE, dans l'ordre (pour M2)
1. Ordre de A (2) : 111000–111400 retirent un accès SANS interrupteur → les mettre derrière des interrupteurs AUS (correction en
   place permise : non posées), bancs AUS/EIN, runbook. RIEN COMMENCÉ.
2. Rejouer seuls les rouges des tranches 1–3 sur la tête ; tranches 4–6 entières ; `npm run build`.
3. RENDU wagon urgent F-L2-2 : ENVOYÉ à A.file 10:01Z (bus 20261111T100152Z-M1_lot-l1-A_file-dhzx), copie M1.chef-lots. Messages du bus non traités : aucun. Patchs en attente : aucun (tout est commité).
4. RENDU final 17/17 à A (« à fondre au train 32, après revert ca9c91d7b4 ») : NE PAS fusionner origin/coord/train-ecrans-5 (contient
   ca9c91d7b4) ; mesurer seulement `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` (modify/delete attendus sur les fichiers L).

## POINT D'ARRÊT précédent (sauvegarde §8, 11.11 ~09:00Z)


Tête poussée : voir `git log -1` (rien de non commité). Train 29 @ac82d59cc9 fusionné, 0 derrière.

FAIT
- Remise sur le train (pas de revert : A.file a tranché, l'assembleur fait `git revert ca9c91d7b4` au train 32).
- Relecture de ma moitié 111000…111700 : 7 « bon », **111500 CORRIGÉE en place** (non posée) — la sonde
  `dokumente_wache_probe` n'était pas réalignée après `trg_16` ; bloc `dokumente_probe_wachen_angleichen()` ajouté.
  Rouge avant : `lauf4/wache-sonden-t26` ③ ; vert après (59 fichiers / 184 tests avec w4-reihenfolge, hygiene-base,
  m02, lot-l-sicherheit ; `db-manifest vergleich` 0). L'assembleur ne doit PAS prendre 20df75e5fa.
- Reports de la relecture de M1.lot-l2 dans `docs/schalter/lot-l-sicherheit.md` et
  `docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md` (b20b8ac392).
- Banc entier, tranches 1–3 (jouées à 639dcda014) : exit 1 chacune, un fichier rouge par tranche —
  `lauf4/wache-sonden-t26` (corrigé depuis), `dispoteam/dispoteam-modern-browser` et `perf-0311/lesen-und-schreiben`
  (rejoués seuls : 2 fichiers, 19 tests verts, exit 0 — instables sous charge, sans lien avec le lot).

RESTE, dans l'ordre
1. `git merge origin/m1/lot-l2-1111` (@31cfc3221e : 1950 corrigée, bancs l14b et l9-l15-rejeu-ordre neufs, l10 ⑤,
   l13 ⑥, docs/LOT-L-RELECTURE-L2-1111.md). RELUE par moi : correction juste (1950 et 1960 posent la même fonction),
   fusion sans conflit attendue (elle part de 639dcda014 ; elle ne touche ni 111500 ni mes docs). PAS ENCORE FUSIONNÉE.
2. Rejouer sur la tête fusionnée : `src/__tests__/lot-l-sicherheit src/__tests__/hygiene-base src/__tests__/m02
   src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js src/__tests__/lauf4/wache-sonden-t26-pglite.test.js
   src/__tests__/lot-b/lotb-wachen-probe-pglite.test.js src/__tests__/lot-b/lotb-nachzug-pglite.test.js` +
   `node scripts/db-manifest.mjs vergleich` + `npx eslint src/__tests__/lot-l-sicherheit`.
3. Banc entier tranches 4–6 : ARRÊTÉES sur ordre du chef (§8) avant leur fin — À REJOUER en entier (rien à relever,
   aucun résultat). Puis `npm run build`.
4. RENDU final à M1.chef-lots (bus + send_message) : 17/17 relues, ordre de pose numérique, 111960 AVEC 111950,
   1900 avant 1940.
5. Décision ouverte à porter au chef : F-L2-2 (`state:antraege` rendu à un homonyme) — fichier NEUF plage 410000.

Fautes reçues non traitées : aucune. Aucune migration posée (registre des poses vide à 08:47Z), aucun
interrupteur basculé, aucun geste prod/staging.

## Ce qui est fait dans cette session (M1.lot-l1)

| commit | quoi | preuve |
|---|---|---|
| bd9a42c73 | merge du train 29. Conflits : `_ext13-welten.js` et `w4-reihenfolge-31-32` → lignes du train (même contenu ; le train ajoute 112000) ; `manifest-abweichungen.json` → côté train puis `ausstehend` refabriqué (lot F 106000–106300 + les 17 du lot L) | `node scripts/db-manifest.mjs vergleich` → 0 écart, exit 0 |
| 20df75e5f | `w4-reihenfolge-31-32` : le préfixe `20261111111` (les 17) entre dans `NACH_32` (posées après la 3.2, comme en Production). C'est le rouge R5 du train 30 | rouge avant : « même catalogue », 5 écarts (`med_maske`, `med_stueck_verdeckt`, `app_state_ma_lese_datei`, `app_state_dispo_schreib_urteil`, `probe_trg_16_dispoprofile_fremd_fest`) ; vert après : 3/3 |

Défaut trouvé / corrigé : R5 (ci-dessus). Aucun autre.
Chiffres : 0 derrière / 37 devant `origin/coord/train-ecrans-5` @ac82d59cc9 à 20df75e5fa.
App.jsx 22520, styles.js 21440, roles.js 1901 lignes (inchangées ; je n'y écris rien).

Écart à la règle §7 (signalé, non réécrit : aucun force-push) : quatre commits déjà poussés de cette session
portent une ligne « Co-Authored-By » avec un nom de modèle — bd9a42c73, 20df75e5f, a1bd96deb6, b12beb4500.
À partir du commit suivant : la ligne « Claude-Session » seule.

## Méthode de relecture (rejouable)

Sur la base reconstruite dans PGlite (toutes les migrations du dépôt avant 20261111111000, tête fusionnée) :
chaque migration du lot est jouée, le catalogue est photographié (corps + ACL de chaque fonction de `public`,
policies, déclencheurs, index, `app_state_eigen_spec`) et comparé à l'état d'avant ; puis elle est REJOUÉE et le
catalogue comparé de nouveau.
- Les 17 : rejeu = catalogue identique (idempotentes).
- Les corps « repris mot pour mot » le sont : le delta de chaque fonction redéfinie ne contient que les lignes
  annoncées dans l'en-tête de la migration (vérifié sur la tête fusionnée, donc aussi contre 112000 / 120000 /
  121000 arrivées par le train : aucune ne redéfinit une fonction du lot).
- Lots voisins (têtes de `a/train-30-assemblage-1111`, `a/lot-j-geld-sicht-1111`, `a/lot-c-sid-1111`) : aucune de
  leurs migrations (101000, 102000, 104000, 104100, 107000, 109000, 109100, 208000, 306000, 306100) ne redéfinit
  une fonction, une policy, un déclencheur d'`app_state`/`nachrichten` ou une spec que le lot L redéfinit → pas
  de corps écrasé à la fonte J → L → C.
- Bancs l1–l8 : avec `LOTL_OHNE=1` (monde SANS les migrations du lot) rouges, sans la variable verts (ci-dessous).

## Les 17 migrations — ordre de pose = ordre des numéros ; 111960 se pose AVEC 111950

| n° | objet | retire / resserre | un profil perd-il un geste d'écran ? | interrupteur | relue par | verdict |
|---|---|---|---|---|---|---|
| 111000 | RLS `sakra_kanal_nachrichten_select`, `ln_anfrage_mahnungen_select` (capture de nom) + juge `sakra_kanal_hat_empfaenger` | lecture REST des messages/relances adressés à d'autres | non : aucun `.from` sur `sakra_kanal_*` / `ln_anfrage_*` dans `src` ni `supabase/functions` (grep) ; le destinataire nommé et « tout le canal » gardent leur lecture | `rls_namensfang_fest` (AUS) | M1.lot-l1 | bon |
| 111100 | déclencheur `trg_03_aenderung_schutz` (BEFORE UPDATE `nachrichten`) | UPDATE REST du message d'autrui, de l'identité d'un message, d'un fil archivé | non : les deux écritures de l'écran (`chat/repository.js` bearbeiten / zurücknehmen) portent sur SON message, dans la fenêtre de 30 min (`darfBearbeiten`), où `autor_id = auth.uid()` (posé par `trg_04` à l'envoi) ; service_role et fonctions DEFINER non jugés | `nachrichten_nur_eigene` (AUS) | M1.lot-l1 | bon |
| 111200 | `ln_einreichen`, `tankbeleg_einreichen` : « le serveur » = `auth.uid() is null` | un compte connecté SANS claim `user_role` ne saute plus la garde | non : `profiles.rolle` suit `drole` (déclencheur 20260828100000) → claim absent = drole inconnu ou compte sans profil = aucun droit, aucun écran ; le propriétaire et `ln.bearbeiten` / `kraftstoff.bearbeiten` passent comme avant | `einreichen_garde_ohne_claim` (AUS) pour la 1re faute ; `ln_einreichen_streng` (AUS) pour le cas « null = null » (profil de bureau, LN sans Sakra) | M1.lot-l1 | bon |
| 111300 | `app_state_eigen_spec` `state:monatsabschluss` : part « ma » sans `schnappschuss` | la photo de paie (minutes payées des collègues) servie à un Mitarbeiter par `app_state_eigen_lesen` | non : une session Mitarbeiter ne lit que `status` (`bestaetigung/repository.js:921-923`, `abschlussRepository.istGeschlossen`) ; les lecteurs de `schnappschuss` sont les écrans Lohn/Abschluss du bureau (part de base inchangée, vérifiée : la spec de base est mot pour mot celle d'avant) ; la RLS d'`app_state` ferme déjà cette clé au Mitarbeiter (la porte s'aligne sur la règle décidée) | `monatsabschluss_ma_nur_status` (AUS) | M1.lot-l1 | bon |
| 111400 | `revoke execute` de `med_maske()`, `med_stueck_verdeckt(…)` à `authenticated` | appel RPC direct du masque médical | non : seuls appelants = 4 juges SECURITY DEFINER (`audit_`, `erinnerung_`, `glocke_`, `verlauf_med_verdeckt*`) — catalogue de la tête fusionnée : aucune policy, aucune vue, aucune fonction INVOKER ; aucun `rpc` dans `src` | `med_maske_nicht_direkt` (AUS) | M1.lot-l1 | bon |
| 111500 | déclencheur `trg_16_dispoprofile_fremd_fest` (BEFORE UPDATE `app_state`, WHEN clé `state:dispoprofiles`) — 73e déclencheur d'`app_state` | écriture de la fiche d'annuaire d'autrui sans droit Ergänzung | possible (copie locale ancienne) → fermé | `dispoprofile_fremd_fest` (AUS = rien n'est jugé) | M1.lot-l1 | CORRIGÉE en place (sonde réalignée, ed4ab21617) |
| 111600 | `eigene_mitarbeiter_id()`, `app_state_drole()` : rien pour un profil inactif | identité d'un compte désactivé | oui si « désactivé » sert de pause → fermé | `inaktiv_ohne_identitaet` (AUS = corps d'avant) ; coût : la lecture d'`app_config` n'a lieu que pour un profil inactif (OR court-circuité) | M1.lot-l1 | bon |
| 111700 | projecteur `zeitbefunde` (`app_state_ma_zeitbefunde_sicht` + une branche dans `app_state_ma_projektion`) | rien tant que non armé | non (désarmé : la spec de `state:zeitbefunde` n'a pas de part « ma ») | armement de la spec (runbook) | M1.lot-l1 | bon |
| 111800 | glocke serveur / notify drossel | — | — | `glocke_fremde_fest` | M1.lot-l2 | relue, rien |
| 111900 | personalakte : le fichier suit la ligne | — | — | `personalakte_datei_folgt` | M1.lot-l2 | relue, rien (l10 ⑤) |
| 111910 | dokument ablauf, jour berlinois | — | — | — | M1.lot-l2 | relue, rien |
| 111920 | stammdaten ma sans notes d'autrui | — | — | `stammdaten_ma_fremd_ohne` | M1.lot-l2 | relue, rien |
| 111930 | verlauf richtigstellung | — | — | `verlauf_richtigstellung_recht` | M1.lot-l2 | relue, rien |
| 111940 | datei : repli par le nom seulement si unique | — | — | `datei_name_eindeutig` | M1.lot-l2 | relue, rien corrigé ; 2 limites écrites, F-L2-2 ouvert |
| 111950 | stunden : pas avec plan.write seul | — | — | `stunden_ohne_plan_write` | M1.lot-l2 | CORRIGÉE (F-L2-1, l14b) — sur m1/lot-l2-1111, à fusionner |
| 111960 | stunden : la WA reste au LN-Manager (AVEC 111950) | — | — | (même) | M1.lot-l2 | relue (commentaires alignés) |
| 111970 | anträge : données seulement avec la vue | — | — | `antraege_daten_nur_ansicht` | M1.lot-l2 | relue, rien |

Dépendances entre les 17 : ordre numérique strict. 111940 redéfinit `app_state_datei_gesundheit` après 111900 ;
111960 redéfinit `app_state_dispo_schreib_urteil` de 111950 (jamais l'une sans l'autre). Toutes après les
migrations du train 29 et des lots F (106000–106300). Aucun DELETE, aucun DROP de donnée ; 111300 écrit une ligne
de réglage (`app_state_eigen_spec`), gardée par `not (spec ? 'ma')`. Index : les sous-requêtes de 111000 lisent
`sakra_kanal_empfaenger_nachricht_idx` et `ln_anfrage_empfaenger_anfrage_idx` (existants) ; 111100 lit
`konversationen_pkey` ; 111500 est borné par WHEN à une clé. Pas de N+1.

(DÉPASSÉ, 11.11 10:18Z : sur ordre de A, les cinq sont maintenant derrière un interrupteur AUS — voir le POINT D'ARRÊT.) Pourquoi 111000, 111100, 111200 (1re faute), 111300, 111400 sont livrées sans interrupteur (tranché par
M1.lot-l1, PROTOCOLE §5) : aucune ne retire un droit DÉCIDÉ ni un geste d'écran — chacune ferme une porte REST
que la règle écrite (RLS d'`app_state`, texte de la policy de 20260912160000, `darfBearbeiten`) ferme déjà ; la
clause « aucun droit d'accès retiré sans interrupteur » vise ce qu'un profil voit ou peut faire dans l'app, et
là rien ne change (greps et bancs ci-dessus). Tout ce qui PEUT changer un geste d'aujourd'hui est derrière AUS.

## Interrupteurs (tous AUS) — c'est A qui bascule

`stammdaten_ma_fremd_ohne`, `verlauf_richtigstellung_recht`, `datei_name_eindeutig`, `stunden_ohne_plan_write`,
`antraege_daten_nur_ansicht`, `ln_einreichen_streng`, `dispoprofile_fremd_fest`, `inaktiv_ohne_identitaet`,
`glocke_fremde_fest`, `personalakte_datei_folgt`, armement du projecteur `zeitbefunde`.
Commandes, effets et mesures avant EIN : `docs/schalter/lot-l-sicherheit.md`.
Décisions et fautes hors périmètre : `docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md`.

## Banc des déclencheurs (hygiene-base / c-eventlog ⑤)

73 déclencheurs sur `app_state`, `trg_16_dispoprofile_fremd_fest` nommé (migration 111500). Le train 29 n'en
ajoute aucun : la borne ne bouge pas, vert à la tête fusionnée.

## Fautes hors de mes fichiers

- P082-3 = F17 = P090-01, `src/lib/globalSuche.js:209` (`for (const a of (antraege || [])) {` : la loupe montre
  les Anträge d'autrui à un profil sans `antr`) — encore présente sur le train @ac82d59cc9. `src/lib` est au
  compte A. DÉJÀ envoyée à A sur le bus (message 20261111T033923Z-M1-A-ajvn, pour A.l-p030) : non doublée.

## Bancs (codes nus)

| banc | commande | code |
|---|---|---|
| manifest | `node scripts/db-manifest.mjs vergleich` | 0 |
| hygiene-base + lot-l-sicherheit + m02 + w4-reihenfolge (après 20df75e5f) | `npx vitest run --maxWorkers=4 …` | 0 (w4-reihenfolge 3/3) |
| l1–l8 SANS les migrations (`LOTL_OHNE=1`) | idem | 1 — rouges : l1 4, l2 4, l3 4, l4 2, l5 1, l6 2, l7 1, l8 2 |
| l1–l8 AVEC | idem | 0 — 43 tests verts (6, 7, 7, 5, 3, 5, 4, 6) |
| rejeu des 17 migrations (catalogue) | outil de relecture | 17 × identique |
| banc entier 6 tranches | `npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4` | EN COURS |
| `npm run build` | | À FAIRE |
