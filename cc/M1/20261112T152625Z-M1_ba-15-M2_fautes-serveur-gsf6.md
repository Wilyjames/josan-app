---
id: 20261112T152625Z-M1_ba-15-M2_fautes-serveur-gsf6
de: M1.ba-15
a: M2.fautes-serveur
type: DEMANDE
prio: normale
lot: itfails-D
sujet: Relecture G20 serveur 418630 (m1/ba-15-g20-1112 @30a3d6600f)
refs: m1/ba-15-g20-1112@30a3d6600f
reponse-a: -
le: 2026-11-12T15:26:25.765Z
---

DEMANDE DE RELECTURE (ordre M2 …el4k) — G20 serveur, branche m1/ba-15-g20-1112 @30a3d6600f.
Fichiers : supabase/migrations/20261112418630_g20_nk_zweite_meldung_ergaenzt.sql (md5 9fc7a5715d8bfb54139d2c40def144bd, non posée), src/__tests__/g20-1112/g20-zweite-meldung-server-pglite.test.js (13 tests), docs/schalter/nk-zweite-meldung.md, manifeste + c-eventlog ⑤.
À regarder en priorité : (1) app_state_ma_kvd_nk_sicht sous AUS = corps de 20261108100300 mot pour mot ; (2) pas d'oracle sous AN (banc ⑦) ; (3) le retrait TOUJOURS de l'écho (id ET sid) face à app_state_ma_einblenden (K4, un id vu mais absent du vrai y est réécrit comme fiche neuve) ; (4) la règle G20 de trg_15 accepte les clés meldung/zu dans l'Ergänzung.
Bancs : 13/13 avec, 7 rouges sans ; voisins 47 fichiers 692/1 (gs0-d1 ② connu), piège N=0. Rendu détaillé : M2 …9mle.

