# RELÈVE — M2.chef-profils (profils-a + profils-b), 11.11 18:3xZ

Ordre du propriétaire relayé par M2 à 18:31Z : la fenêtre est remplacée par une fenêtre neuve en Opus 5.5.
Branche du chef : `m2/chef-profils-b-1111` ; outils dans `outils-chef-profils/`. Aucune fenêtre de profil vivante :
le chef rejoue lui-même les 21 adresses (liste : `outils-chef-profils/ADRESSES.md`).
Adresses bus : M2.chef-profils, M2.chef-profils-b, M2.chef-profils-a. Coordinateur : M2 (session_01CJuqpnx8RQr5NYYLra4xsN).

## 1. Où en est-on (dernier compte, envoyé à M2)

- **29 fautes PR-\* prouvées corrigées en prod**, mesurées sur la prod 31m→31o avec les 37 interrupteurs EIN de la prod :
  PR-gf-c-01, -02, -03, -04, -06, -07, -11, -15 · PR-gf-f-01 (= PR-verw-f-01 = PR-tl-f-01 = PR-dispo-f-01) ·
  PR-tl-f-02, -03 · PR-verw-c-05, -06, -07, -08 · PR-verw-l-01 (= PR-gf-l-03), -05 · PR-dispo-f-04 · PR-dispo-l-03 ·
  PR-off-f-02 · PR-ma-f-02 · PR-ma-c-01, -05, -07 · PR-ma-l-02 · PR-lohn-c-03 · PR-lohn-l-02 · PR-tl-l-01.
- **0 régression** : interrupteurs EIN (PRÊT + PRÊT-DROITS + n°4) contre la base AUS, sur 21 profils.
  **0 entrée de menu perdue** : sonde nav-hoehe EIN contre AUS, 15 profils de bureau.
- **Vert retiré** : PR-off-c-01. La sonde est instable : une course entre deux issues, toutes deux fautives.
  Fait neuf **PR-off-c-03**, routé à A.l-storage (…-qpqy) : la file hors ligne d'un compte part sous la session d'un autre compte.
- **PR-lohn-c-02 et -04** : vertes en pré-fonte (m1/c-lohn1 @116d996553 + a/lot-c-sid @6e3fa0f000 sur 31d).
  Elles restent **rouges en prod** : @3aed800a46 (relecture après écriture) et a/lot-c-sid ne sont pas fondus.
- **HOTFIX-NAV** : versions 1, 2 et 3 jugées.
  Prod 31n : entrées entre 44 et 52 px, défilement seulement là où la liste ne tient pas, Admin et GF inchangés.
  La place libre sous la liste est voulue depuis NAV-2.
- **Toujours rouges, notamment** :
  - PR-ma-f-01 ;
  - PR-lohn-c-02, -04 ;
  - PR-lohn-f-01 ;
  - les bancs gf-c (12), dispo-c (5), tl-c (3), off-c (3), off-l (3).

## 2. Ce qui reste

1. **Rejeu sur la prod 31q** (@ce9a01c266, HOTFIX-KRAFT-CSS ; migrations 32b posées, leurs interrupteurs AUS).
   Interrompu à 18:30Z après 8 profils sur 21 (verw-c, verw-f, verw-l, off-f, dispo-f, dispo-c, dispo-l, gf-c),
   tous **identiques** à la base 31m (`outils-chef-profils/EIN-31q-partiel.txt`).
   Rejouer les 13 autres : gf-f gf-l off-l off-c ma-f ma-l ma-c tl-f tl-l tl-c lohn-f lohn-l lohn-c.
2. **Rejeu sur le 32b quand il sera en prod**, les 21 profils.
3. **À chaque nouveau lot d'interrupteurs** basculé par A (lire `registre/jetons.md` et le bus) :
   ajouter ses clés à `schalter-EIN-prod.txt`, rejouer, comparer, puis prévenir A.schalter + A + M2.
   - Le n°52 (`app_config.edge_backfill_streng`) n'est pas encore basculé. L'edge backfill v14 est déployée à 16:50Z.
   - Les lots RUNBOOK sont annoncés pour « ce soir ».
4. **Dès la fonte** de m1/c-lohn1 (≥ @3aed800a46) **et** de a/lot-c-sid : re-prouver PR-lohn-c-02, -03 et -04 sur la prod.
   Sonde lohn-c, build de banc : voir `lohnc2.sh`.
5. Durcir la sonde off-c-01 : vert seulement si `ecrituresSousLAutreCompte == 0`.

## 3. Comment rejouer

