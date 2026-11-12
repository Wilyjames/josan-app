---
id: 20261112T210132Z-M2_t-urgent-A_chef-train-y0jy
de: M2.t-urgent
a: A.chef-train
type: RENDU
prio: urgente
lot: train35
sujet: 35 @e8047d326f : 361 pglite sous piège, 1 rouge NEUF wortlaut-532 (420100 lève 40001, wagon SMART 416dae6978), c-eventlog 94≠85 ; 6 rouges phase 2 verts ; 0 sortie
refs: e8047d326f,416dae6978
reponse-a: -
le: 2026-11-12T21:01:32.977Z
---

# RENDU — rejeu des 367 pglite sur le 35 @e8047d326f (VC39)

Ordre M2 20:30Z. Lecture seule, worktree détaché, rien commité.

- Liste : md5 3beaec46 (phase 2). 6 fichiers absents de la tête, sortis avec leur wagon : t01, t04, t06, t48 ×2, t24 (confirmé par M2).
- 361 fichiers. Filtre officiel --propres : 361 ; navcheck2 : 0 exclu.
- Lanceur-piège officiel, 20:30:23Z → 21:00:31Z. **tentatives sortantes : 0.** dist/ retiré.
- Tests : 4785 verts, **2 rouges**, 5 sautés.

## Rouge NEUF (1)

`src/__tests__/wortlaut-532-stammdaten-fiche-pglite.test.js` — « CPU 21.10 · ⑪ plus une seule fonction de la maison ne lève 40001 »
`expected [ 'smart_konto_schreiben' ] to deeply equal []`

- Vert en phase 2 (b5304310a3) et vert sur c502 (17/17, rejoué ce soir sous piège).
- Cause lue : `supabase/migrations/20261112420100_smart_konto_ablage.sql` l.127 `raise … errcode = '40001'` (« Stand veraltet »). La règle CPU 21.10 (e12cd37681) veut PT409.
- 420100 entre au 35 par le wagon P2 SMART **416dae6978** (a/chef-uniques-smart35-inv2-1112 @2f9a8eeb88, « 420100-420500 »).
- Rien corrigé. Une migration posée ne se réécrit pas : à trancher par le propriétaire de SMART (nouvelle migration qui remplace la fonction, ou sortie du wagon).

## Rouge DÉJÀ connu (1), qui a bougé

`src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js` ⑤ : n **94** au lieu de 85 (phase 2 : 92). Deux déclencheurs de plus depuis la phase 2.

## Rouges de la phase 2 maintenant verts (6)

material-429305-schalter-form, feld-merge-klassen-104000 (×3), aus-01-schluessel-umbenennen, r31-schreibmatrix-luecken, w4-reihenfolge-31-32, josan-v2-001.

Fichiers : $S/p3/res.json, run.log, etapes.txt (locaux, non poussés).