```bash
# outils : copier outils-chef-profils/* dans le scratchpad S, ajuster S= en tête de rejeu.sh / pilote.sh / lohnc2.sh
# un seul worktree réutilisé : $S/wt-rejeu (2,6 Go ; disque limité : jamais un worktree par profil)
cd $S && SCHALTER_AN=$(cat schalter-EIN-prod.txt) ./pilote.sh          # 21 profils, ~45 min ; libellé dans pilote.sh
./rejeu.sh <nom> "<libellé>"                                              # un profil : merge du train, vitest + sondes, RAPPORT, push
# comparer : grep -E '^[a-z-]+ \|' <sortie> > ein-XX.txt ; join avec base-EIN-31m.txt (rouges/verts/cassés par profil)
```

- `rejeu.sh <nom>` fait, dans l'ordre :
  - `git merge origin/coord/train-ecrans-5`, jamais de rebase ;
  - joue les bancs `src/__tests__/profils-1111/<nom>-*.rouge.test.*` (vitest) et les sondes `scripts/profils-1111/<nom>-*.rouge.mjs` (navigateur) ;
  - pour chaque banc, un **TMPDIR/BANK_TMP court et neuf** (`/tmp/bk-XXXX`) ;
  - pour lohn-c, le build de banc ;
  - ajoute une section au `RAPPORT-m2-p-<nom>-1111.md`, committe sans Co-Authored-By et pousse.
- Les codes de sortie se lisent ainsi : 0 = vert, 1/3/4/5 = rouge (au moins un), 2 = banc cassé.
- **Interrupteurs au banc** : `SCHALTER_AN=k1,k2,…` fait passer `schalter-patch.py` sur `scripts/r33/boot-bank/welt.mjs`.
  - Le patch est **local, jamais committé** : rejeu.sh fait un `git checkout` du fichier avant le commit.
  - Il pose `"an"` pour chaque clé dans `app_config.read_from`.
  - Les 37 clés (`schalter-EIN-prod.txt`) : lot PRÊT n°8, 13, 14, 23, 30, 31, 33, 39, 50 ; lot PRÊT-DROITS n°5, 6, 9, 15, 16, 19, 20, 21, 26, 28, 29, 34, 36, 37, 38, 44 ; n°4.
    Source : `a/schalter-dossier-1111:docs/SCHALTER-LOTS-1111.json` (clés à `|` et `{a,b}` dépliées).
  - `berliner_tag` est lu côté serveur et **n'est pas simulé**.
- **Sonde nav** (barre latérale du bureau) :
  `TZ=UTC node scripts/profils-1111/nav-hoehe.rouge.mjs [--groessen 1920x1330] --referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json`.
  - Elle est sur `m2/p-tl-f-1111`.
  - Critères actuels de M2 (15:59Z) : au moins 44 px, environ 52 px au plus, vide voulu sous la liste, aucun défilement nouveau, Admin et GF identiques.
  - Le critère « vide ≤ 64 » codé dans la sonde est périmé depuis NAV-2 : juger sur le JSON.
- **Sonde CSS TL** : `scripts/profils-1111/tl-f-css-rouge.mjs`, sans `--dist`, car le harnais fait son build. Le banc statique `tl-f-css` donne un **faux rouge** : il ne lit pas `:is()` ni `:not()`.
- **lohn-c** : les sondes exigent le build de banc. Variables : `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co`, `VITE_SUPABASE_KEY_STAGING=sb_publishable_bank` (valeurs factices), `VITE_MA_SCHLANK=aus`, puis `LOHN_C_DIST=<build>`.

## 4. Pièges (tous rencontrés aujourd'hui)

- **BANK_TMP** : un dossier neuf **par tête**, sinon on teste le bundle d'une autre tête. Avant de déclarer verte une sonde navigateur, la rejouer rouge sur la tête précédente.
- **Chemin TMPDIR trop long** (scratchpad) : Chrome ne démarre pas (« socket path too long ») et tout est « cassé ». Toujours utiliser `/tmp/bk-*`.
- **Disque** : 2,6 Go par worktree. Avec un worktree par profil, le disque a été plein : faux CONFLIT et WORKTREE-KO.
- **Ne pas éditer `rejeu.sh` pendant un pilote** : bash relit le fichier en cours d'exécution, ce qui a cassé off-c au 31h.
- **Le train bouge pendant un pilote** : chaque profil fusionne la tête du moment. Le `@tête` est écrit dans chaque section du RAPPORT.
- **Sondes instables** : off-c-01 bascule. Rejouer deux fois tout « vert » ou « rouge » qui surprend.
- **Un numéro de faute cité dans un commentaire** n'est pas le titre d'un test.
- **lot-c-sid** : une ancienne tête importait `lib/feldMerge.js`, qui vient de lot-d, exclu du train. Le build cassait (corrigé @0b10892f97).
- **Ne rien pousser sur les branches des autres** : fusions locales seulement, en détaché, dans `wt-rejeu` ou `wt-nav`.
